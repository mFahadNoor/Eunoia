import { Feather, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';
import { useFocusEffect } from 'expo-router';
import { AnimatePresence, MotiText, MotiView } from 'moti';
import { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { Easing } from 'react-native-reanimated';

const { height } = Dimensions.get('window');
const FOCUS_HISTORY_KEY = 'focus-sessions';

export default function FocusTimerScreen() {
  const lastNotifSent = useRef(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [pauseStart, setPauseStart] = useState<number | null>(null);
  const [totalPausedTime, setTotalPausedTime] = useState(0);
  const [name, setName] = useState('');
  const [targetMinutes, setTargetMinutes] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [targetWarning, setTargetWarning] = useState('');
  const [targetReachedLive, setTargetReachedLive] = useState(false);
  const NOTIF_ID = 'focus-session';
  const intervalRef = useRef<number | null>(null);

  const updateFocusNotification = async (elapsedSec: number, targetMin: number | null) => {
    await Notifications.dismissNotificationAsync(NOTIF_ID).catch(() => {});
    const minutes = Math.floor(elapsedSec / 60);
    const seconds = elapsedSec % 60;
    let content = `Focus mode is on. Stay off other apps!\nElapsed: ${minutes}m ${seconds}s`;

    if (targetMin) {
      const totalTargetSec = targetMin * 60;
      const remaining = Math.max(0, totalTargetSec - elapsedSec);
      const rm = Math.floor(remaining / 60);
      const rs = remaining % 60;
      content += `\nTarget Left: ${rm}m ${rs}s`;
    }

    await Notifications.scheduleNotificationAsync({
      identifier: NOTIF_ID,
      content: {
        title: 'Focus Session',
        body: content,
      },
      trigger: null,
    });
  };

  useFocusEffect(
    useCallback(() => {
      if (isRunning && !isPaused) {
        intervalRef.current = setInterval(() => {
          const nowTime = Date.now();
          setNow(nowTime);

          if (startTime) {
            const effective = nowTime - startTime - totalPausedTime;
            const elapsed = Math.floor(effective / 1000);
            if (elapsed % 60 === 0) {
              const target = parseFloat(targetMinutes);
              const parsed = Number(targetMinutes);
              if (targetMinutes !== '') {
                if (!Number.isFinite(parsed) || parsed < 1) {
                  setTargetWarning('Target must be at least 1 minute.');
                  return;
                } else {
                  setTargetWarning('');
                }
              }
              updateFocusNotification(elapsed, isNaN(target) ? null : target);
            }
          }

          if (isRunning && !isPaused && startTime && targetMinutes) {
            const target = parseFloat(targetMinutes);
            const elapsed = (Date.now() - startTime - totalPausedTime) / 1000;
            if (!isNaN(target) && elapsed >= target * 60) {
              setTargetReachedLive(true);
              setShowConfetti(true);
            }
          }
        }, 1000);
      }

      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }, [isRunning, isPaused])
  );

  const startSession = () => {
    const parsedTarget = parseFloat(targetMinutes);
    if (targetMinutes && (!parsedTarget || parsedTarget < 1)) {
      setTargetWarning('Target must be at least 1 minute.');
      return;
    }

    setTargetWarning('');
    setStartTime(Date.now());
    setNow(Date.now());
    setIsRunning(true);
    setIsPaused(false);
    setTotalPausedTime(0);
  };

  const stopSession = async () => {
    if (!startTime) return;
    const endTime = Date.now();
    const finalPaused = isPaused && pauseStart ? Date.now() - pauseStart : 0;
    const actualDuration = endTime - startTime - totalPausedTime - finalPaused;
    const durationInSeconds = Math.floor(actualDuration / 1000);

    if (durationInSeconds < 60) {
      setIsRunning(false);
      resetFields();
      return;
    }

    const target = parseFloat(targetMinutes);
    const targetReached = target ? durationInSeconds >= target * 60 : null;

    const session = {
      id: Date.now().toString(),
      name: name || 'Unnamed Session',
      startTime,
      endTime,
      duration: durationInSeconds,
      pausedDuration: Math.floor((totalPausedTime + finalPaused) / 1000),
      completed: true,
      targetMinutes: isNaN(target) ? null : target,
      targetReached,
    };

    const prev = await AsyncStorage.getItem(FOCUS_HISTORY_KEY);
    const history = prev ? JSON.parse(prev) : [];
    history.push(session);
    await AsyncStorage.setItem(FOCUS_HISTORY_KEY, JSON.stringify(history));

    setIsRunning(false);
    resetFields();
  };

  const resetFields = async () => {
    setStartTime(null);
    setName('');
    setTargetMinutes('');
    setPauseStart(null);
    setTotalPausedTime(0);
    setIsPaused(false);
    setTargetReachedLive(false);
    await Notifications.dismissAllNotificationsAsync();
  };

  const togglePause = () => {
    if (!isPaused) {
      setPauseStart(Date.now());
      setIsPaused(true);
    } else if (pauseStart) {
      const pausedDuration = Date.now() - pauseStart;
      setTotalPausedTime(prev => prev + pausedDuration);
      setPauseStart(null);
      setIsPaused(false);
      setNow(Date.now());
    }
  };

  const effectiveElapsed = startTime
    ? now - startTime - totalPausedTime - (isPaused && pauseStart ? Date.now() - pauseStart : 0)
    : 0;
  const elapsedSeconds = Math.max(0, Math.floor(effectiveElapsed / 1000));
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;

  return (
    <LinearGradient colors={['#10131f', '#1b1f2f']} style={styles.screen}>
      <BlurView intensity={60} tint="dark" style={styles.blur}>
        <MotiText
          from={{ opacity: 0, translateY: -30 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ default: { type: 'timing', duration: 700 }, }} 
          style={styles.heading}
        >
          FOCUS MODE
        </MotiText>

        
        <View style={{ height: 120, justifyContent: 'center', position: 'relative' }}>

          <AnimatePresence>
            {!isRunning ? (
              <>
                <MotiView
                  key="inputs"
                  from={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ default: { type: 'timing', duration: 400 }, }} 
                  style={{
                    position: 'absolute',
                    width: '100%',
                  }}
                >
                  <TextInput
                    placeholder="Session Name"
                    value={name}
                    onChangeText={setName}
                    placeholderTextColor="#888"
                    style={styles.input}
                  />
                  <TextInput
                    placeholder="Target Minutes"
                    value={targetMinutes}
                    onChangeText={(text) => {
                      if (/^\d*\.?\d*$/.test(text)) {
                        setTargetMinutes(text);
                        if (parseFloat(text) >= 1) setTargetWarning('');
                      }
                    }}
                    keyboardType="numeric"
                    placeholderTextColor="#888"
                    style={styles.input}
                  />
                </MotiView>
              </>
            ) : (
              <MotiView
                key="session-info"
                from={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ default: { type: 'timing', duration: 400 }, }} 
                style={[
                  styles.sessionInfoBox,
                  { position: 'absolute', width: '100%' },
                ]}
              >
                  <Text style={styles.sessionInfoText}>
                    {name ? name : 'Unnamed Session'}
                  </Text>

                {targetMinutes ? (
                  <Text style={styles.sessionInfoSubtext}>
                    🎯 Target: {targetMinutes} min
                  </Text>
                ) : null}
              </MotiView>
            )}
          </AnimatePresence>
        </View>

        {targetWarning ? <Text style={styles.warning}>{targetWarning}</Text> : null}

        <AnimatePresence>
          {targetReachedLive && (
            <MotiView
              from={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ default: { type: 'timing'}, }} 
              style={styles.banner}
            >
              <Text style={styles.bannerText}>Target Achieved</Text>
            </MotiView>
          )}
        </AnimatePresence>
        

        

        <MotiText
          from={{ opacity: 0, scale: 0.8, rotate: '-10deg' }}
          animate={{ opacity: 1, scale: 1, rotate: '0deg' }}
          transition={{ 
            default: { 
              delay: 300,
            type: 'spring',
            damping: 12,
            mass: 0.8,
            stiffness: 120,
          }, }} 
          exit={{ opacity: 0, scale: 0.8, rotate: '10deg' }}
          
          exitTransition={{ default: { type: 'timing', duration: 250 }, }} 
          style={styles.timer}
        >
          {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
        </MotiText>


        {targetMinutes && parseFloat(targetMinutes) > 0 && (
          <MotiView
            from={{ width: '0%' }}
            animate={{
              width: `${Math.min(100, (elapsedSeconds / (parseFloat(targetMinutes) * 60)) * 100)}%`,
            }}
            transition={{ default: { type: 'timing', duration: 400 }, }} 
            style={styles.progressContainer}
          >
            <View style={styles.progressFill} />
          </MotiView>
        )}
        



        {/* <View style={styles.controls}> */}
        <View style={styles.buttonArea}>
          <AnimatePresence exitBeforeEnter>
            {!isRunning ? (
              <MotiView
                key="start"
                from={{ scale: 0.5, opacity: 0 }}
                animate={{
                  scale: 1,
                  opacity: 1,
                  translateY: targetMinutes ? -30 : 0,
                }}
                exit={{
                  scale: 1.2,
                  opacity: 0,
                  translateY: targetMinutes ? -30 : 0,
                }}
                transition={{ 
                  default: { 
                    type: 'timing', 
                    duration: 500,
                    easing: Easing.out(Easing.exp),
                },}} 
                style={styles.buttonWrapper}
              >
                <TouchableOpacity style={styles.buttonPrimary} onPress={startSession}>
                  <Ionicons name="play" size={32} color="#fff" />
                </TouchableOpacity>
              </MotiView>

            ) : (
              
              <MotiView
                key="pauseStop"
                from={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ default: { type: 'timing', duration: 300 }, }} 
                  style={[styles.centerRow, { marginTop: 40 }]} // ← Add this margin
              >
                <MotiView
                  from={{
                    opacity: 0,
                    scale: 0.5,
                    translateY: 0,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    translateY: targetMinutes ? -30 : 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.5,
                    translateY: targetMinutes ? -30 : 0,
                  }}
                  transition={{ default: { type: 'timing', duration: 400 }, }} 
                  style={styles.innerRow}
                >
                  <MotiView
                    from={{ scale: 0.5, opacity: 0, translateX: 0 }}
                    animate={{ scale: 1, opacity: 1, translateX: -40 }}
                    exit={{ scale: 0.5, opacity: 0, translateX: -40 }}
                    transition={{ default: { type: 'timing', duration: 400 }, }} 
                    style={styles.buttonWrapper}
                  >
                    <TouchableOpacity style={styles.buttonAlt} onPress={togglePause}>
                      <Feather name={isPaused ? 'play' : 'pause'} size={28} color="#fff" />
                    </TouchableOpacity>
                  </MotiView>

                  <MotiView
                    from={{ scale: 0.5, opacity: 0, translateX: 0 }}
                    animate={{ scale: 1, opacity: 1, translateX: 40 }}
                    exit={{ scale: 0.5, opacity: 0, translateX: 40 }}
                    transition={{ default: { type: 'timing', duration: 400 }, }} 
                    style={styles.buttonWrapper}
                  >
                    <TouchableOpacity style={styles.buttonDanger} onPress={stopSession}>
                      <Feather name="x" size={28} color="#fff" />
                    </TouchableOpacity>
                  </MotiView>
                </MotiView>
              </MotiView>


            )}
          </AnimatePresence>
        </View>

      {showConfetti && (
        <ConfettiCannon
          count={100}
          origin={{ x: Dimensions.get('window').width / 2, y: 0 }}
          fadeOut={true}
          autoStart={true}
          explosionSpeed={400}
          fallSpeed={3000}
          onAnimationEnd={() => {
            setShowConfetti(false); 
          }}
        />
      )}
      </BlurView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  blur: {
    flex: 1,
    margin: 20,
    padding: 24,
    borderRadius: 24,
    justifyContent: 'center',
  },
  heading: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 20,
    color: '#fff',
    fontFamily: 'monospace',
  },
  input: {
    backgroundColor: '#222633',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    color: '#fff',
    fontSize: 16,
  },
  timer: {
    fontSize: 96,
    fontWeight: '900',
    color: '#00FFB7',
    textAlign: 'center',
    marginVertical: 24,
    letterSpacing: 1,
  },

  progressContainer: {
    height: 10,
    backgroundColor: '#2C3340',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 20,
    width: '100%',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#00FFB7',
    borderRadius: 10,
  },

  warning: {
    color: '#FF5252',
    textAlign: 'center',
    marginBottom: 8,
  },
  banner: {
    backgroundColor: '#00FFB7',
    padding: 10,
    borderRadius: 12,
    marginBottom: 20,
    alignSelf: 'center',
  },
  bannerText: {
    color: '#0B0F1D',
    fontWeight: 'bold',
    fontSize: 16,
  },
  controls: {
    marginTop: 24,
    gap: 14,
  },
  buttonPrimary: {
    backgroundColor: '#37943b',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonDanger: {
    backgroundColor: '#9c393e',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonAlt: {
    backgroundColor: '#27957d',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
    letterSpacing: 1,
  },
  mitosisWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    gap: 20,
  },
  mitosisRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 30,
  },

  buttonWrapper: {
    width: 70,
    height: 70,
    marginHorizontal: 'auto'
  },
  startButtonWrapper: {
    marginHorizontal:'auto',
    width: 70,
    height: 70,
  },
    buttonArea: {
    height: 120, // Adjust if needed, just enough to contain both layouts
    justifyContent: 'center',
    alignItems: 'center',
  },

  centerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 30,
  },
  innerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20, // was 30, now more compact
  },
  sessionInfoBox: {
  backgroundColor: '#1f2433',
  padding: 14,
  borderRadius: 14,
  marginBottom: 16,
  alignItems: 'center',
},

sessionInfoText: {
  color: '#fff',
  fontSize: 18,
  fontWeight: '600',
  textAlign: 'center',
},

sessionInfoSubtext: {
  color: '#aaa',
  fontSize: 14,
  marginTop: 4,
  textAlign: 'center',
},

});
