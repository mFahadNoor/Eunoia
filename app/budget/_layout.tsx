import { Tabs } from 'expo-router';
import { Banknote, Home, Wallet } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

const BUDGET_ACCENT = '#38ef7d';

export default function BudgetLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: BUDGET_ACCENT,
        tabBarInactiveTintColor: '#888888',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="banks"
        options={{
          title: 'Banks',
          tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Transactions',
          tabBarIcon: ({ color, size }) => <Banknote color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="addTransaction"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#1E1E1E',
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    borderTopWidth: 1,
    height: 90,
    paddingBottom: 15,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
