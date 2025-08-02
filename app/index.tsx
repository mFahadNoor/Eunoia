import Waves from '@/components/Waves';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
const modules = [
  {
    label: 'Journal',
    route: '/journal/today',
    icon: 'book-outline',
    description: 'Reflect on your day.',
    colors: ['#4c669f', '#192f6a'],
  },
  {
    label: 'Budget',
    route: '/budget',
    icon: 'wallet-outline',
    description: 'Track your finances.',
    colors: ['#38ef7d', '#11998e'],
  },
  {
    label: 'Notes',
    route: '/notes/(tabs)',
    icon: 'document-text-outline',
    description: 'Capture your thoughts.',
    colors: ['#ff9a9e', '#fecfef'],
  },
  {
    label: 'Focus',
    route: '/focus',
    icon: 'hourglass-outline',
    description: 'Stay on task.',
    colors: ['#ffc371', '#ff5f6d'],
  },
];

const DashboardCard = ({ module, index }: { module: typeof modules[0], index: number }) => {
  const router = useRouter();
  return (

    <MotiView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ default:{delay: index * 150, type: 'timing', duration: 700 }}}
      style={styles.cardContainer}
    >
      <Pressable
        onPress={() => router.push(module.route as any)}
        style={({ pressed }) => [
          styles.card,
          { 
            transform: [{ scale: pressed ? 0.97 : 1 }],
            borderTopColor: module.colors[0],
          },
        ]}
      >
        <View>
          <Ionicons name={module.icon as any} size={36} color="rgba(255, 255, 255, 0.9)" />
          <Text style={styles.cardLabel}>{module.label}</Text>
          <Text style={styles.cardDescription}>{module.description}</Text>
        </View>
      </Pressable>
    </MotiView>
  );
};

export default function Dashboard() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <Waves/>
        <ScrollView contentContainerStyle={styles.scrollContentContainer}>
          <View style={styles.headerContainer}>
            <Text style={styles.headerTitle}>This is Eunoia</Text>
            <Text style={styles.headerSubtitle}>Your space for clarity and growth.</Text>
          </View>
          <View style={styles.cardsGrid}>
            {modules.map((mod, i) => (
              <DashboardCard key={mod.label} module={mod} index={i} />
            ))}
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  scrollContentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 80,
    paddingBottom: 80,
  },

  headerContainer: {
    
    marginBottom: 30,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#aaa',
    marginTop: 8,
  },
  cardsGrid: {
    marginVertical: 'auto',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
  },
  cardContainer: {
    width: '48%',
    marginBottom: 16,
  },
  card: {
    height: 180,
    borderRadius: 24,
    backgroundColor: 'rgba(30, 30, 30, 0.5)',
    justifyContent: 'flex-end',
    padding: 20,
    borderTopWidth: 4,
  },
  cardLabel: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  cardDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
});