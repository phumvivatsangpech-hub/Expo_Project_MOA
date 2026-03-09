/**
 * app/(tabs)/index.jsx
 * 🏠 Dashboard — หน้าหลัก
 */

import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getFarms, getSprayRecords, getPHIAlerts } from '../../database/db';

export default function Dashboard() {
  const [farms,       setFarms]       = useState([]);
  const [sprays,      setSprays]      = useState([]);
  const [alerts,      setAlerts]      = useState([]);
  const [refreshing,  setRefreshing]  = useState(false);

  const loadData = useCallback(() => {
    try {
      setFarms(getFarms());
      setSprays(getSprayRecords().slice(0, 5));
      setAlerts(getPHIAlerts());
    } catch (e) {
      console.error(e);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
    setRefreshing(false);
  };

  const urgentAlerts = alerts.filter(
    a => a.phi_days_remaining !== null && a.phi_days_remaining <= 3
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2D6A4F" />}
    >
      {/* Hero Banner */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>🌱 AgriPest Manager</Text>
        <Text style={styles.heroSub}>ระบบจัดการสารป้องกันกำจัดศัตรูพืช</Text>
        <Text style={styles.heroSub}>โดยใช้ Mode of Action (MoA)</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatCard value={farms.length}   label="แปลงทั้งหมด"    color="#2D6A4F" />
        <StatCard value={sprays.length}  label="พ่นยาล่าสุด"    color="#52B788" />
        <StatCard
          value={urgentAlerts.length}
          label="แจ้งเตือนด่วน"
          color={urgentAlerts.length > 0 ? '#D32F2F' : '#F9A825'}
        />
      </View>

      {/* Quick Actions */}
      <SectionTitle title="การดำเนินการด่วน" />
      <View style={styles.actionsRow}>
        <QuickAction
          icon="add-circle"
          label="บันทึกพ่นยา"
          color="#2D6A4F"
          onPress={() => router.push('/add-spray')}
        />
        <QuickAction
          icon="leaf"
          label="เพิ่มแปลง"
          color="#52B788"
          onPress={() => router.push('/add-farm')}
        />
        <QuickAction
          icon="shuffle"
          label="แนะนำ MoA"
          color="#F9A825"
          onPress={() => router.push('/(tabs)/recommend')}
        />
      </View>

      {/* Urgent PHI Alerts */}
      {urgentAlerts.length > 0 && (
        <>
          <SectionTitle title="⚠️ แจ้งเตือนด่วน" />
          {urgentAlerts.map(a => (
            <View key={a.id} style={styles.urgentCard}>
              <Ionicons name="warning" size={26} color="#D32F2F" />
              <View style={styles.alertBody}>
                <Text style={styles.alertFarm}>{a.farm_name}</Text>
                <Text style={styles.alertProduct}>{a.product_name}</Text>
                <Text style={styles.alertDays}>
                  {a.phi_days_remaining <= 0
                    ? '🚨 ถึง PHI แล้ว! ยังเก็บเกี่ยวไม่ได้'
                    : `⏱ อีก ${a.phi_days_remaining} วัน จึงจะเก็บเกี่ยวได้`}
                </Text>
              </View>
            </View>
          ))}
        </>
      )}

      {/* Recent Sprays */}
      <View style={styles.sectionRow}>
        <SectionTitle title="บันทึกพ่นยาล่าสุด" />
        <TouchableOpacity onPress={() => router.push('/(tabs)/spray')}>
          <Text style={styles.seeAll}>ดูทั้งหมด →</Text>
        </TouchableOpacity>
      </View>

      {sprays.length === 0 ? (
        <EmptyCard
          icon="document-text-outline"
          message="ยังไม่มีบันทึกการพ่นยา"
          action="เริ่มบันทึกครั้งแรก"
          onPress={() => router.push('/add-spray')}
        />
      ) : (
        sprays.map(s => (
          <View key={s.id} style={styles.sprayCard}>
            <View style={styles.sprayTop}>
              <Text style={styles.sprayFarm}>{s.farm_name}</Text>
              <Text style={styles.sprayDate}>{s.spray_date}</Text>
            </View>
            <Text style={styles.sprayProduct}>{s.product_name}</Text>
            <Text style={styles.sprayIngredient}>{s.ingredient_name}</Text>
            <View style={styles.tagRow}>
              <Tag label={`MoA ${s.moa_code}`} bg="#E8F5E9" fg="#2D6A4F" />
              {s.pest_name && <Tag label={s.pest_name} bg="#FFF3E0" fg="#E65100" />}
            </View>
          </View>
        ))
      )}
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

// ─── Sub-components ───────────────────────────

function StatCard({ value, label, color }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickAction({ icon, label, color, onPress }) {
  return (
    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: color }]} onPress={onPress}>
      <Ionicons name={icon} size={30} color="#fff" />
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function SectionTitle({ title }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

function Tag({ label, bg, fg }) {
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <Text style={[styles.tagText, { color: fg }]}>{label}</Text>
    </View>
  );
}

function EmptyCard({ icon, message, action, onPress }) {
  return (
    <View style={styles.emptyCard}>
      <Ionicons name={icon} size={48} color="#B0BEC5" />
      <Text style={styles.emptyMsg}>{message}</Text>
      <TouchableOpacity onPress={onPress}>
        <Text style={styles.emptyAction}>{action}</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Styles ───────────────────────────────────

const S = StyleSheet.create;
const styles = S({
  container: { flex: 1, backgroundColor: '#F0F7EE' },

  // Hero
  hero: { backgroundColor: '#2D6A4F', paddingHorizontal: 20, paddingTop: 48, paddingBottom: 24 },
  heroTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  heroSub:   { fontSize: 13, color: '#B7E4C7', marginTop: 2 },

  // Stats
  statsRow:  { flexDirection: 'row', padding: 16, gap: 10 },
  statCard:  {
    flex: 1, backgroundColor: '#fff', borderRadius: 12,
    padding: 14, borderLeftWidth: 4,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4,
  },
  statValue: { fontSize: 26, fontWeight: 'bold' },
  statLabel: { fontSize: 11, color: '#757575', marginTop: 2 },

  // Section
  sectionTitle: {
    fontSize: 15, fontWeight: 'bold', color: '#212121',
    paddingHorizontal: 16, marginTop: 8, marginBottom: 8,
  },
  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingRight: 16,
  },
  seeAll: { color: '#2D6A4F', fontSize: 14 },

  // Quick actions
  actionsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 8 },
  actionBtn:  {
    flex: 1, borderRadius: 12, paddingVertical: 16,
    alignItems: 'center', gap: 6,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4,
  },
  actionLabel: { color: '#fff', fontSize: 11, fontWeight: 'bold', textAlign: 'center' },

  // Urgent
  urgentCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#FFEBEE', marginHorizontal: 16, marginBottom: 8,
    borderRadius: 12, padding: 16, borderLeftWidth: 4, borderLeftColor: '#D32F2F',
  },
  alertBody:   { flex: 1 },
  alertFarm:   { fontWeight: 'bold', color: '#212121', fontSize: 14 },
  alertProduct:{ color: '#757575', fontSize: 13 },
  alertDays:   { color: '#D32F2F', fontWeight: '600', marginTop: 2 },

  // Spray card
  sprayCard: {
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8,
    borderRadius: 12, padding: 16,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4,
  },
  sprayTop:       { flexDirection: 'row', justifyContent: 'space-between' },
  sprayFarm:      { fontWeight: 'bold', color: '#212121' },
  sprayDate:      { color: '#9E9E9E', fontSize: 13 },
  sprayProduct:   { color: '#2D6A4F', fontSize: 14, marginTop: 4 },
  sprayIngredient:{ color: '#757575', fontSize: 12, marginBottom: 8 },
  tagRow: { flexDirection: 'row', gap: 8 },
  tag:     { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tagText: { fontSize: 12, fontWeight: '600' },

  // Empty
  emptyCard: {
    backgroundColor: '#fff', margin: 16, borderRadius: 12,
    padding: 32, alignItems: 'center', gap: 12,
  },
  emptyMsg:    { color: '#9E9E9E', fontSize: 15 },
  emptyAction: { color: '#2D6A4F', fontSize: 15, fontWeight: 'bold' },
});
