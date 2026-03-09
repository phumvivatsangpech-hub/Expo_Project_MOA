/**
 * app/(tabs)/spray.jsx
 * 💧 ประวัติการพ่นยาทั้งหมด
 */

import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, Alert,
} from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getSprayRecords, deleteSprayRecord } from '../../database/db';

const MOA_COLORS = {
  insecticide: { bg: '#E8F5E9', fg: '#2D6A4F' },
  fungicide:   { bg: '#E3F2FD', fg: '#1565C0' },
};

export default function SprayScreen() {
  const [records, setRecords] = useState([]);

  const load = useCallback(() => {
    try { setRecords(getSprayRecords()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleDelete = (item) => {
    Alert.alert(
      'ลบบันทึก',
      `ต้องการลบบันทึกการพ่น "${item.product_name}" ที่ ${item.farm_name}?`,
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ลบ', style: 'destructive',
          onPress: () => { deleteSprayRecord(item.id); load(); },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const palette = MOA_COLORS[item.moa_pest_type] || MOA_COLORS.insecticide;
    const phi = item.phi_days;

    return (
      <View style={styles.card}>
        {/* Header row */}
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <Text style={styles.farmName}>{item.farm_name}</Text>
            <Text style={styles.date}>{item.spray_date}</Text>
          </View>
          <TouchableOpacity onPress={() => handleDelete(item)}>
            <Ionicons name="trash-outline" size={20} color="#D32F2F" />
          </TouchableOpacity>
        </View>

        {/* Product info */}
        <Text style={styles.productName}>{item.product_name}</Text>
        <Text style={styles.ingredientName}>{item.ingredient_name}</Text>

        {/* Tags */}
        <View style={styles.tagRow}>
          <Tag label={`MoA ${item.moa_code}`} bg={palette.bg} fg={palette.fg} />
          <Tag label={item.moa_name} bg={palette.bg} fg={palette.fg} />
          {item.pest_name && (
            <Tag label={item.pest_name} bg="#FFF3E0" fg="#E65100" />
          )}
        </View>

        {/* Details */}
        <View style={styles.detailsRow}>
          {item.dose_ml_per_l && (
            <Detail icon="flask-outline" label={`${item.dose_ml_per_l} มล./ล.`} />
          )}
          {item.water_l_per_rai && (
            <Detail icon="water-outline" label={`${item.water_l_per_rai} ล./ไร่`} />
          )}
          {phi > 0 && (
            <Detail icon="time-outline" label={`PHI ${phi} วัน`} color="#F9A825" />
          )}
        </View>

        {/* Harvest date */}
        {item.harvest_date ? (
          <View style={styles.harvestRow}>
            <Ionicons name="calendar-outline" size={14} color="#2D6A4F" />
            <Text style={styles.harvestDate}>เก็บเกี่ยว: {item.harvest_date}</Text>
          </View>
        ) : null}

        {/* Notes */}
        {item.notes ? (
          <Text style={styles.notes}>📝 {item.notes}</Text>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={records}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="water-outline" size={64} color="#B0BEC5" />
            <Text style={styles.emptyTitle}>ยังไม่มีบันทึกการพ่นยา</Text>
            <Text style={styles.emptyMsg}>กดปุ่ม + เพื่อเริ่มบันทึก</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-spray')}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function Tag({ label, bg, fg }) {
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <Text style={[styles.tagText, { color: fg }]}>{label}</Text>
    </View>
  );
}

function Detail({ icon, label, color = '#757575' }) {
  return (
    <View style={styles.detail}>
      <Ionicons name={icon} size={14} color={color} />
      <Text style={[styles.detailText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F7EE' },

  card: {
    backgroundColor: '#fff', borderRadius: 14,
    marginBottom: 10, padding: 16,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 5,
  },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 6,
  },
  headerLeft: { flex: 1 },
  farmName:   { fontWeight: 'bold', color: '#212121', fontSize: 15 },
  date:       { color: '#9E9E9E', fontSize: 12, marginTop: 2 },

  productName:   { color: '#2D6A4F', fontSize: 15, fontWeight: '600', marginBottom: 2 },
  ingredientName:{ color: '#757575', fontSize: 12, marginBottom: 10 },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  tag:    { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tagText:{ fontSize: 11, fontWeight: '600' },

  detailsRow: { flexDirection: 'row', gap: 14, marginBottom: 6 },
  detail:     { flexDirection: 'row', alignItems: 'center', gap: 4 },
  detailText: { fontSize: 12 },

  harvestRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  harvestDate:{ color: '#2D6A4F', fontSize: 12 },

  notes: { color: '#757575', fontSize: 12, marginTop: 6, fontStyle: 'italic' },

  empty:      { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: '#757575' },
  emptyMsg:   { fontSize: 14, color: '#9E9E9E' },

  fab: {
    position: 'absolute', right: 20, bottom: 24,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: '#2D6A4F', alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8,
  },
});
