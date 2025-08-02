// app/budget/_layout.tsx
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';
import { HistoryIcon, TimerIcon } from 'lucide-react-native';
import { StyleSheet, useColorScheme } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

export default function BudgetLayout() {
  const isDark = useColorScheme() === 'dark';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          height: 90,
        },
        tabBarBackground: () => (
          <Animated.View entering={FadeInDown} exiting={FadeOutDown}>
            <BlurView
              intensity={80}
              tint={isDark ? 'dark' : 'light'}
              style={styles.blur}
            >
              <LinearGradient
                colors={isDark ? ['#0f0f0f88', '#1f1f1f'] : ['#ffffffcc', '#eaeaea']}
                start={[0, 0]}
                end={[1, 1]}
                style={styles.gradient}
              />
            </BlurView>
          </Animated.View>
        ),
        tabBarLabelStyle: {
          fontWeight: '600',
          fontSize: 13,
        },
        tabBarActiveTintColor: '#22c55e',
        tabBarInactiveTintColor: '#9ca3af',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <TimerIcon color={color} size={size} strokeWidth={2.2} />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <HistoryIcon color={color} size={size} strokeWidth={2.2} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  blur: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
});
