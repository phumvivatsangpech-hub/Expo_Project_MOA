/**
 * app/(tabs)/recommend.jsx
 * 🔄 แนะนำการสลับกลุ่ม MoA เพื่อป้องกันแมลงดื้อยา
 */

import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getFarms, getLastMoaByFarm, getMoaGroups } from '../../database/db';

export default function RecommendScreen() {
  const [farms,     setFarms]     = useState([]);
  const [selected,  setSelected]  = useState(null);
  const [usedMoa,   setUsedMoa]   = useState([]);
  const [allMoa,    setAllMoa]    = useState([]);

  const load = useCallback(() => {
    try {
      setFarms(getFarms());
      setAllMoa(getMoaGroups());
    } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const selectFarm = (farm) => {
    setSelected(farm);
    try {
      setUsedMoa(getLastMoaByFarm(farm.id));
    } catch (e) { console.error(e); }
  };

  // IDs ที่ใช้แล้วใน 2 รอบล่าสุด
  const recentUsedIds = usedMoa.slice(0, 2).map(m => m.id);
  const usedIds       = usedMoa.map(m => m.id);

  const insectMoa   = allMoa.filter(m => m.pest_type === 'insecticide');
  const fungusMoa   = allMoa.filter(m => m.pest_type === 'fungicide');

  const getStatus = (moa) => {
    if (recentUsedIds.includes(moa.id)) return 'danger';
    if (usedIds.includes(moa.id))       return 'warning';
    return 'safe';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Info Banner */}
      <View style={styles.infoBanner}>
        <Ionicons name="information-circle" size={22} color="#fff" />
        <Text style={styles.infoText}>
          การสลับกลุ่ม MoA ช่วยป้องกันแมลงดื้อยา ควรหลีกเลี่ยงการใช้กลุ่มเดิมติดต่อกันเกิน 2 รอบ
        </Text>
      </View>

      {/* เลือกแปลง */}
      <Text style={styles.sectionTitle}>เลือกแปลงที่ต้องการดู</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.farmScroll}>
        {farms.map(f => (
          <TouchableOpacity
            key={f.id}
            style={[styles.farmChip, selected?.id === f.id && styles.farmChipActive]}
            onPress={() => selectFarm(f)}
          >
            <Text style={[styles.farmChipText, selected?.id === f.id && styles.farmChipTextActive]}>
              🌾 {f.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {farms.length === 0 && (
        <View style={styles.noFarm}>
          <Text style={styles.noFarmText}>ยังไม่มีแปลง — กรุณาเพิ่มแปลงก่อน</Text>
        </View>
      )}

      {selected && (
        <>
          {/* Legend */}
          <View style={styles.legendRow}>
            <Legend color="#FFEBEE" label="ใช้ล่าสุด 2 รอบ (หลีกเลี่ยง)" />
            <Legend color="#FFF9C4" label="เคยใช้แล้ว" />
            <Legend color="#E8F5E9" label="แนะนำให้ใช้" />
          </View>

          {/* ประวัติการใช้ MoA */}
          {usedMoa.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>ประวัติ MoA ในแปลงนี้ (ล่าสุดก่อน)</Text>
              {usedMoa.map((m, i) => (
                <View
                  key={m.id}
                  style={[
                    styles.historyCard,
                    i < 2 && { borderLeftColor: '#D32F2F', backgroundColor: '#FFEBEE' },
                  ]}
                >
                  <View style={styles.historyLeft}>
                    <Text style={styles.moaCode}>กลุ่ม {m.code}</Text>
                    <Text style={styles.moaName}>{m.group_name}</Text>
                    <Text style={styles.moaTarget}>{m.target_site}</Text>
                  </View>
                  <View style={styles.historyRight}>
                    <Text style={styles.timesUsed}>ใช้ {m.times_used} ครั้ง</Text>
                    <Text style={styles.lastUsed}>{m.last_used?.split(' ')[0]}</Text>
                    {i < 2 && (
                      <View style={styles.dangerBadge}>
                        <Text style={styles.dangerText}>ใช้ล่าสุด</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </>
          )}

          {/* คำแนะนำ — แมลง */}
          <Text style={styles.sectionTitle}>🦗 กลุ่มยาฆ่าแมลง (IRAC) — แนะนำถัดไป</Text>
          {insectMoa.map(m => (
            <MoaRow key={m.id} moa={m} status={getStatus(m)} />
          ))}

          {/* คำแนะนำ — เชื้อรา */}
          <Text style={styles.sectionTitle}>🍄 กลุ่มยากำจัดเชื้อรา (FRAC) — แนะนำถัดไป</Text>
          {fungusMoa.map(m => (
            <MoaRow key={m.id} moa={m} status={getStatus(m)} />
          ))}
        </>
      )}
    </ScrollView>
  );
}

function MoaRow({ moa, status }) {
  const BG = {
    danger:  '#FFEBEE',
    warning: '#FFF9C4',
    safe:    '#E8F5E9',
  };
  const FG = {
    danger:  '#C62828',
    warning: '#F57F17',
    safe:    '#2D6A4F',
  };
  const ICON = {
    danger:  'close-circle',
    warning: 'alert-circle',
    safe:    'checkmark-circle',
  };
  const LABEL = {
    danger:  'หลีกเลี่ยง',
    warning: 'ระวัง',
    safe:    'แนะนำ',
  };

  return (
    <View style={[styles.moaCard, { backgroundColor: BG[status] }]}>
      <View style={styles.moaLeft}>
        <Text style={[styles.moaCode, { color: FG[status] }]}>กลุ่ม {moa.code}</Text>
        <Text style={styles.moaName}>{moa.group_name}</Text>
        <Text style={styles.moaTarget} numberOfLines={2}>{moa.target_site}</Text>
      </View>
      <View style={styles.moaRight}>
        <Ionicons name={ICON[status]} size={26} color={FG[status]} />
        <Text style={[styles.statusLabel, { color: FG[status] }]}>{LABEL[status]}</Text>
      </View>
    </View>
  );
}

function Legend({ color, label }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color, borderWidth: 1, borderColor: '#E0E0E0' }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F7EE' },

  infoBanner: {
    backgroundColor: '#2D6A4F', flexDirection: 'row',
    alignItems: 'flex-start', gap: 10,
    padding: 16, margin: 16, borderRadius: 12,
  },
  infoText: { color: '#fff', fontSize: 13, flex: 1, lineHeight: 20 },

  sectionTitle: {
    fontSize: 14, fontWeight: 'bold', color: '#212121',
    paddingHorizontal: 16, marginTop: 12, marginBottom: 8,
  },

  farmScroll: { paddingHorizontal: 12, marginBottom: 4 },
  farmChip: {
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: '#fff', borderRadius: 24, marginHorizontal: 4,
    borderWidth: 1.5, borderColor: '#E0E0E0',
  },
  farmChipActive: { backgroundColor: '#2D6A4F', borderColor: '#2D6A4F' },
  farmChipText:   { color: '#757575', fontSize: 14 },
  farmChipTextActive: { color: '#fff', fontWeight: 'bold' },

  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot:  { width: 14, height: 14, borderRadius: 7 },
  legendText: { fontSize: 12, color: '#757575' },

  historyCard: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 6,
    borderRadius: 12, padding: 14, borderLeftWidth: 4, borderLeftColor: '#52B788',
  },
  historyLeft: { flex: 1 },
  historyRight:{ alignItems: 'flex-end', gap: 4 },
  timesUsed:   { fontSize: 12, color: '#757575' },
  lastUsed:    { fontSize: 11, color: '#9E9E9E' },
  dangerBadge: { backgroundColor: '#D32F2F', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  dangerText:  { color: '#fff', fontSize: 10, fontWeight: 'bold' },

  moaCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 6, borderRadius: 12, padding: 14,
  },
  moaLeft:  { flex: 1, marginRight: 12 },
  moaRight: { alignItems: 'center', gap: 4 },
  moaCode:  { fontSize: 15, fontWeight: 'bold', color: '#212121' },
  moaName:  { fontSize: 13, color: '#424242', marginTop: 2 },
  moaTarget:{ fontSize: 11, color: '#757575', marginTop: 2 },
  statusLabel: { fontSize: 11, fontWeight: '600' },

  noFarm: { padding: 24, alignItems: 'center' },
  noFarmText: { color: '#9E9E9E', fontSize: 14 },
});
