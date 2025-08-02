// utils/journal.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export const getMarkedDates = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const journalKeys = keys.filter((key) => key.startsWith('journal-'));
    const entries = await AsyncStorage.multiGet(journalKeys);

    const newMarks: any = {};
    entries.forEach(([key, value]) => {
      if (!value) return;
      const date = key.replace('journal-', '');
      const parsed = JSON.parse(value);

      const dots = [];
      if (parsed.mood) dots.push({ key: 'mood', color: 'blue' });
      if (parsed.log) dots.push({ key: 'log', color: 'orange' });
      if (parsed.habits && parsed.habits.length > 0)
        dots.push({ key: 'habit', color: 'green' });

      if (dots.length) {
        newMarks[date] = { marked: true, dots };
      }
    });

    return newMarks;
  } catch (err) {
    console.error('Error loading markers', err);
    return {};
  }
};

export const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = `${today.getMonth() + 1}`.padStart(2, '0');
  const day = `${today.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}
