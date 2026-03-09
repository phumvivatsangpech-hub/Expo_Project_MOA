import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const ACTIVE_COLOR   = '#2D6A4F';
const INACTIVE_COLOR = '#9E9E9E';
const HEADER_BG      = '#2D6A4F';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor:   ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          height: 64,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle: { backgroundColor: HEADER_BG },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold', fontSize: 18 },
      }}
    >
      <Tabs.Screen name="index"
        options={{ title: 'หน้าหลัก',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} /> }} />
      <Tabs.Screen name="farms"
        options={{ title: 'แปลงของฉัน',
          tabBarIcon: ({ color, size }) => <Ionicons name="leaf" size={size} color={color} /> }} />
      <Tabs.Screen name="spray"
        options={{ title: 'ประวัติพ่นยา',
          tabBarIcon: ({ color, size }) => <Ionicons name="water" size={size} color={color} /> }} />
      <Tabs.Screen name="recommend"
        options={{ title: 'แนะนำ MoA',
          tabBarIcon: ({ color, size }) => <Ionicons name="shuffle" size={size} color={color} /> }} />
      <Tabs.Screen name="alerts"
        options={{ title: 'PHI แจ้งเตือน',
          tabBarIcon: ({ color, size }) => <Ionicons name="notifications" size={size} color={color} /> }} />
    </Tabs>
  );
}