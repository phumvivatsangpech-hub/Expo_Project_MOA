/**
 * app/_layout.jsx
 * Root layout — เริ่มต้น DB และตั้งค่า Stack navigation
 */

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initDB } from '../database/db';
import { seedData } from '../database/seed';

const HEADER_GREEN = '#2D6A4F';

export default function RootLayout() {
  useEffect(() => {
    try {
      initDB();
      seedData();
    } catch (e) {
      console.error('❌ DB init error:', e);
    }
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack>
        {/* Tab navigator — ซ่อน header ที่นี่ (แต่ละ tab จัดการเอง) */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* Modal: เพิ่มแปลง */}
        <Stack.Screen
          name="add-farm"
          options={{
            title: 'เพิ่มแปลงใหม่',
            presentation: 'modal',
            headerStyle: { backgroundColor: HEADER_GREEN },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
          }}
        />

        {/* Modal: บันทึกพ่นยา */}
        <Stack.Screen
          name="add-spray"
          options={{
            title: 'บันทึกการพ่นยา',
            presentation: 'modal',
            headerStyle: { backgroundColor: HEADER_GREEN },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
          }}
        />

        {/* Page: รายละเอียดแปลง */}
        <Stack.Screen
          name="farm/[id]"
          options={{
            title: 'รายละเอียดแปลง',
            headerStyle: { backgroundColor: HEADER_GREEN },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
          }}
        />
      </Stack>
    </>
  );
}
