// app/journal/dashboard.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';

export default function DashboardScreen() {
  const [streakInfo, setStreakInfo] = useState({ length: 0, habit: '' });
  const [totalLogs, setTotalLogs] = useState(0);
  const [totalMoods, setTotalMoods] = useState(0);
  const [totalHabitCompletions, setTotalHabitCompletions] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const journalKeys = keys.filter((key) => key.startsWith('journal-'));
      const entries = await AsyncStorage.multiGet(journalKeys);
      const habitData = await AsyncStorage.getItem('habits');
      const habitList = habitData ? JSON.parse(habitData) : [];
      const validHabitIds = new Set(habitList.map((h: any) => h.id));

      let logs = 0;
      let moods = 0;
      let habitsDone = 0;

      const habitDays: Record<string, Set<string>> = {};

      const sorted = entries
        .map(([k, v]) => {
          const d = k.replace('journal-', '');
          return { date: d, data: v ? JSON.parse(v) : {} };
        })
        .sort((a, b) => a.date.localeCompare(b.date));

      sorted.forEach(({ date, data }) => {
        if (data.log) logs++;
        if (data.mood) moods++;
        if (Array.isArray(data.habits)) {
          const filteredHabits = data.habits.filter((h: string) => validHabitIds.has(h));
          habitsDone += filteredHabits.length;
          filteredHabits.forEach((h: string) => {
            if (!habitDays[h]) habitDays[h] = new Set();
            habitDays[h].add(date);
          });
        }
      });

      let maxStreak = 0;
      let streakHabit = '';

      for (const [habitId, days] of Object.entries(habitDays)) {
        const sortedDays = Array.from(days).sort();
        let currentStreak = 1;
        let longest = 1;
        for (let i = 1; i < sortedDays.length; i++) {
          const prev = new Date(sortedDays[i - 1]);
          const curr = new Date(sortedDays[i]);
          const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
          if (diff === 1) {
            currentStreak++;
            longest = Math.max(longest, currentStreak);
          } else {
            currentStreak = 1;
          }
        }
        if (longest > maxStreak) {
          maxStreak = longest;
          const matched = habitList.find((h: any) => h.id === habitId);
          streakHabit = matched?.name || habitId;
        }
      }

      setStreakInfo({ length: maxStreak, habit: streakHabit });
      setTotalLogs(logs);
      setTotalMoods(moods);
      setTotalHabitCompletions(habitsDone);
    } catch (e) {
      console.error('Failed to load stats', e);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Your Journal Stats</Text>
      <Stat label="Longest Habit Streak" value={`${streakInfo.length} days - ${streakInfo.habit}`} />
      <Stat label="Total Logs" value={totalLogs} />
      <Stat label="Total Moods" value={totalMoods} />
      <Stat label="Habits Done" value={totalHabitCompletions} />
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  const cardScale = useSharedValue(1);
  const onPressIn = () => (cardScale.value = withSpring(0.98));
  const onPressOut = () => (cardScale.value = withSpring(1));
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: cardScale.value }] }));

  return (
    <Animated.View style={[styles.statBox, animatedStyle]}>
      <Pressable onPressIn={onPressIn} onPressOut={onPressOut} style={styles.statContent}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    paddingTop: 80,
  },
  contentContainer: {
    padding: 20,
    paddingTop: 100, // To account for the transparent header
    alignItems: 'center',
  },
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginVertical: 20,
    fontFamily: 'monospace',
    textShadowColor: 'rgba(0, 255, 255, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  statBox: {
    backgroundColor: 'transparent',
    borderRadius: 15,
    marginVertical: 10,
    width: '100%',
    overflow: 'hidden', // Crucial for BlurView to respect borderRadius
  },
  statContent: {
    padding: 20,
    borderRadius: 15, // Match parent for consistent blur effect
    overflow: 'hidden', // Ensure content is clipped by rounded corners
  },
  statLabel: {
    fontSize: 16,
    color: '#ccc',
    fontFamily: 'monospace',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00f2ff',
    fontFamily: 'monospace',
    textShadowColor: 'rgba(0, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
});
