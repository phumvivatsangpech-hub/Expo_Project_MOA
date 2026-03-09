/**
 * database/seed.js
 * ข้อมูลเริ่มต้น: MoA groups, สารออกฤทธิ์, ผลิตภัณฑ์, พืช, ศัตรูพืช
 * อ้างอิง IRAC (แมลง) และ FRAC (เชื้อรา)
 */

import { getDB } from './db';

export const seedData = () => {
  const database = getDB();
  const { count } = database.getFirstSync(
    'SELECT COUNT(*) AS count FROM moa_groups'
  );
  if (count > 0) return; // ข้อมูลมีอยู่แล้ว

  database.withTransactionSync(() => {
    // ─── MoA Groups (IRAC - แมลง) ───
    const moaInsecticides = [
      ['1A', 'Organophosphates',   'ยับยั้ง Acetylcholinesterase',          'insecticide'],
      ['1B', 'Carbamates',         'ยับยั้ง Acetylcholinesterase',          'insecticide'],
      ['3A', 'Pyrethroids',        'ปรับ Sodium channel',                   'insecticide'],
      ['4A', 'Neonicotinoids',     'กระตุ้น nAChR receptor',               'insecticide'],
      ['4C', 'Sulfoxaflor',        'กระตุ้น nAChR receptor',               'insecticide'],
      ['5',  'Spinosyns',          'กระตุ้น nAChR allosteric',             'insecticide'],
      ['6',  'Avermectins',        'ปรับ Glutamate-gated Cl- channel',     'insecticide'],
      ['9B', 'Pymetrozine group',  'ปรับ Chordotonal TRPV channel',        'insecticide'],
      ['28', 'Diamides',           'กระตุ้น Ryanodine receptor',           'insecticide'],
    ];
    for (const [code, group_name, target_site, pest_type] of moaInsecticides) {
      database.runSync(
        'INSERT INTO moa_groups (code, group_name, target_site, pest_type) VALUES (?,?,?,?)',
        [code, group_name, target_site, pest_type]
      );
    }

    // ─── MoA Groups (FRAC - เชื้อรา) ───
    const moaFungicides = [
      ['FRAC-1',  'MBC (Benzimidazoles)',   'ยับยั้ง Beta-tubulin',            'fungicide'],
      ['FRAC-3',  'DMI (Triazoles)',        'ยับยั้ง C14-demethylase',         'fungicide'],
      ['FRAC-7',  'SDHI',                  'ยับยั้ง Succinate dehydrogenase', 'fungicide'],
      ['FRAC-11', 'QoI (Strobilurins)',     'ยับยั้ง Quinone oxidoreductase',  'fungicide'],
      ['FRAC-M3', 'Dithiocarbamates',      'Multi-site (กว้าง)',              'fungicide'],
      ['FRAC-M5', 'Chloronitriles',        'Multi-site (กว้าง)',              'fungicide'],
    ];
    for (const [code, group_name, target_site, pest_type] of moaFungicides) {
      database.runSync(
        'INSERT INTO moa_groups (code, group_name, target_site, pest_type) VALUES (?,?,?,?)',
        [code, group_name, target_site, pest_type]
      );
    }

    // ─── Active Ingredients ───
    // map: group code → moa_id (IRAC: 1A=1, 1B=2, 3A=3, 4A=4, 4C=5, 5=6, 6=7, 9B=8, 28=9)
    // map: FRAC: M3=10, FRAC-1=11, FRAC-3=12, FRAC-7=13, FRAC-11=14, FRAC-M3=15, FRAC-M5=16
    const ingredients = [
      // IRAC 1A (id=1)
      ['Chlorpyrifos',         1],
      ['Profenofos',           1],
      ['Dimethoate',           1],
      // IRAC 1B (id=2)
      ['Methomyl',             2],
      ['Carbosulfan',          2],
      // IRAC 3A (id=3)
      ['Cypermethrin',         3],
      ['Lambda-cyhalothrin',   3],
      ['Deltamethrin',         3],
      // IRAC 4A (id=4)
      ['Imidacloprid',         4],
      ['Thiamethoxam',         4],
      ['Clothianidin',         4],
      ['Acetamiprid',          4],
      // IRAC 4C (id=5)
      ['Sulfoxaflor',          5],
      // IRAC 5 (id=6)
      ['Spinosad',             6],
      ['Spinetoram',           6],
      // IRAC 6 (id=7)
      ['Abamectin',            7],
      // IRAC 9B (id=8)
      ['Pymetrozine',          8],
      // IRAC 28 (id=9)
      ['Chlorantraniliprole',  9],
      ['Cyantraniliprole',     9],
      // FRAC-1 (id=10)
      ['Carbendazim',         10],
      ['Thiophanate-methyl',  10],
      // FRAC-3 (id=11)
      ['Tebuconazole',        11],
      ['Propiconazole',       11],
      ['Difenoconazole',      11],
      // FRAC-7 (id=12)
      ['Boscalid',            12],
      ['Fluxapyroxad',        12],
      // FRAC-11 (id=13)
      ['Azoxystrobin',        13],
      ['Trifloxystrobin',     13],
      // FRAC-M3 (id=14)
      ['Mancozeb',            14],
      ['Thiram',              14],
      // FRAC-M5 (id=15)
      ['Chlorothalonil',      15],
    ];
    for (const [name, moa_id] of ingredients) {
      database.runSync(
        'INSERT INTO active_ingredients (name, moa_id) VALUES (?,?)',
        [name, moa_id]
      );
    }

    // ─── Products (trade_name, ai_id, concentration, phi_days) ───
    const products = [
      // IRAC 1A — Organophosphates
      ['ลอร์สแบน (Lorsban)',       1,  '40% EC', 21],
      ['คิวราครอน (Curacron)',      2,  '50% EC', 14],
      ['ไดเมเครอน (Dimecron)',      3,  '50% EC', 14],
      // IRAC 1B — Carbamates
      ['แลนเนท (Lannate)',          4,  '90% SP', 14],
      ['มาร์แชล (Marshal)',         5,  '25% EC', 14],
      // IRAC 3A — Pyrethroids
      ['โพลิซิน (Polytrin)',        6,  '10% EC', 14],
      ['ไคลเปอร์ (Karate)',         7,  '2.5% EC', 7],
      ['เดซิส (Decis)',             8,  '2.5% EC', 7],
      // IRAC 4A — Neonicotinoids
      ['คอนฟิดอร์ (Confidor)',       9,  '70% WG', 21],
      ['แอคทารา (Actara)',          10, '25% WG',  7],
      ['แดนทอตซู (Dantotsoo)',      11, '8% SG',   7],
      ['โมสแพียน (Mospilan)',       12, '20% SP',  7],
      // IRAC 4C — Sulfoxaflor
      ['เซลเซียส (Isoclast)',       13, '22% SC',  3],
      // IRAC 5 — Spinosyns
      ['เทรเซอร์ (Tracer)',         14, '24% SC',  1],
      ['เรเลียนซ์ (Radiant)',       15, '12% SC',  1],
      // IRAC 6 — Avermectins
      ['เวอร์ทิเม็ค (Vertimec)',    16, '1.8% EC', 7],
      // IRAC 9B
      ['เพลนัม (Plenum)',           17, '50% WG',  7],
      // IRAC 28 — Diamides
      ['คอราเจน (Coragen)',         18, '20% SC',  1],
      ['เบลเวีย (Benevia)',         19, '10% OD',  3],
      // FRAC-1 — MBC
      ['เบนเลท (Benlate)',          20, '50% WP', 14],
      ['ท็อปซิน-เอ็ม (Topsin-M)',   21, '70% WP', 14],
      // FRAC-3 — Triazoles
      ['ฟอลิกัวร์ (Folicur)',       22, '25% EW', 14],
      ['ทิลต์ (Tilt)',              23, '25% EC', 14],
      ['สกอร์ (Score)',             24, '25% EC',  7],
      // FRAC-7 — SDHI
      ['คานทัส (Cantus)',           25, '50% WG',  7],
      ['ลูน่า (Luna Sensation)',    26, '50% SC',  3],
      // FRAC-11 — Strobilurins
      ['อมิสตาร์ (Amistar)',        27, '25% SC',  7],
      ['ฟลินท์ (Flint)',            28, '50% WG',  7],
      // FRAC-M3 — Dithiocarbamates
      ['แอนทราคอล (Antracol)',      29, '70% WP',  7],
      ['ไทแรม (Thiram)',            30, '80% WP', 14],
      // FRAC-M5 — Chloronitriles
      ['ดาโคนิล (Daconil)',         31, '75% WP',  7],
    ];
    for (const [trade_name, ai_id, concentration, phi_days] of products) {
      database.runSync(
        'INSERT INTO products (trade_name, active_ingredient_id, concentration, phi_days) VALUES (?,?,?,?)',
        [trade_name, ai_id, concentration, phi_days]
      );
    }

    // ─── Crops ───
    const crops = ['มะม่วง','ข้าว','ข้าวโพด','มันสำปะหลัง','อ้อย',
                   'มะเขือเทศ','แตงกวา','กะหล่ำปลี','ลำไย','ทุเรียน',
                   'กล้วย','พริก','ฝ้าย','ถั่วเหลือง','สตรอเบอร์รี'];
    for (const name of crops) {
      database.runSync('INSERT INTO crops (name) VALUES (?)', [name]);
    }

    // ─── Pests ───
    const pests = [
      ['เพลี้ยไฟ',                'Thrips palmi',              'insect'],
      ['เพลี้ยอ่อน',              'Aphis gossypii',            'insect'],
      ['เพลี้ยกระโดดสีน้ำตาล',  'Nilaparvata lugens',        'insect'],
      ['หนอนกระทู้ฤดูใบไม้ร่วง', 'Spodoptera frugiperda',    'insect'],
      ['หนอนใยผัก',              'Plutella xylostella',        'insect'],
      ['หนอนเจาะลำต้นข้าวโพด',  'Ostrinia furnacalis',        'insect'],
      ['แมลงหวี่ขาว',            'Bemisia tabaci',             'insect'],
      ['ไรแดงมะเขือเทศ',         'Tetranychus urticae',        'mite'],
      ['ไรสนิม',                 'Phyllocoptruta oleivora',    'mite'],
      ['โรคราน้ำค้าง',           'Peronospora spp.',           'fungus'],
      ['โรคแอนแทรคโนส',         'Colletotrichum spp.',        'fungus'],
      ['โรคราแป้ง',              'Erysiphe spp.',              'fungus'],
      ['โรคใบไหม้',              'Pyricularia oryzae',         'fungus'],
      ['โรคเน่าคอดิน',           'Pythium spp.',               'fungus'],
      ['โรคราสนิม',              'Puccinia spp.',              'fungus'],
    ];
    for (const [name, scientific_name, pest_type] of pests) {
      database.runSync(
        'INSERT INTO pests (name, scientific_name, pest_type) VALUES (?,?,?)',
        [name, scientific_name, pest_type]
      );
    }
  });

  console.log('✅ Seed data inserted successfully');
};
