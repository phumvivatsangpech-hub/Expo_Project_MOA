/**
 * app/add-spray.jsx
 * Modal: บันทึกการพ่นยา
 */

import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { addSprayRecord, getFarms, getProducts, getPests } from '../database/db';

const today = () => new Date().toISOString().split('T')[0]; // YYYY-MM-DD

export default function AddSpray() {
  const [farms,      setFarms]      = useState([]);
  const [products,   setProducts]   = useState([]);
  const [pests,      setPests]      = useState([]);

  const [farmId,     setFarmId]     = useState(null);
  const [productId,  setProductId]  = useState(null);
  const [pestId,     setPestId]     = useState(null);
  const [sprayDate,  setSprayDate]  = useState(today());
  const [dose,       setDose]       = useState('');
  const [water,      setWater]      = useState('80');
  const [area,       setArea]       = useState('');
  const [harvestDate,setHarvestDate]= useState('');
  const [notes,      setNotes]      = useState('');

  // Filter products by pest type
  const [pestFilter, setPestFilter] = useState('all');

  useEffect(() => {
    try {
      setFarms(getFarms());
      setProducts(getProducts());
      setPests(getPests());
    } catch (e) { console.error(e); }
  }, []);

  const filteredProducts = pestFilter === 'all'
    ? products
    : products.filter(p => p.moa_pest_type === pestFilter);

  const selectedProduct = products.find(p => p.id === productId);

  const handleSave = () => {
    if (!farmId)    { Alert.alert('แจ้งเตือน', 'กรุณาเลือกแปลง'); return; }
    if (!productId) { Alert.alert('แจ้งเตือน', 'กรุณาเลือกยา'); return; }
    if (!sprayDate) { Alert.alert('แจ้งเตือน', 'กรุณาระบุวันที่พ่นยา'); return; }

    try {
      addSprayRecord({
        farm_id: farmId, product_id: productId, pest_id: pestId,
        spray_date: sprayDate, dose_ml_per_l: dose,
        water_l_per_rai: water, area_treated_rai: area,
        notes, harvest_date: harvestDate,
      });
      Alert.alert('บันทึกสำเร็จ', 'บันทึกการพ่นยาเรียบร้อยแล้ว', [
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

        {/* ─── เลือกแปลง ─── */}
        <Section label="เลือกแปลง *" icon="leaf">
          {farms.length === 0 ? (
            <TouchableOpacity style={styles.addLink} onPress={() => router.push('/add-farm')}>
              <Text style={styles.addLinkText}>+ เพิ่มแปลงก่อน</Text>
            </TouchableOpacity>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {farms.map(f => (
                  <Chip
                    key={f.id} label={f.name}
                    active={farmId === f.id}
                    onPress={() => setFarmId(f.id)}
                  />
                ))}
              </View>
            </ScrollView>
          )}
        </Section>

        {/* ─── ประเภทยา ─── */}
        <Section label="ประเภทยา" icon="filter">
          <View style={styles.chipRow}>
            {[
              { key: 'all',          label: '🌿 ทั้งหมด' },
              { key: 'insecticide',  label: '🦗 แมลง' },
              { key: 'fungicide',    label: '🍄 เชื้อรา' },
            ].map(t => (
              <Chip
                key={t.key} label={t.label}
                active={pestFilter === t.key}
                onPress={() => { setPestFilter(t.key); setProductId(null); }}
              />
            ))}
          </View>
        </Section>

        {/* ─── เลือกยา ─── */}
        <Section label="เลือกผลิตภัณฑ์ *" icon="flask">
          <ScrollView style={styles.productList} nestedScrollEnabled>
            {filteredProducts.map(p => (
              <TouchableOpacity
                key={p.id}
                style={[styles.productRow, productId === p.id && styles.productRowActive]}
                onPress={() => setProductId(p.id)}
              >
                <View style={styles.productInfo}>
                  <Text style={[styles.productName, productId === p.id && { color: '#fff' }]}>
                    {p.trade_name}
                  </Text>
                  <Text style={[styles.productSub, productId === p.id && { color: '#B7E4C7' }]}>
                    {p.ingredient_name} • {p.concentration}
                  </Text>
                </View>
                <View style={styles.productMeta}>
                  <View style={[styles.moaBadge, productId === p.id && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                    <Text style={[styles.moaBadgeText, productId === p.id && { color: '#fff' }]}>
                      {p.moa_code}
                    </Text>
                  </View>
                  <Text style={[styles.phiText, productId === p.id && { color: '#FFF9C4' }]}>
                    PHI {p.phi_days}d
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Section>

        {/* แสดง MoA ของยาที่เลือก */}
        {selectedProduct && (
          <View style={styles.moaInfo}>
            <Ionicons name="information-circle" size={18} color="#1565C0" />
            <Text style={styles.moaInfoText}>
              กลุ่ม MoA: {selectedProduct.moa_code} — {selectedProduct.moa_name}
            </Text>
          </View>
        )}

        {/* ─── ศัตรูพืชเป้าหมาย ─── */}
        <Section label="ศัตรูพืชที่ต้องการกำจัด" icon="bug">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {pests.map(p => (
                <Chip
                  key={p.id} label={p.name}
                  active={pestId === p.id}
                  onPress={() => setPestId(prev => prev === p.id ? null : p.id)}
                />
              ))}
            </View>
          </ScrollView>
        </Section>

        {/* ─── วันที่ ─── */}
        <Section label="วันที่พ่นยา *" icon="calendar">
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD เช่น 2025-03-01"
            value={sprayDate}
            onChangeText={setSprayDate}
            placeholderTextColor="#B0BEC5"
          />
        </Section>

        {/* ─── อัตราใช้ ─── */}
        <Section label="อัตราใช้ยา (มล. ต่อ ลิตรน้ำ)" icon="flask">
          <TextInput
            style={styles.input}
            placeholder="เช่น 20"
            value={dose}
            onChangeText={setDose}
            keyboardType="decimal-pad"
            placeholderTextColor="#B0BEC5"
          />
        </Section>

        {/* ─── ปริมาณน้ำ ─── */}
        <Section label="ปริมาณน้ำ (ลิตร ต่อ ไร่)" icon="water">
          <TextInput
            style={styles.input}
            placeholder="ค่าปกติ 80 ลิตร/ไร่"
            value={water}
            onChangeText={setWater}
            keyboardType="decimal-pad"
            placeholderTextColor="#B0BEC5"
          />
        </Section>

        {/* ─── พื้นที่พ่น ─── */}
        <Section label="พื้นที่ที่พ่น (ไร่)" icon="resize">
          <TextInput
            style={styles.input}
            placeholder="เช่น 3.5"
            value={area}
            onChangeText={setArea}
            keyboardType="decimal-pad"
            placeholderTextColor="#B0BEC5"
          />
        </Section>

        {/* ─── วันเก็บเกี่ยว ─── */}
        <Section label="วันคาดว่าจะเก็บเกี่ยว (สำหรับแจ้งเตือน PHI)" icon="time">
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD (ไม่บังคับ)"
            value={harvestDate}
            onChangeText={setHarvestDate}
            placeholderTextColor="#B0BEC5"
          />
          {selectedProduct && harvestDate ? (
            <Text style={styles.phiHint}>
              ℹ️ PHI ของยานี้ = {selectedProduct.phi_days} วัน
            </Text>
          ) : null}
        </Section>

        {/* ─── หมายเหตุ ─── */}
        <Section label="หมายเหตุ" icon="create">
          <TextInput
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            placeholder="บันทึกเพิ่มเติม สภาพอากาศ ฯลฯ"
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholderTextColor="#B0BEC5"
          />
        </Section>

        {/* ─── บันทึก ─── */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Ionicons name="checkmark-circle" size={24} color="#fff" />
          <Text style={styles.saveBtnText}>บันทึกการพ่นยา</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelBtnText}>ยกเลิก</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Section({ label, icon, children }) {
  return (
    <View style={styles.section}>
      <View style={styles.labelRow}>
        <Ionicons name={icon + '-outline'} size={16} color="#2D6A4F" />
        <Text style={styles.label}>{label}</Text>
      </View>
      {children}
    </View>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F7EE' },
  section:   { paddingHorizontal: 16, paddingTop: 12 },
  labelRow:  { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  label:     { fontSize: 14, fontWeight: '600', color: '#424242' },

  input: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14,
    fontSize: 15, color: '#212121',
    borderWidth: 1.5, borderColor: '#E0E0E0',
  },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E0E0E0',
  },
  chipActive:     { backgroundColor: '#2D6A4F', borderColor: '#2D6A4F' },
  chipText:       { fontSize: 13, color: '#757575' },
  chipTextActive: { color: '#fff', fontWeight: 'bold' },

  productList: { maxHeight: 220 },
  productRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 6,
    borderWidth: 1.5, borderColor: '#E0E0E0',
  },
  productRowActive: { backgroundColor: '#2D6A4F', borderColor: '#2D6A4F' },
  productInfo: { flex: 1, marginRight: 8 },
  productName: { fontWeight: '600', color: '#212121' },
  productSub:  { fontSize: 12, color: '#757575', marginTop: 2 },
  productMeta: { alignItems: 'flex-end', gap: 4 },
  moaBadge:    {
    backgroundColor: '#E8F5E9', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  moaBadgeText:{ fontSize: 11, fontWeight: 'bold', color: '#2D6A4F' },
  phiText:     { fontSize: 11, color: '#F9A825', fontWeight: '600' },

  moaInfo: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#E3F2FD', marginHorizontal: 16, marginTop: 6,
    borderRadius: 10, padding: 12,
  },
  moaInfoText: { color: '#1565C0', fontSize: 13, flex: 1 },

  phiHint: { color: '#F9A825', fontSize: 12, marginTop: 6, paddingLeft: 4 },

  addLink: { padding: 12 },
  addLinkText: { color: '#2D6A4F', fontWeight: 'bold', fontSize: 14 },

  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, backgroundColor: '#2D6A4F', borderRadius: 14,
    padding: 16, marginHorizontal: 16, marginTop: 24,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  cancelBtn:     { alignItems: 'center', marginTop: 14, padding: 12 },
  cancelBtnText: { color: '#757575', fontSize: 15 },
});
