/**
 * app/(tabs)/alerts.jsx
 * 🔔 PHI แจ้งเตือน — ระยะปลอดภัยก่อนเก็บเกี่ยว
 */

import { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getPHIAlerts } from '../../database/db';

export default function AlertsScreen() {
  const [alerts, setAlerts] = useState([]);

  const load = useCallback(() => {
    try { setAlerts(getPHIAlerts()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const getAlertLevel = (daysRemaining, daysToHarvest) => {
    if (daysRemaining === null) return 'info';
    if (daysRemaining <= 0)  return 'safe';   // PHI ผ่านแล้ว
    if (daysRemaining <= 3)  return 'danger';
    if (daysRemaining <= 7)  return 'warning';
    return 'ok';
  };

  const renderItem = ({ item }) => {
    const level  = getAlertLevel(item.phi_days_remaining, item.days_to_harvest);
    const config = LEVEL_CONFIG[level];

    return (
      <View style={[styles.card, { borderLeftColor: config.border }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconCircle, { backgroundColor: config.iconBg }]}>
            <Ionicons name={config.icon} size={22} color={config.iconFg} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.farmName}>{item.farm_name}</Text>
            <Text style={styles.productName}>{item.product_name}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: config.badgeBg }]}>
            <Text style={[styles.statusText, { color: config.badgeFg }]}>
              {config.label}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailsGrid}>
          <DetailCell
            icon="calendar"
            label="วันที่พ่น"
            value={item.spray_date}
          />
          <DetailCell
            icon="calendar-outline"
            label="วันเก็บเกี่ยว"
            value={item.harvest_date}
          />
          <DetailCell
            icon="time"
            label="PHI ของยา"
            value={`${item.phi_days} วัน`}
          />
          <DetailCell
            icon="hourglass"
            label="เหลือก่อนเก็บได้"
            value={
              item.phi_days_remaining !== null
                ? item.phi_days_remaining <= 0
                  ? '✅ เก็บเกี่ยวได้แล้ว'
                  : `${item.phi_days_remaining} วัน`
                : '—'
            }
            valueColor={config.iconFg}
          />
        </View>

        {/* Advice */}
        <View style={[styles.adviceBox, { backgroundColor: config.iconBg }]}>
          <Text style={[styles.adviceText, { color: config.iconFg }]}>
            {config.advice}
          </Text>
        </View>
      </View>
    );
  };

  const dangerCount  = alerts.filter(a => a.phi_days_remaining > 0 && a.phi_days_remaining <= 3).length;
  const warningCount = alerts.filter(a => a.phi_days_remaining > 3 && a.phi_days_remaining <= 7).length;

  return (
    <View style={styles.container}>
      {/* Summary bar */}
      {alerts.length > 0 && (
        <View style={styles.summaryBar}>
          <SummaryItem icon="alert-circle" count={dangerCount}  label="ด่วนมาก" color="#D32F2F" />
          <SummaryItem icon="warning"      count={warningCount} label="ระวัง"   color="#F9A825" />
          <SummaryItem icon="checkmark-circle" count={alerts.length - dangerCount - warningCount} label="ปกติ" color="#2D6A4F" />
        </View>
      )}

      <FlatList
        data={alerts}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={64} color="#B0BEC5" />
            <Text style={styles.emptyTitle}>ไม่มีการแจ้งเตือน</Text>
            <Text style={styles.emptyMsg}>
              แจ้งเตือน PHI จะปรากฏเมื่อคุณบันทึกวันเก็บเกี่ยวในบันทึกการพ่นยา
            </Text>
          </View>
        }
      />
    </View>
  );
}

const LEVEL_CONFIG = {
  danger: {
    border: '#D32F2F', icon: 'warning', iconBg: '#FFEBEE', iconFg: '#C62828',
    badgeBg: '#D32F2F', badgeFg: '#fff', label: 'ด่วนมาก',
    advice: '🚨 ห้ามเก็บเกี่ยว! ยังอยู่ในช่วง PHI เสี่ยงต่อสารตกค้าง',
  },
  warning: {
    border: '#F9A825', icon: 'alert-circle', iconBg: '#FFF9C4', iconFg: '#F57F17',
    badgeBg: '#F9A825', badgeFg: '#fff', label: 'ระวัง',
    advice: '⚠️ ใกล้ถึงวันเก็บเกี่ยว ติดตามระยะ PHI อย่างใกล้ชิด',
  },
  ok: {
    border: '#2D6A4F', icon: 'checkmark-circle', iconBg: '#E8F5E9', iconFg: '#2D6A4F',
    badgeBg: '#E8F5E9', badgeFg: '#2D6A4F', label: 'ปกติ',
    advice: '✅ ยังมีเวลาเพียงพอ ติดตามต่อไป',
  },
  safe: {
    border: '#52B788', icon: 'shield-checkmark', iconBg: '#D8F3DC', iconFg: '#1B5E20',
    badgeBg: '#D8F3DC', badgeFg: '#1B5E20', label: 'เก็บเกี่ยวได้',
    advice: '✅ PHI ผ่านแล้ว เก็บเกี่ยวได้อย่างปลอดภัย',
  },
  info: {
    border: '#9E9E9E', icon: 'information-circle', iconBg: '#F5F5F5', iconFg: '#757575',
    badgeBg: '#F5F5F5', badgeFg: '#757575', label: 'ไม่ระบุ',
    advice: 'ไม่มีข้อมูล PHI',
  },
};

function DetailCell({ icon, label, value, valueColor }) {
  return (
    <View style={styles.cell}>
      <Ionicons name={icon} size={14} color="#757575" />
      <Text style={styles.cellLabel}>{label}</Text>
      <Text style={[styles.cellValue, valueColor && { color: valueColor, fontWeight: 'bold' }]}>
        {value}
      </Text>
    </View>
  );
}

function SummaryItem({ icon, count, label, color }) {
  return (
    <View style={styles.summaryItem}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.summaryCount, { color }]}>{count}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#F0F7EE' },

  summaryBar: {
    flexDirection: 'row', backgroundColor: '#fff',
    padding: 12, justifyContent: 'space-around',
    borderBottomWidth: 1, borderBottomColor: '#E0E0E0',
  },
  summaryItem:  { alignItems: 'center', gap: 2 },
  summaryCount: { fontSize: 20, fontWeight: 'bold' },
  summaryLabel: { fontSize: 11, color: '#757575' },

  card: {
    backgroundColor: '#fff', borderRadius: 14, marginBottom: 12,
    padding: 16, borderLeftWidth: 5,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 5,
  },
  cardHeader:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle:   { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  headerText:   { flex: 1 },
  farmName:     { fontWeight: 'bold', color: '#212121', fontSize: 15 },
  productName:  { color: '#757575', fontSize: 13, marginTop: 2 },
  statusBadge:  { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText:   { fontSize: 12, fontWeight: 'bold' },

  divider: { height: 1, backgroundColor: '#F5F5F5', marginVertical: 12 },

  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 0 },
  cell: {
    width: '50%', paddingVertical: 6, paddingHorizontal: 4,
    flexDirection: 'column', gap: 2,
  },
  cellLabel: { fontSize: 11, color: '#9E9E9E' },
  cellValue: { fontSize: 13, color: '#212121' },

  adviceBox: { borderRadius: 8, padding: 10, marginTop: 12 },
  adviceText: { fontSize: 13, fontWeight: '500' },

  empty: { alignItems: 'center', marginTop: 80, paddingHorizontal: 32, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: '#757575' },
  emptyMsg:   { fontSize: 14, color: '#9E9E9E', textAlign: 'center', lineHeight: 22 },
});
