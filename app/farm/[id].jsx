/**
 * app/farm/[id].jsx
 * รายละเอียดแปลง + ประวัติการพ่นยา + MoA ที่ใช้
 */

import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getFarmById, getSprayRecords, getLastMoaByFarm } from '../../database/db';

export default function FarmDetail() {
  const { id }     = useLocalSearchParams();
  const [farm,     setFarm]     = useState(null);
  const [sprays,   setSprays]   = useState([]);
  const [moaUsed,  setMoaUsed]  = useState([]);

  const load = useCallback(() => {
    try {
      setFarm(getFarmById(Number(id)));
      setSprays(getSprayRecords(Number(id)));
      setMoaUsed(getLastMoaByFarm(Number(id)));
    } catch (e) { console.error(e); }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (!farm) return null;

  // สรุป MoA ที่ใช้
  const insectMoa = moaUsed.filter(m => m.pest_type === 'insecticide');
  const fungusMoa = moaUsed.filter(m => m.pest_type === 'fungicide');

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Farm Info Card */}
      <View style={styles.farmCard}>
        <View style={styles.farmIcon}>
          <Ionicons name="leaf" size={32} color="#2D6A4F" />
        </View>
        <View style={styles.farmInfo}>
          <Text style={styles.farmName}>{farm.name}</Text>
          <Text style={styles.farmCrop}>🌱 {farm.crop_name || 'ไม่ระบุพืช'}</Text>
          {farm.location ? <Text style={styles.farmMeta}>📍 {farm.location}</Text> : null}
          {farm.area_rai ? <Text style={styles.farmMeta}>📐 {farm.area_rai} ไร่</Text> : null}
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatBox icon="water"   value={sprays.length} label="ครั้งที่พ่น" />
        <StatBox icon="shuffle" value={moaUsed.length} label="MoA ที่ใช้" />
        <StatBox
          icon="shield-checkmark"
          value={sprays.filter(s => s.harvest_date).length}
          label="มี PHI"
        />
      </View>

      {/* บันทึกพ่นยา */}
      <TouchableOpacity
        style={styles.recordBtn}
        onPress={() => router.push('/add-spray')}
      >
        <Ionicons name="add-circle" size={22} color="#fff" />
        <Text style={styles.recordBtnText}>บันทึกการพ่นยาในแปลงนี้</Text>
      </TouchableOpacity>

      {/* MoA ที่เคยใช้ */}
      {moaUsed.length > 0 && (
        <>
          <SectionTitle>สรุปกลุ่ม MoA ที่ใช้ในแปลงนี้</SectionTitle>
          {insectMoa.length > 0 && (
            <View style={styles.moaGroup}>
              <Text style={styles.moaGroupLabel}>🦗 ยาฆ่าแมลง (IRAC)</Text>
              <View style={styles.moaChips}>
                {insectMoa.map((m, i) => (
                  <View
                    key={m.id}
                    style={[styles.moaChip, i < 2 && { backgroundColor: '#FFEBEE' }]}
                  >
                    <Text style={[styles.moaCode, i < 2 && { color: '#C62828' }]}>
                      {m.code}
                    </Text>
                    <Text style={styles.moaChipCount}>{m.times_used}ครั้ง</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          {fungusMoa.length > 0 && (
            <View style={styles.moaGroup}>
              <Text style={styles.moaGroupLabel}>🍄 ยากำจัดเชื้อรา (FRAC)</Text>
              <View style={styles.moaChips}>
                {fungusMoa.map((m, i) => (
                  <View
                    key={m.id}
                    style={[styles.moaChip, { backgroundColor: '#E3F2FD' }, i < 2 && { backgroundColor: '#FFF9C4' }]}
                  >
                    <Text style={[styles.moaCode, { color: '#1565C0' }, i < 2 && { color: '#F57F17' }]}>
                      {m.code}
                    </Text>
                    <Text style={styles.moaChipCount}>{m.times_used}ครั้ง</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </>
      )}

      {/* ประวัติพ่นยา */}
      <SectionTitle>ประวัติการพ่นยา ({sprays.length} ครั้ง)</SectionTitle>
      {sprays.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>ยังไม่มีบันทึกการพ่นยาในแปลงนี้</Text>
        </View>
      ) : (
        sprays.map(s => (
          <View key={s.id} style={styles.sprayCard}>
            <View style={styles.sprayHeader}>
              <Text style={styles.sprayDate}>{s.spray_date}</Text>
              <View style={styles.moaTag}>
                <Text style={styles.moaTagText}>MoA {s.moa_code}</Text>
              </View>
            </View>
            <Text style={styles.sprayProduct}>{s.product_name}</Text>
            <Text style={styles.sprayIngredient}>{s.ingredient_name}</Text>
            {s.pest_name && (
              <View style={styles.pestRow}>
                <Ionicons name="bug-outline" size={13} color="#E65100" />
                <Text style={styles.pestName}>{s.pest_name}</Text>
              </View>
            )}
            <View style={styles.sprayDetails}>
              {s.dose_ml_per_l ? (
                <Detail label={`${s.dose_ml_per_l} มล./ล.`} />
              ) : null}
              {s.water_l_per_rai ? (
                <Detail label={`${s.water_l_per_rai} ล./ไร่`} />
              ) : null}
              {s.phi_days > 0 && (
                <Detail label={`PHI ${s.phi_days} วัน`} color="#F9A825" />
              )}
            </View>
            {s.harvest_date && (
              <Text style={styles.harvest}>🗓 เก็บเกี่ยว: {s.harvest_date}</Text>
            )}
            {s.notes ? <Text style={styles.notes}>📝 {s.notes}</Text> : null}
          </View>
        ))
      )}
    </ScrollView>
  );
}

function SectionTitle({ children }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
function StatBox({ icon, value, label }) {
  return (
    <View style={styles.statBox}>
      <Ionicons name={icon} size={22} color="#2D6A4F" />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}
function Detail({ label, color = '#757575' }) {
  return (
    <View style={styles.detailBadge}>
      <Text style={[styles.detailText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F7EE' },

  farmCard: {
    flexDirection: 'row', gap: 16, alignItems: 'center',
    backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 20,
    elevation: 3, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6,
  },
  farmIcon: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center',
  },
  farmInfo:    { flex: 1 },
  farmName:    { fontSize: 18, fontWeight: 'bold', color: '#212121' },
  farmCrop:    { fontSize: 14, color: '#2D6A4F', marginTop: 4 },
  farmMeta:    { fontSize: 13, color: '#757575', marginTop: 2 },

  statsRow: {
    flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 12,
  },
  statBox: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 14,
    alignItems: 'center', gap: 4,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4,
  },
  statValue: { fontSize: 22, fontWeight: 'bold', color: '#212121' },
  statLabel: { fontSize: 11, color: '#757575', textAlign: 'center' },

  recordBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#2D6A4F', marginHorizontal: 16, borderRadius: 12, padding: 14,
    marginBottom: 8,
  },
  recordBtnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },

  sectionTitle: {
    fontSize: 15, fontWeight: 'bold', color: '#212121',
    paddingHorizontal: 16, marginTop: 16, marginBottom: 10,
  },

  moaGroup:      { marginHorizontal: 16, marginBottom: 8 },
  moaGroupLabel: { fontSize: 13, fontWeight: '600', color: '#757575', marginBottom: 6 },
  moaChips:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moaChip: {
    backgroundColor: '#E8F5E9', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center',
  },
  moaCode:      { fontSize: 14, fontWeight: 'bold', color: '#2D6A4F' },
  moaChipCount: { fontSize: 10, color: '#757575', marginTop: 2 },

  sprayCard: {
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8,
    borderRadius: 12, padding: 14,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4,
  },
  sprayHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  sprayDate:      { fontWeight: 'bold', color: '#424242' },
  moaTag:         { backgroundColor: '#E8F5E9', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  moaTagText:     { fontSize: 11, fontWeight: '600', color: '#2D6A4F' },
  sprayProduct:   { color: '#2D6A4F', fontSize: 14, fontWeight: '600' },
  sprayIngredient:{ color: '#757575', fontSize: 12, marginBottom: 6 },
  pestRow:        { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  pestName:       { color: '#E65100', fontSize: 12 },
  sprayDetails:   { flexDirection: 'row', gap: 8 },
  detailBadge:    { backgroundColor: '#F5F5F5', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  detailText:     { fontSize: 12 },
  harvest:        { fontSize: 12, color: '#2D6A4F', marginTop: 6 },
  notes:          { fontSize: 12, color: '#9E9E9E', marginTop: 4, fontStyle: 'italic' },

  empty: { margin: 16, alignItems: 'center', padding: 20 },
  emptyText: { color: '#9E9E9E', fontSize: 14 },
});