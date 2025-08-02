import BackButton from '@/components/backButton';
import { db } from '@/utils/firebase';
import { Stack, useRouter } from 'expo-router';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { useEffect, useState, useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MasonryFlashList } from '@shopify/flash-list';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const NOTES_ACCENT = '#ff9a9e';

type Note = {
  id: string;
  title: string;
  desc: string;
  createdAt: any;
  favourite: boolean;
};

const NoteCard = ({
  item,
  onLongPress,
  onPress,
  isSelected,
}: {
  item: Note;
  onLongPress: () => void;
  onPress: () => void;
  isSelected: boolean;
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    scale.value = withTiming(0.98, {
      duration: 150,
      easing: Easing.out(Easing.quad),
    });
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, {
      duration: 150,
      easing: Easing.out(Easing.quad),
    });
  };

  const cardHeight = useMemo(() => {
    const baseHeight = 120;
    const textLength = item.title.length + item.desc.length;
    return baseHeight + Math.floor(textLength / 50) * 20;
  }, [item.title, item.desc]);

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onLongPress={onLongPress}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={{ height: cardHeight, margin: 8 }}
      >
        <View
          style={[
            styles.card,
            isSelected && styles.selectedCard,
          ]}
        >
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.title || 'Untitled'}
          </Text>
          <Text numberOfLines={5} style={styles.cardDesc}>
            {item.desc}
          </Text>
          {item.favourite && (
            <View style={styles.starContainer}>
              <Ionicons name="star" size={16} color={NOTES_ACCENT} />
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
};

export default function FavouritesScreen() {
  const [allNotes, setAllNotes] = useState<Note[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const router = useRouter();

  useEffect(() => {
    const q = query(collection(db, 'notes'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notes = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          desc: data.desc,
          createdAt: data.createdAt,
          favourite: data.favourite,
        } as Note;
      });
      setAllNotes(notes);
    });

    return () => unsubscribe();
  }, []);

  const favourites = allNotes.filter((n) => n.favourite);

  const toggleSelection = (id: string) => {
    setSelectedNotes((prev) =>
      prev.includes(id) ? prev.filter((noteId) => noteId !== id) : [...prev, id]
    );
  };

  const handleAction = async (action: 'unfavourite' | 'delete' | 'cancel') => {
    if (action === 'cancel') {
      setSelectedNotes([]);
      setSelectionMode(false);
      return;
    }

    for (const id of selectedNotes) {
      if (action === 'unfavourite') {
        await updateDoc(doc(db, 'notes', id), {
          favourite: false,
        });
      } else if (action === 'delete') {
        await deleteDoc(doc(db, 'notes', id));
      }
    }
    setSelectedNotes([]);
    setSelectionMode(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      <BackButton to="/" />

      <View style={styles.headerContainer}>
        <Text style={styles.header}>Favourites</Text>
      </View>

      {favourites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="star-outline" size={60} color={NOTES_ACCENT} />
          <Text style={styles.emptyText}>No Favourites Yet</Text>
          <Text style={styles.emptySubText}>
            Long-press a note to add it to your favourites.
          </Text>
        </View>
      ) : (
        <MasonryFlashList
          data={favourites}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={({ item }) => (
            <NoteCard
              item={item}
              isSelected={selectedNotes.includes(item.id)}
              onLongPress={() => {
                setSelectionMode(true);
                setSelectedNotes([item.id]);
              }}
              onPress={() => {
                if (selectionMode) {
                  toggleSelection(item.id);
                } else {
                  router.push({
                    pathname: '/notes/noteView',
                    params: {
                      id: item.id,
                      title: item.title,
                      desc: item.desc,
                    },
                  });
                }
              }}
            />
          )}
          estimatedItemSize={180}
          contentContainerStyle={styles.listContainer}
        />
      )}

      {selectionMode && (
        <View style={styles.selectionActions}>
          <Pressable style={styles.actionButton} onPress={() => handleAction('unfavourite')}>
            <Ionicons name="star-outline" size={24} color={NOTES_ACCENT} />
            <Text style={styles.actionText}>Unfavourite</Text>
          </Pressable>
          <Pressable style={styles.actionButton} onPress={() => handleAction('delete')}>
            <Ionicons name="trash-outline" size={24} color={NOTES_ACCENT} />
            <Text style={styles.actionText}>Delete</Text>
          </Pressable>
          <Pressable style={styles.actionButton} onPress={() => handleAction('cancel')}>
            <Ionicons name="close-circle-outline" size={24} color="#FFF" />
            <Text style={styles.actionText}>Cancel</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  listContainer: {
    paddingHorizontal: 8,
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#A0A0A0',
    marginTop: 20,
  },
  emptySubText: {
    fontSize: 16,
    color: '#707070',
    textAlign: 'center',
    marginTop: 10,
  },
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectedCard: {
    borderColor: NOTES_ACCENT,
    borderWidth: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 14,
    color: '#B0B0B0',
    lineHeight: 20,
  },
  starContainer: {
    position: 'absolute',
    top: 15,
    right: 15,
  },
  selectionActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    backgroundColor: '#1E1E1E',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionButton: {
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});