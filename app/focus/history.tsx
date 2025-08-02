import BackNavigationHadler from '@/components/backNav';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { AnimatePresence, MotiView } from 'moti';
import { useCallback, useState } from 'react';
import {
  FlatList,
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View
} from 'react-native';

const FOCUS_HISTORY_KEY = 'focus-sessions';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Session = {
  id: string;
  name: string;
  startTime: number;
  endTime: number;
  duration: number;
  pausedDuration?: number;
  targetMinutes?: number;
  targetReached?: boolean;
  break?: boolean;
};

export default function FocusHistoryScreen() {
  const [history, setHistory] = useState<Session[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [totalFocusSeconds, setTotalFocusSeconds] = useState(0);
  const [dailyStreak, setDailyStreak] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    const data = await AsyncStorage.getItem(FOCUS_HISTORY_KEY);
    const parsed: Session[] = data ? JSON.parse(data).reverse() : [];
    setHistory(parsed);

    // Total time
    const total = parsed.reduce((acc, session) => acc + session.duration, 0);
    setTotalFocusSeconds(total);

    // Streak
    const daysSet = new Set(parsed.map((s) =>
      new Date(s.startTime).toDateString()
    ));
    const today = new Date();
    let streak = 0;
    for (let i = 0; i < 1000; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      if (daysSet.has(d.toDateString())) {
        streak++;
      } else {
        break;
      }
    }
    setDailyStreak(streak);
  };


  const toggleExpand = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}m ${sec}s`;
  };
  const getStats = () => {
  const dates = new Set<string>();
  let totalFocusSeconds = 0;

  history.forEach((session) => {
    if (!session.break) {
      const date = new Date(session.startTime).toDateString();
      dates.add(date);
      totalFocusSeconds += session.duration;
    }
  });

  // Sort dates and calculate streak
  const sortedDates = Array.from(dates)
    .map((d) => new Date(d))
    .sort((a, b) => b.getTime() - a.getTime());

  let streak = 0;
  const today = new Date();
  for (let i = 0; i < sortedDates.length; i++) {
    const diffDays = Math.floor(
      (today.getTime() - sortedDates[i].getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === i) {
      streak++;
    } else {
      break;
    }
  }

  return { streak, totalFocusSeconds };
};

  const renderItem = ({ item }: { item: Session }) => {
    const expanded = expandedIds.includes(item.id);
    return (
      <TouchableOpacity activeOpacity={0.9} onPress={() => toggleExpand(item.id)}>
        <MotiView
          from={{ opacity: 0.8, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ default: { type: 'timing', duration: 300 }}}
          style={styles.card}
        >
          <Text style={styles.name}>{item.name || 'Unnamed Session'}</Text>
          <View style={styles.row}>
            <Feather name="clock" size={16} style={styles.icon} />
            <Text style={styles.meta}>Duration: {formatTime(item.duration)}</Text>
          </View>
          <View style={styles.row}>
            <Feather name="calendar" size={16} style={styles.icon} />
            <Text style={styles.meta}>
              {new Date(item.startTime).toLocaleDateString()}
            </Text>
          </View>
          {item.targetMinutes && (
            <View style={styles.row}>
              <Feather name="target" size={16} style={styles.icon} />
              <Text style={styles.meta}>
                Target: {item.targetReached ? 'Achieved' : 'Missed'}
              </Text>
            </View>
          )}

          <AnimatePresence>
            {expanded && (
              <MotiView
                from={{ opacity: 0, translateY: -10 }}
                animate={{ opacity: 1, translateY: 0 }}
                exit={{ opacity: 0, translateY: -10 }}
                transition={{ default: { type: 'timing', duration: 200 }}}
              >
                <View style={styles.detail}>
                  <View style={styles.row}>
                    <Feather name="play-circle" size={16} style={styles.icon} />
                    <Text style={styles.meta}>
                      Start: {new Date(item.startTime).toLocaleTimeString()}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Feather name="stop-circle" size={16} style={styles.icon} />
                    <Text style={styles.meta}>
                      End: {new Date(item.endTime).toLocaleTimeString()}
                    </Text>
                  </View>
                  {typeof item.pausedDuration === 'number' && item.pausedDuration > 0 && (
                    <View style={styles.row}>
                      <Feather name="pause-circle" size={16} style={styles.icon} />
                      <Text style={styles.meta}>
                        Paused: {formatTime(item.pausedDuration)}
                      </Text>
                    </View>
                  )}
                  {item.break && (
                    <View style={styles.row}>
                      <Feather name="coffee" size={16} style={styles.icon} />
                      <Text style={styles.meta}>Break session</Text>
                    </View>
                  )}
                </View>
              </MotiView>
            )}
          </AnimatePresence>
        </MotiView>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <BackNavigationHadler link="/" />
      <Text style={styles.heading}>Focus Session History</Text>
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Streak</Text>
          <Text style={styles.statValue}>{dailyStreak} days</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total Focus</Text>
          <Text style={styles.statValue}>
            {Math.floor(totalFocusSeconds / 60)} min
          </Text>
        </View>
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#0B0F1D' },
  heading: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 30,
    color: '#fff',
    fontFamily: 'monospace',
  },
  card: {
    backgroundColor: '#1f2433',
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
  },
  name: { fontSize: 20, fontWeight: '700', color: '#00FFB7', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
  icon: { marginRight: 8, color: '#00FFB7' },
  meta: { fontSize: 14, color: '#fff' },
  detail: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#2C3340',
    paddingTop: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#161B29',
    padding: 16,
    borderRadius: 20,
    marginBottom: 20,
  },
  statBox: { alignItems: 'center' },
  statLabel: { color: '#aaa', fontSize: 14 },
  statValue: { color: '#00FFB7', fontSize: 24, fontWeight: 'bold' },

});