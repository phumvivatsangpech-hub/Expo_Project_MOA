/**
 * app/add-farm.jsx
 * Modal: เพิ่มแปลงใหม่
 */

import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { addFarm, getCrops } from '../database/db';

export default function AddFarm() {
  const [name,     setName]     = useState('');
  const [location, setLocation] = useState('');
  const [areaRai,  setAreaRai]  = useState('');
  const [cropId,   setCropId]   = useState(null);
  const [crops,    setCrops]    = useState([]);

  useEffect(() => {
    try { setCrops(getCrops()); } catch (e) { console.error(e); }
  }, []);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('แจ้งเตือน', 'กรุณาระบุชื่อแปลง');
      return;
    }
    try {
      addFarm(name.trim(), location.trim(), areaRai, cropId);
      Alert.alert('สำเร็จ', `เพิ่มแปลง "${name}" เรียบร้อยแล้ว`, [
        { text: 'ตกลง', onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert('เกิดข้อผิดพลาด', e.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* ─── ชื่อแปลง ─── */}
        <FieldLabel label="ชื่อแปลง *" icon="leaf" />
        <TextInput
          style={styles.input}
          placeholder="เช่น แปลงมะม่วงหลังบ้าน"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#B0BEC5"
        />

        {/* ─── ตำแหน่ง ─── */}
        <FieldLabel label="ตำแหน่ง / หมู่บ้าน" icon="location" />
        <TextInput
          style={styles.input}
          placeholder="เช่น ต.ท่าใหม่ อ.ท่าใหม่ จ.จันทบุรี"
          value={location}
          onChangeText={setLocation}
          placeholderTextColor="#B0BEC5"
        />

        {/* ─── ขนาดแปลง ─── */}
        <FieldLabel label="ขนาดแปลง (ไร่)" icon="resize" />
        <TextInput
          style={styles.input}
          placeholder="เช่น 5.5"
          value={areaRai}
          onChangeText={setAreaRai}
          keyboardType="decimal-pad"
          placeholderTextColor="#B0BEC5"
        />

        {/* ─── เลือกพืช ─── */}
        <FieldLabel label="พืชที่ปลูก" icon="nutrition" />
        <View style={styles.cropGrid}>
          {crops.map(c => (
            <TouchableOpacity
              key={c.id}
              style={[styles.cropChip, cropId === c.id && styles.cropChipActive]}
              onPress={() => setCropId(prev => prev === c.id ? null : c.id)}
            >
              <Text style={[styles.cropChipText, cropId === c.id && styles.cropChipTextActive]}>
                {c.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ─── ปุ่มบันทึก ─── */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Ionicons name="checkmark-circle" size={24} color="#fff" />
          <Text style={styles.saveBtnText}>บันทึกแปลง</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelBtnText}>ยกเลิก</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FieldLabel({ label, icon }) {
  return (
    <View style={styles.labelRow}>
      <Ionicons name={icon + '-outline'} size={16} color="#2D6A4F" />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F7EE', padding: 16 },

  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, marginBottom: 6 },
  label:    { fontSize: 14, fontWeight: '600', color: '#424242' },

  input: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14,
    fontSize: 15, color: '#212121',
    borderWidth: 1.5, borderColor: '#E0E0E0',
  },

  cropGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  cropChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E0E0E0',
  },
  cropChipActive:     { backgroundColor: '#2D6A4F', borderColor: '#2D6A4F' },
  cropChipText:       { fontSize: 13, color: '#757575' },
  cropChipTextActive: { color: '#fff', fontWeight: 'bold' },

  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, backgroundColor: '#2D6A4F', borderRadius: 14,
    padding: 16, marginTop: 32,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  cancelBtn: { alignItems: 'center', marginTop: 14, padding: 12 },
  cancelBtnText: { color: '#757575', fontSize: 15 },
});
