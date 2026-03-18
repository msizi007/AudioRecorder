//IMPORTS
import { Controls } from "@/components/Controls";
import { List } from "@/components/List";
import { VoiceNote } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { FC, useEffect, useState } from "react";
import { Alert, Platform, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// --- CONSTANTS ---
const RECORDINGS_KEY: string = "voice_notes_list";

// --- Main Application Component ---
const App: FC = () => {
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadNotes = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem(RECORDINGS_KEY);
        if (jsonValue !== null) {
          const loadedNotes: VoiceNote[] = JSON.parse(jsonValue);
          setVoiceNotes(loadedNotes);
        }
      } catch (e) {
        console.error("Failed to load voice notes.", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadNotes();
  }, []);

  const handleRecordingSaved = async (newNote: VoiceNote) => {
    const updatedNotes = [newNote, ...voiceNotes];
    setVoiceNotes(updatedNotes);
    try {
      const jsonValue = JSON.stringify(updatedNotes);
      await AsyncStorage.setItem(RECORDINGS_KEY, jsonValue);
      Alert.alert("Success", "New voice note saved!");
    } catch (e) {
      console.error("Failed to save voice note list.", e);
      Alert.alert("Error", "Could not update the note list storage.");
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.header}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>🎙️ Voice Journal</Text>

      <Controls onRecordingSaved={handleRecordingSaved} />

      <View style={styles.separator} />

      <Text style={styles.subHeader}>
        Saved Voice Notes ({voiceNotes.length})
      </Text>
      <List voiceNotes={voiceNotes} setVoiceNotes={setVoiceNotes} />
    </SafeAreaView>
  );
};

export default App;

// --- Stylesheet ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    paddingTop: Platform.OS === "android" ? 25 : 0,
  },
  header: {
    marginTop: 80,
    fontSize: 30,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginVertical: 10,
  },
  subHeader: {
    fontSize: 20,
    fontWeight: "600",
    color: "#555",
    marginHorizontal: 15,
    marginTop: 10,
    marginBottom: 5,
  },
  separator: {
    height: 1,
    backgroundColor: "#E0E0E0",
    marginVertical: 15,
    marginHorizontal: 15,
  },
});
