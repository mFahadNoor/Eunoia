import { Tabs } from 'expo-router';
import { StyleSheet, View, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { getHeaderTitle } from '@react-navigation/elements';

const JOURNAL_ACCENT = '#4c669f';

export default function JournalLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerTransparent: true,
        tabBarActiveTintColor: JOURNAL_ACCENT,
        tabBarInactiveTintColor: '#888',
        tabBarStyle: {
          backgroundColor: 'rgba(0,0,0,0.8)',
          borderTopWidth: 0,
          position: 'absolute',
          elevation: 0,
          height: 90,
          paddingBottom: 20,
        },
        header: ({ route, options }) => {
          const title = getHeaderTitle(options, route.name);
          return (
            <BlurView intensity={20} tint="dark" style={styles.headerBlurContainer}>
              <Text style={styles.headerTitle}>{title}</Text>
            </BlurView>
          );
        },
      }}
    >
      <Tabs.Screen
        name="today"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="habits"
        options={{
          title: 'Habits',
          tabBarIcon: ({ color, size }) => <Ionicons name="checkmark-done-circle-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="viewDay"
        options={{
          href: null,
          title: 'View Day',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerBlurContainer: {
    paddingTop: 50,
    paddingBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
});
