import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { AnimatePresence, MotiView } from 'moti';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  item: any;
  formatTime: (ms: number) => string;
}

export default function SessionCard({ item, formatTime }: Props) {
  const [expanded, setExpanded] = useState(false);
  const paused = typeof item.pausedDuration === 'number' ? item.pausedDuration : 0;

  return (
    <Pressable onPress={() => setExpanded(!expanded)} style={{ marginBottom: 16 }}>
      <MotiView
        style={styles.card}
        from={{ opacity: 0.5, translateY: 10 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ default: { type: 'timing', duration: 500 }}}
      >
        <BlurView intensity={50} tint="light" style={styles.blur}>
          <Text style={styles.name}>{item.name || 'Unnamed Session'}</Text>

          <View style={styles.infoRow}>
            <Feather name="clock" style={styles.icon} />
            <Text style={styles.text}>
                {formatTime(item.duration)}
                {item.targetMinutes && (
                <Text style={styles.target}>
                    {'  '}
                    {item.targetReached ? '-  Achieved' : '-  Missed'}
                </Text>
                )}
            </Text>
            </View>


          <AnimatePresence>
            {expanded && (
              <MotiView
                from={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ default: { type: 'timing', duration: 300 }}}
                style={styles.expanded}
              >
                <View style={styles.grid}>
                  <View style={styles.row}>
                    <Feather name="play" style={styles.icon} />
                    <Text style={styles.meta}>
                      Start: {new Date(item.startTime).toLocaleTimeString()}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Feather name="square" style={styles.icon} />
                    <Text style={styles.meta}>
                      End: {new Date(item.endTime).toLocaleTimeString()}
                    </Text>
                  </View>
                  {paused > 0 && (
                    <View style={styles.row}>
                      <Feather name="pause-circle" style={styles.icon} />
                      <Text style={styles.meta}>Paused: {formatTime(paused)}</Text>
                    </View>
                  )}
                  {item.break && (
                    <View style={styles.row}>
                      <Feather name="coffee" style={styles.icon} />
                      <Text style={styles.meta}>Break Session</Text>
                    </View>
                  )}
                  {item.targetMinutes && (
                    <View style={styles.row}>
                      <Feather name="target" style={styles.icon} />
                      <Text style={styles.meta}>
                        Target: {item.targetMinutes} min —{' '}
                        {item.targetReached ? 'Achieved' : 'Missed'}
                      </Text>
                    </View>
                  )}
                                    {/* Date and Time */}
                    <View style={styles.row}>
                    <Feather name="calendar" size={16} style={styles.icon} />
                    <Text style={styles.meta}>
                        {new Date(item.startTime).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        })}
                    </Text>
                    </View>
                    <View style={styles.row}>
                    <Feather name="clock" size={16} style={styles.icon} />
                    <Text style={styles.meta}>
                        {new Date(item.startTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        })} –{' '}
                        {new Date(item.endTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        })}
                    </Text>
                    </View>
                </View>

              </MotiView>
            )}
          </AnimatePresence>
        </BlurView>
      </MotiView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  blur: {
    padding: 16,
    borderRadius: 20,
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  icon: {
    fontSize: 18,
    marginRight: 10,
    opacity: 0.6,
  },
  text: {
    fontSize: 16,
  },
  expanded: {
    marginTop: 12,
  },
  grid: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  meta: {
    fontSize: 14,
    color: '#444',
    fontWeight: '500',
  },
  target: {
    fontSize: 14,
    marginLeft: 8,
    color: '#666',
    fontWeight: '500',
  },

});
