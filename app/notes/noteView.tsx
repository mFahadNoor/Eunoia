import BackButton from '@/components/backButton';
import { db } from '@/utils/firebase';
import { Stack, useLocalSearchParams } from 'expo-router';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import debounce from 'lodash.debounce';
import { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const CyberpunkBackground = require('@/assets/animations/cyberpunk-background.json');

export default function NoteView() {
  const { id, title, desc } = useLocalSearchParams();

  const [editableTitle, setEditableTitle] = useState(title as string);
  const [editableContent, setEditableContent] = useState(desc as string);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const latestTitle = useRef(editableTitle);
  const latestContent = useRef(editableContent);
  const isFirstRender = useRef(true);

  const saveChanges = debounce(async (titleVal: string, contentVal: string) => {
    const trimmedTitle = titleVal.trim();
    const trimmedContent = contentVal.trim();
    latestTitle.current = trimmedTitle;
    latestContent.current = trimmedContent;

    setIsSaving(true);
    setIsSaved(false);
    try {
      const noteRef = doc(db, 'notes', id as string);
      await updateDoc(noteRef, {
        title: trimmedTitle,
        desc: trimmedContent,
      });
      setIsSaved(true);
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setIsSaving(false);
      setTimeout(() => setIsSaved(false), 2000);
    }
  }, 800);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveChanges(editableTitle, editableContent);
  }, [editableTitle, editableContent]);

  useEffect(() => {
    return () => {
      if (
        latestTitle.current.trim() === '' &&
        latestContent.current.trim() === ''
      ) {
        const noteRef = doc(db, 'notes', id as string);
        deleteDoc(noteRef);
      }
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      <LottieView
        source={CyberpunkBackground}
        autoPlay
        loop
        style={styles.backgroundAnimation}
      />
      <View style={styles.header}>
        <BackButton to="/notes" />
        <View style={styles.saveStatus}>
          {isSaving && <Text style={styles.savingText}>Syncing...</Text>}
          {isSaved && (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="checkmark-circle" size={24} color="#00FFFF" />
              <Text style={styles.savedText}>Synced</Text>
            </View>
          )}
        </View>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.contentWrapper}
      >
        <LinearGradient
          colors={['rgba(0, 255, 255, 0.1)', 'rgba(255, 0, 255, 0.1)']}
          style={styles.inputContainer}
        >
          <TextInput
            style={styles.titleInput}
            value={editableTitle}
            onChangeText={(text) => {
              setEditableTitle(text);
              latestTitle.current = text;
            }}
            placeholder="> title"
            placeholderTextColor="rgba(255, 255, 255, 0.4)"
          />
          <TextInput
            style={styles.descInput}
            value={editableContent}
            onChangeText={(text) => {
              setEditableContent(text);
              latestContent.current = text;
            }}
            multiline
            textAlignVertical="top"
            placeholder="> start writing..."
            placeholderTextColor="rgba(255, 255, 255, 0.4)"
          />
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundAnimation: {
    position: 'absolute',
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    opacity: 0.3,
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
    fontFamily: 'SpaceMono-Regular',
    fontSize: 16,
    color: '#FF00FF',
    textShadowColor: 'rgba(255, 0, 255, 0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  savedText: {
    fontFamily: 'SpaceMono-Regular',
    fontSize: 16,
    color: '#00FFFF',
    marginLeft: 5,
    textShadowColor: 'rgba(0, 255, 255, 0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  inputContainer: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.5)',
    padding: 20,
  },
  titleInput: {
    fontFamily: 'SpaceMono-Regular',
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 255, 0.3)',
    marginBottom: 15,
  },
  descInput: {
    flex: 1,
    fontFamily: 'SpaceMono-Regular',
    fontSize: 18,
    color: '#E0E0E0',
    lineHeight: 26,
  },
});
