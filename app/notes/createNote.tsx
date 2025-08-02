import BackButton from "@/components/backButton";
import { db } from '@/utils/firebase';
import { Stack } from "expo-router";
import { addDoc, collection, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import debounce from 'lodash.debounce';
import { useCallback, useEffect, useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from '@expo/vector-icons';

export default function CreateNote() {
  const noteId = useRef<string | null>(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const isFirstRender = useRef(true);

  const autoSave = useCallback(
    debounce(async (titleVal: string, descVal: string) => {
      const trimmedTitle = titleVal.trim();
      const trimmedDesc = descVal.trim();

      setIsSaving(true);
      setIsSaved(false);
      try {
        if (!trimmedTitle && !trimmedDesc) {
          if (noteId.current) {
            await deleteDoc(doc(db, 'notes', noteId.current));
            noteId.current = null;
          }
          return;
        }

        if (noteId.current === null) {
          const docRef = await addDoc(collection(db, 'notes'), {
            title: trimmedTitle,
            desc: trimmedDesc,
            createdAt: new Date(),
            favourite: false,
          });
          noteId.current = docRef.id;
        } else {
          await updateDoc(doc(db, 'notes', noteId.current), {
            title: trimmedTitle,
            desc: trimmedDesc,
          });
        }
        setIsSaved(true);
      } catch (err) {
        console.error('AutoSave Error:', err);
      } finally {
        setIsSaving(false);
        setTimeout(() => setIsSaved(false), 2000);
      }
    }, 800),
    []
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    autoSave(title, desc);
  }, [title, desc]);

  useEffect(() => {
    return () => {
      if (!title.trim() && !desc.trim() && noteId.current) {
        deleteDoc(doc(db, 'notes', noteId.current));
        noteId.current = null;
      }
    };
  }, [title, desc]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <BackButton to="/notes" />
        <View style={styles.saveStatus}>
          {isSaving && <Text style={styles.savingText}>Saving...</Text>}
          {isSaved && <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />}
        </View>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.contentWrapper}
      >
        <TextInput
          onChangeText={setTitle}
          style={styles.titleInput}
          placeholder="Title"
          placeholderTextColor="#7A7A7A"
          value={title}
          autoFocus
        />
        <TextInput
          onChangeText={setDesc}
          style={styles.descInput}
          multiline
          placeholder="Start writing..."
          placeholderTextColor="#7A7A7A"
          textAlignVertical="top"
          value={desc}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  saveStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  savingText: {
    fontSize: 16,
    color: '#B0B0B0',
  },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  titleInput: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
    marginBottom: 15,
  },
  descInput: {
    flex: 1,
    fontSize: 18,
    color: '#E0E0E0',
    lineHeight: 26,
  },
});
