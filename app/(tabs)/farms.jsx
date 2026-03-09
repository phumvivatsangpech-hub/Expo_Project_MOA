/**
 * app/(tabs)/farms.jsx
 * 🌾 แปลงของฉัน
 */

import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, Alert,
} from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getFarms, deleteFarm } from '../../database/db';

export default function FarmsScreen() {
  const [farms, setFarms] = useState([]);

  const load = useCallback(() => {
    try { setFarms(getFarms()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleDelete = (farm) => {
    Alert.alert(
      'ลบแปลง',
      `ต้องการลบ "${farm.name}" และบันทึกพ่นยาทั้งหมดในแปลงนี้ใช่หรือไม่?`,
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ลบ', style: 'destructive',
          onPress: () => { deleteFarm(farm.id); load(); },
        },
      ]
    );
  };

  const renderFarm = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/farm/${item.id}`)}
      activeOpacity={0.8}
    >
      {/* Left accent bar */}
      <View style={styles.cardAccent} />

      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.farmName}>{item.name}</Text>
          <TouchableOpacity onPress={() => handleDelete(item)}>
            <Ionicons name="trash-outline" size={20} color="#D32F2F" />
          </TouchableOpacity>
        </View>

        <View style={styles.metaRow}>
          <MetaItem icon="leaf-outline"     label={item.crop_name  || 'ไม่ระบุพืช'} />
          <MetaItem icon="location-outline" label={item.location   || 'ไม่ระบุตำแหน่ง'} />
          <MetaItem icon="resize-outline"   label={`${item.area_rai || 0} ไร่`} />
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.sprayBadge}>
            <Ionicons name="water" size={14} color="#2D6A4F" />
            <Text style={styles.sprayCount}>พ่นยา {item.spray_count} ครั้ง</Text>
          </View>
          <Text style={styles.viewDetail}>ดูรายละเอียด →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={farms}
        keyExtractor={item => String(item.id)}
        renderItem={renderFarm}
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="leaf-outline" size={64} color="#B0BEC5" />
            <Text style={styles.emptyTitle}>ยังไม่มีแปลงเกษตร</Text>
            <Text style={styles.emptyMsg}>กดปุ่ม + เพื่อเพิ่มแปลงแรกของคุณ</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-farm')}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function MetaItem({ icon, label }) {
  return (
    <View style={styles.meta}>
      <Ionicons name={icon} size={14} color="#757575" />
      <Text style={styles.metaText} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F7EE' },

  card: {
    flexDirection: 'row',
    backgroundColor: '#fff', borderRadius: 14,
    marginBottom: 12, overflow: 'hidden',
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 6,
  },
  cardAccent: { width: 6, backgroundColor: '#2D6A4F' },
  cardBody:   { flex: 1, padding: 14 },
  cardTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  farmName:   { fontSize: 16, fontWeight: 'bold', color: '#212121', flex: 1 },

  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  meta:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText:{ color: '#757575', fontSize: 13 },

  cardFooter: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 12,
  },
  sprayBadge:  {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#E8F5E9', paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20,
  },
  sprayCount:  { fontSize: 12, color: '#2D6A4F', fontWeight: '600' },
  viewDetail:  { fontSize: 13, color: '#52B788', fontWeight: '600' },

  empty: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: '#757575' },
  emptyMsg:   { fontSize: 14, color: '#9E9E9E', textAlign: 'center' },

  fab: {
    position: 'absolute', right: 20, bottom: 24,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: '#2D6A4F', alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8,
  },
});
