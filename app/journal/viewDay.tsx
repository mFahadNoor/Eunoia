// app/journal/viewDay.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

interface Habit {
  id: string;
  name: string;
  color: string;
}

export default function ViewDayScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const [mood, setMood] = useState('');
  const [log, setLog] = useState('');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [done, setDone] = useState<Record<string, boolean>>({});

  useEffect(() => {
      if (!date) return;
        loadHabitsAndEntry();
  }, [date]);
  
  const loadHabitsAndEntry = async () => {
    await loadHabits();
    await loadEntry();
  };

        

  const loadHabits = async () => {
    try {
      const stored = await AsyncStorage.getItem('habits');
      if (stored) {
        const parsed = JSON.parse(stored);
        setHabits(parsed);
      }
    } catch (err) {
      console.error('Error loading habits', err);
    }
  };

  const loadEntry = async () => {
  try {
      // 🧼 Reset state before loading new
      setMood('');
      setLog('');
      setDone({});
  
      const stored = await AsyncStorage.getItem(`journal-${date}`);
      if (stored) {
      const parsed = JSON.parse(stored);
      setMood(parsed.mood || '');
      setLog(parsed.log || '');
  
      const validHabits = await AsyncStorage.getItem('habits');
      const habitList: Habit[] = validHabits ? JSON.parse(validHabits) : [];
  
      const idToName: Record<string, string> = {};
      habitList.forEach((h) => (idToName[h.id] = h.name));
  
      const doneMap: Record<string, boolean> = {};
      (parsed.habits || []).forEach((hid: string) => {
          const name = idToName[hid];
          if (name) doneMap[name] = true;
      });
  
      setDone(doneMap);
      }
    } catch (err) {
      console.error('Error loading journal entry', err);
    }
  };


  const save = async () => {
    try {
      const nameToIdMap: Record<string, string> = {};
      habits.forEach((h) => (nameToIdMap[h.name] = h.id));

      const selectedHabits = Object.keys(done)
        .filter((name) => done[name])
        .map((name) => nameToIdMap[name])
        .filter(Boolean);

      await AsyncStorage.setItem(
        `journal-${date}`,
        JSON.stringify({ mood, log, habits: selectedHabits })
      );

      Alert.alert('Saved');
    } catch (err) {
      console.error('Error saving journal entry', err);
    }
  };

  const isFuture = new Date(date!) > new Date();
  
  const cardScale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: cardScale.value }] }));
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.headerDate}>{date}</Text>

      <View style={styles.sectionCard}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.sectionContent}>
          <Text style={styles.headingSmall}>Mood</Text>
          <TextInput
            value={mood}
            onChangeText={setMood}
            placeholder="Mood..."
            placeholderTextColor="#ccc"
            style={styles.input}
            editable={!isFuture}
          />
        </View>
      </View>

      <View style={styles.sectionCard}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.sectionContent}>
          <Text style={styles.headingSmall}>Log</Text>
          <TextInput
            value={log}
            onChangeText={setLog}
            placeholder="Log..."
            placeholderTextColor="#ccc"
            multiline
            style={[styles.input, { height: 120 }]}
            editable={!isFuture}
          />
        </View>
      </View>

      <View style={styles.sectionCard}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.sectionContent}>
          <Text style={styles.headingSmall}>Habits</Text>
          {habits.map((habit) => {
            
            const onPressIn = () => (cardScale.value = withSpring(0.98));
            const onPressOut = () => (cardScale.value = withSpring(1));
            

            return (
              <Animated.View key={habit.id} style={[styles.habitRow, animatedStyle]}>
                <Pressable onPressIn={onPressIn} onPressOut={onPressOut} style={styles.habitRowContent} disabled={isFuture}>
                  <View style={[styles.colorDot, { backgroundColor: habit.color }]} />
                  <Text style={styles.habitName}>{habit.name}</Text>
                  <Switch
                    value={!!done[habit.name]}
                    onValueChange={(val) => setDone((prev) => ({ ...prev, [habit.name]: val }))
                    }
                    trackColor={{ false: 'rgba(255,255,255,0.2)', true: '#00f2ff' }}
                    thumbColor={isFuture ? '#444' : '#fff'}
                    ios_backgroundColor="rgba(255,255,255,0.2)"
                    disabled={isFuture}
                  />
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </View>

      <TouchableOpacity onPress={save} disabled={isFuture} style={[styles.saveBtn, isFuture && styles.saveBtnDisabled]}>
        <Text style={styles.saveBtnText}>Save Entry</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  contentContainer: {
    padding: 16,
    paddingTop: 100, // To account for the transparent header
    paddingBottom: 40,
  },
  headerDate: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00f2ff',
    textAlign: 'center',
    marginVertical: 15,
    fontFamily: 'monospace',
    textShadowColor: 'rgba(0, 255, 255, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  headingSmall: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
    fontFamily: 'monospace',
    textShadowColor: 'rgba(0, 255, 255, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  sectionCard: {
    backgroundColor: 'transparent',
    borderRadius: 15,
    marginVertical: 10,
    overflow: 'hidden',
  },
  sectionContent: {
    padding: 20,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderColor: 'rgba(0,255,255,0.5)',
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    color: '#fff',
    fontFamily: 'monospace',
  },
  habitRow: {
    backgroundColor: 'transparent',
    borderRadius: 15,
    marginVertical: 8,
    overflow: 'hidden',
  },
  habitRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 10,
  },
  habitName: {
    flex: 1,
    fontSize: 18,
    color: '#fff',
    fontFamily: 'monospace',
  },
  saveBtn: {
    backgroundColor: '#00f2ff',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginVertical: 20,
  },
  saveBtnText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 18,
    fontFamily: 'monospace',
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
});
