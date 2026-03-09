import { openDatabaseSync } from 'expo-sqlite';

let db = null;

export const getDB = () => {
  if (!db) {
    db = openDatabaseSync('agripest.db');
  }
  return db;
};
// ─────────────────────────────────────────────
// 📋 INIT: สร้างตารางทั้งหมด
// ─────────────────────────────────────────────
export const initDB = () => {
  const database = getDB();

  // 1. moa_groups — กลุ่ม Mode of Action
  database.execSync(`
    CREATE TABLE IF NOT EXISTS moa_groups (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      code        TEXT NOT NULL,
      group_name  TEXT NOT NULL,
      target_site TEXT,
      pest_type   TEXT CHECK(pest_type IN ('insecticide','fungicide'))
    );
  `);

  // 2. active_ingredients — ชื่อสามัญของสารออกฤทธิ์
  database.execSync(`
    CREATE TABLE IF NOT EXISTS active_ingredients (
      id     INTEGER PRIMARY KEY AUTOINCREMENT,
      name   TEXT NOT NULL,
      moa_id INTEGER REFERENCES moa_groups(id)
    );
  `);

  // 3. products — ชื่อการค้า + PHI
  database.execSync(`
    CREATE TABLE IF NOT EXISTS products (
      id                    INTEGER PRIMARY KEY AUTOINCREMENT,
      trade_name            TEXT NOT NULL,
      active_ingredient_id  INTEGER REFERENCES active_ingredients(id),
      concentration         TEXT,
      phi_days              INTEGER DEFAULT 0
    );
  `);

  // 4. pests — ศัตรูพืชเป้าหมาย
  database.execSync(`
    CREATE TABLE IF NOT EXISTS pests (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      name            TEXT NOT NULL,
      scientific_name TEXT,
      pest_type       TEXT
    );
  `);

  // 5. crops — พืชที่ปลูก
  database.execSync(`
    CREATE TABLE IF NOT EXISTS crops (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );
  `);

  // 6. farms — แปลงเกษตร
  database.execSync(`
    CREATE TABLE IF NOT EXISTS farms (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      location   TEXT,
      area_rai   REAL DEFAULT 0,
      crop_id    INTEGER REFERENCES crops(id),
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );
  `);

  // 7. spray_records — บันทึกการพ่นยา
  database.execSync(`
    CREATE TABLE IF NOT EXISTS spray_records (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      farm_id           INTEGER NOT NULL REFERENCES farms(id),
      product_id        INTEGER NOT NULL REFERENCES products(id),
      pest_id           INTEGER REFERENCES pests(id),
      spray_date        TEXT NOT NULL,
      dose_ml_per_l     REAL,
      water_l_per_rai   REAL DEFAULT 80,
      area_treated_rai  REAL,
      notes             TEXT,
      harvest_date      TEXT,
      created_at        TEXT DEFAULT (datetime('now','localtime'))
    );
  `);

  return database;
};

// ─────────────────────────────────────────────
// 🌾 FARMS
// ─────────────────────────────────────────────
export const getFarms = () => {
  return getDB().getAllSync(`
    SELECT f.*, c.name AS crop_name,
           COUNT(DISTINCT sr.id) AS spray_count
    FROM farms f
    LEFT JOIN crops c      ON f.crop_id = c.id
    LEFT JOIN spray_records sr ON sr.farm_id = f.id
    GROUP BY f.id
    ORDER BY f.created_at DESC
  `);
};

export const getFarmById = (id) => {
  return getDB().getFirstSync(`
    SELECT f.*, c.name AS crop_name
    FROM farms f
    LEFT JOIN crops c ON f.crop_id = c.id
    WHERE f.id = ?
  `, [id]);
};

export const addFarm = (name, location, area_rai, crop_id) => {
  return getDB().runSync(
    'INSERT INTO farms (name, location, area_rai, crop_id) VALUES (?, ?, ?, ?)',
    [name, location, parseFloat(area_rai) || 0, crop_id]
  );
};

export const deleteFarm = (id) => {
  const database = getDB();
  database.runSync('DELETE FROM spray_records WHERE farm_id = ?', [id]);
  database.runSync('DELETE FROM farms WHERE id = ?', [id]);
};

// ─────────────────────────────────────────────
// 💧 SPRAY RECORDS
// ─────────────────────────────────────────────
const SPRAY_BASE_QUERY = `
  SELECT sr.*,
         f.name  AS farm_name,
         p.trade_name AS product_name,
         p.phi_days,
         ai.name AS ingredient_name,
         mg.code AS moa_code,
         mg.group_name AS moa_name,
         mg.pest_type AS moa_pest_type,
         pe.name AS pest_name
  FROM spray_records sr
  JOIN farms f              ON sr.farm_id   = f.id
  JOIN products p           ON sr.product_id = p.id
  JOIN active_ingredients ai ON p.active_ingredient_id = ai.id
  JOIN moa_groups mg        ON ai.moa_id    = mg.id
  LEFT JOIN pests pe        ON sr.pest_id   = pe.id
`;

export const getSprayRecords = (farm_id = null) => {
  if (farm_id) {
    return getDB().getAllSync(
      SPRAY_BASE_QUERY + ' WHERE sr.farm_id = ? ORDER BY sr.spray_date DESC',
      [farm_id]
    );
  }
  return getDB().getAllSync(SPRAY_BASE_QUERY + ' ORDER BY sr.spray_date DESC');
};

export const addSprayRecord = (data) => {
  const {
    farm_id, product_id, pest_id,
    spray_date, dose_ml_per_l, water_l_per_rai,
    area_treated_rai, notes, harvest_date,
  } = data;

  return getDB().runSync(
    `INSERT INTO spray_records
       (farm_id, product_id, pest_id, spray_date,
        dose_ml_per_l, water_l_per_rai, area_treated_rai, notes, harvest_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      farm_id, product_id, pest_id || null,
      spray_date,
      parseFloat(dose_ml_per_l) || null,
      parseFloat(water_l_per_rai) || 80,
      parseFloat(area_treated_rai) || null,
      notes || null,
      harvest_date || null,
    ]
  );
};

export const deleteSprayRecord = (id) => {
  return getDB().runSync('DELETE FROM spray_records WHERE id = ?', [id]);
};

// ─────────────────────────────────────────────
// 🔔 PHI ALERTS
// ─────────────────────────────────────────────
export const getPHIAlerts = () => {
  return getDB().getAllSync(`
    SELECT sr.id, sr.farm_id, sr.spray_date, sr.harvest_date,
           f.name       AS farm_name,
           p.trade_name AS product_name,
           p.phi_days,
           CAST(julianday(sr.harvest_date) - julianday('now') AS INTEGER)
             AS days_to_harvest,
           CAST((julianday(sr.spray_date) + p.phi_days) - julianday('now') AS INTEGER)
             AS phi_days_remaining
    FROM spray_records sr
    JOIN farms    f ON sr.farm_id    = f.id
    JOIN products p ON sr.product_id = p.id
    WHERE sr.harvest_date IS NOT NULL
      AND sr.harvest_date != ''
      AND julianday(sr.harvest_date) >= julianday('now')
    ORDER BY sr.harvest_date ASC
  `);
};

// ─────────────────────────────────────────────
// 🔄 MOA RECOMMENDATION
// ─────────────────────────────────────────────
export const getLastMoaByFarm = (farm_id) => {
  return getDB().getAllSync(`
    SELECT mg.id, mg.code, mg.group_name, mg.target_site, mg.pest_type,
           MAX(sr.spray_date) AS last_used,
           COUNT(sr.id)       AS times_used
    FROM spray_records sr
    JOIN products p            ON sr.product_id = p.id
    JOIN active_ingredients ai ON p.active_ingredient_id = ai.id
    JOIN moa_groups mg         ON ai.moa_id = mg.id
    WHERE sr.farm_id = ?
    GROUP BY mg.id
    ORDER BY last_used DESC
  `, [farm_id]);
};

export const getMoaGroups = () => {
  return getDB().getAllSync(
    'SELECT * FROM moa_groups ORDER BY pest_type, code'
  );
};

// ─────────────────────────────────────────────
// 📦 REFERENCE DATA
// ─────────────────────────────────────────────
export const getProducts = () => {
  return getDB().getAllSync(`
    SELECT p.*,
           ai.name      AS ingredient_name,
           mg.code      AS moa_code,
           mg.group_name AS moa_name,
           mg.pest_type AS moa_pest_type
    FROM products p
    JOIN active_ingredients ai ON p.active_ingredient_id = ai.id
    JOIN moa_groups mg         ON ai.moa_id = mg.id
    ORDER BY mg.pest_type, p.trade_name
  `);
};

export const getCrops = () =>
  getDB().getAllSync('SELECT * FROM crops ORDER BY name');

export const getPests = () =>
  getDB().getAllSync('SELECT * FROM pests ORDER BY pest_type, name');
