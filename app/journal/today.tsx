import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CalendarList } from 'react-native-calendars';
import { BlurView } from 'expo-blur';

const JOURNAL_ACCENT = '#00f2ff';

const calendarTheme = {
  calendarBackground: '#0a0a0a',
  textSectionTitleColor: '#ffffff',
  dayTextColor: '#ffffff',
  todayTextColor: JOURNAL_ACCENT,
  selectedDayTextColor: '#ffffff',
  monthTextColor: JOURNAL_ACCENT,
  indicatorColor: JOURNAL_ACCENT,
  textDisabledColor: '#555555',
  arrowColor: JOURNAL_ACCENT,
  'stylesheet.calendar.header': {
    week: {
      marginTop: 5,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
  },
};

export default function TodayScreen() {
  const calendarRef = useRef<any>(null);
  const { width } = Dimensions.get('window');
  const [mood, setMood] = useState<number>(5);
  const [showMoodValue, setShowMoodValue] = useState(false);

  const [log, setLog] = useState('');
  const [markedDates, setMarkedDates] = useState<any>({});
  const [today, setToday] = useState('');
  const router = useRouter();

  useEffect(() => {
    const now = new Date().toISOString().split('T')[0];
    setToday(now);
    loadData(now);
    loadMarkers();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMarkers(); // Refresh markers when screen regains focus
    }, [])
  );

  const loadData = async (date: string) => {
    try {
      const entry = await AsyncStorage.getItem(`journal-${date}`);
      if (entry) {
        const parsed = JSON.parse(entry);
        setMood(parsed.mood || 5);
        setLog(parsed.log || '');
      } else {
        setMood(5);
        setLog('');
      }
    } catch (e) {
      console.error('Failed to load data', e);
    }
  };

  const loadMarkers = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const journalKeys = keys.filter((key) => key.startsWith('journal-'));
      const entries = await AsyncStorage.multiGet(journalKeys);

      const habitsData = await AsyncStorage.getItem('habits');
      const habitList = habitsData ? JSON.parse(habitsData) : [];
      const validHabitIds = new Set(habitList.map((h: any) => h.id));

      const newMarks: any = {};
      entries.forEach(([key, value]) => {
        if (!value) return;
        const date = key.replace('journal-', '');
        const parsed = JSON.parse(value);

        const dots = [];
        if (parsed.mood) dots.push({ key: 'mood', color: '#00f2ff' });
        if (parsed.log) dots.push({ key: 'log', color: 'orange' });
        
        const validHabits = (parsed.habits || []).filter((hid: string) => validHabitIds.has(hid));
        if (validHabits.length > 0) dots.push({ key: 'habit', color: 'green' });

        if (dots.length) {
          newMarks[date] = { marked: true, dots };
        }
      });

      setMarkedDates(newMarks);
    } catch (err) {
      console.error('Error loading markers', err);
    }
  };

  const saveEntry = async () => {
    try {
      const old = await AsyncStorage.getItem(`journal-${today}`);
      let prevHabits = [];
      if (old) {
        const parsed = JSON.parse(old);
        prevHabits = parsed.habits || [];
      }

      await AsyncStorage.setItem(
        `journal-${today}`,
        JSON.stringify({ mood, log, habits: prevHabits })
      );
      await loadMarkers();
    } catch (err) {
      console.error('Failed to save entry', err);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.sectionCard}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.sectionContent}>
          <Text style={styles.heading}>Mood Today</Text>
          <View style={styles.sliderContainer}>
            <Slider
              minimumValue={1}
              maximumValue={10}
              step={1}
              value={mood}
              onValueChange={(value) => {
                setMood(value);
                setShowMoodValue(true);
              }}
              onSlidingComplete={() => {
                setTimeout(() => setShowMoodValue(false), 1000);
              }}
              minimumTrackTintColor={JOURNAL_ACCENT}
              maximumTrackTintColor="#555"
              thumbTintColor={JOURNAL_ACCENT}
            />
            {showMoodValue && <Text style={styles.moodValue}>{mood}</Text>}
          </View>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.sectionContent}>
          <Text style={styles.heading}>Daily Log</Text>
          <TextInput
            placeholder="Write your thoughts..."
            value={log}
            onChangeText={setLog}
            style={[styles.input, { height: 120 }]}
            multiline
            placeholderTextColor="#ccc"
          />
        </View>
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={saveEntry}>
        <Text style={styles.saveBtnText}>Save Entry</Text>
      </TouchableOpacity>

      <Text style={[styles.heading, { marginTop: 30 }]}>Calendar</Text>
      <View style={styles.calendarContainer}>
        <CalendarList
          ref={calendarRef}
          pastScrollRange={12}
          futureScrollRange={12}
          scrollEnabled={true}
          markingType="multi-dot"
          markedDates={markedDates}
          onDayPress={(day) => {
            router.push({ pathname: '/journal/viewDay', params: { date: day.dateString } });
          }}
          horizontal={true}
          pagingEnabled={true}
          calendarWidth={width}
          style={styles.calendar}
          theme={calendarTheme}
        />
        <TouchableOpacity
          style={styles.todayBtn}
          onPress={() => {
            calendarRef.current?.scrollToDay?.(today, 0, true);
          }}
        >
          <Text style={styles.todayBtnText}>Go to Today</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#0a0a0a',
    paddingTop: 80,
  },
  heading: {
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
  sliderContainer: {
    marginBottom: 20,
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  moodValue: {
    textAlign: 'center',
    fontSize: 16,
    color: '#fff',
    marginTop: 8,
    fontFamily: 'monospace',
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
  saveBtn: {
    backgroundColor: JOURNAL_ACCENT,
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
  calendarContainer: {
    borderRadius: 15,
    overflow: 'hidden',
    marginVertical: 10,
  },
  calendar: {
    alignSelf: 'center',
  },
  todayBtn: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    padding: 10,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    alignItems: 'center',
  },
  todayBtnText: {
    color: JOURNAL_ACCENT,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
});
