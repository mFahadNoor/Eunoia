import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const JOURNAL_ACCENT = '#4c669f';

interface Habit {
  id: string;
  name: string;
  color: string;
}

const getRandomRgb = () => {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  return `rgb(${r},${g},${b})`;
};

export default function HabitScreen() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [name, setName] = useState('');
  const [color, setColor] = useState(getRandomRgb());
  const [showConfirm, setShowConfirm] = useState(false);
  const [habitToDelete, setHabitToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadHabits();
  }, []);

  const loadHabits = async () => {
    try {
      const data = await AsyncStorage.getItem('habits');
      if (data) {
        setHabits(JSON.parse(data));
      }
    } catch (e) {
      console.error('Failed to load habits', e);
    }
  };

  const saveHabits = async (newHabits: Habit[]) => {
    try {
      await AsyncStorage.setItem('habits', JSON.stringify(newHabits));
      setHabits(newHabits);
    } catch (e) {
      console.error('Failed to save habits', e);
    }
  };

  const addHabit = () => {
    if (!name.trim()) return;
    const newHabit = { id: Date.now().toString(), name: name.trim(), color };
    const updated = [...habits, newHabit];
    saveHabits(updated);
    setName('');
    setColor(getRandomRgb());
  };

  const deleteHabit = async (id: string) => {
    const updated = habits.filter((h) => h.id !== id);
    await saveHabits(updated);

    const keys = await AsyncStorage.getAllKeys();
    const journalKeys = keys.filter((k) => k.startsWith('journal-'));
    const entries = await AsyncStorage.multiGet(journalKeys);

    for (const [key, value] of entries) {
      if (!value) continue;
      const parsed = JSON.parse(value);

      if (parsed.habits && Array.isArray(parsed.habits)) {
        parsed.habits = parsed.habits.filter((hid: string) => hid !== id);
        await AsyncStorage.setItem(key, JSON.stringify(parsed));
      }
    }
  };

  const cardScale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: cardScale.value }] }));
  const renderHabit = ({ item }: { item: Habit }) => {
    const onPressIn = () => (cardScale.value = withSpring(0.98));
    const onPressOut = () => (cardScale.value = withSpring(1));

    return (
      <Animated.View style={[styles.habitItem, animatedStyle]}>
        <Pressable onPressIn={onPressIn} onPressOut={onPressOut} style={styles.habitItemContent}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={[styles.colorDot, { backgroundColor: item.color }]} />
          <Text style={styles.habitName}>{item.name}</Text>
          <TouchableOpacity
            onPress={() => {
              setHabitToDelete(item.id);
              setShowConfirm(true);
            }}
            style={styles.deleteButton}
          >
            <Text style={styles.delete}>✕</Text>
          </TouchableOpacity>
        </Pressable>
      </Animated.View>
    );
  };

  const renderListFooter = () => (
    <>
      <Text style={styles.heading}>Add New Habit</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Habit name"
        placeholderTextColor="#ccc"
        style={styles.input}
      />
      <TextInput
        value={color}
        onChangeText={setColor}
        placeholder="e.g., #FF5733 or rgb(255,0,0)"
        placeholderTextColor="#ccc"
        style={styles.input}
      />
      <TouchableOpacity onPress={addHabit} style={styles.addBtn}>
        <Text style={styles.addBtnText}>Add Habit</Text>
      </TouchableOpacity>
    </>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        renderItem={renderHabit}
        ListHeaderComponent={<Text style={styles.heading}>Your Habits</Text>}
        ListFooterComponent={renderListFooter}
        contentContainerStyle={styles.listContentContainer}
        showsVerticalScrollIndicator={false}
      />

      {showConfirm && (
        <View style={styles.modalOverlay}>
          <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.modal}>
            <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
            <Text style={styles.modalText}>Delete this habit?</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: 'rgba(100,100,100,0.5)' }]}
                onPress={() => {
                  setShowConfirm(false);
                  setHabitToDelete(null);
                }}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: 'rgba(255,71,87,0.7)' }]}
                onPress={async () => {
                  if (habitToDelete) {
                    await deleteHabit(habitToDelete);
                    setShowConfirm(false);
                    setHabitToDelete(null);
                  }
                }}
              >
                <Text style={styles.modalBtnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    paddingTop: 80,
  },
  listContentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginVertical: 20,
  },
  habitItem: {
    backgroundColor: 'transparent',
    borderRadius: 15,
    marginVertical: 8,
    overflow: 'hidden',
  },
  habitItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  habitName: {
    flex: 1,
    fontSize: 18,
    color: '#fff',
  },
  deleteButton: {
    padding: 10,
  },
  delete: {
    color: '#ff4757',
    fontWeight: 'bold',
    fontSize: 24,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    color: '#fff',
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 10,
  },
  addBtn: {
    backgroundColor: JOURNAL_ACCENT,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginVertical: 10,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: 'transparent',
    padding: 25,
    borderRadius: 20,
    width: '85%',
    elevation: 10,
    overflow: 'hidden',
  },
  modalText: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 25,
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  modalBtn: {
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  modalBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});