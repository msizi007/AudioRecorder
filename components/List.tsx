import { RecordingListProps, VoiceNote } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { deleteAsync, documentDirectory } from "expo-file-system/legacy";
import React, { FC, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ListItem } from "./ListItem";

// --- CONSTANTS ---
const RECORDINGS_KEY: string = "voice_notes_list";
const RECORDINGS_DIR: string = documentDirectory + "voice_notes/";

export const List: FC<RecordingListProps> = ({ voiceNotes, setVoiceNotes }) => {
  const [activePlayback, setActivePlayback] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const filteredNotes = voiceNotes.filter((note) =>
    note.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (note: VoiceNote) => {
    Alert.alert(
      "Delete Note",
      `Are you sure you want to delete "${note.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: async () => {
            try {
              // 💥 FIXED: Using imported legacy functions directly
              await deleteAsync(note.uri, { idempotent: true });
              console.log(`Deleted file: ${note.uri}`);

              const updatedNotes = voiceNotes.filter((n) => n.id !== note.id);
              setVoiceNotes(updatedNotes);

              await AsyncStorage.setItem(
                RECORDINGS_KEY,
                JSON.stringify(updatedNotes)
              );
            } catch (e) {
              console.error("Failed to delete recording", e);
              Alert.alert("Error", "Could not delete the file.");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleRename = async (id: string, newName: string) => {
    const updatedNotes = voiceNotes.map((note) =>
      note.id === id ? { ...note, name: newName } : note
    );
    setVoiceNotes(updatedNotes);

    try {
      await AsyncStorage.setItem(RECORDINGS_KEY, JSON.stringify(updatedNotes));
      Alert.alert("Success", "Voice note renamed successfully!");
    } catch (e) {
      console.error("Failed to rename note", e);
      Alert.alert("Error", "Failed to save the new name.");
    }
  };

  return (
    <View style={listStyles.listContainer}>
      <TextInput
        style={listStyles.searchInput}
        placeholder="Search voice notes..."
        value={searchTerm}
        onChangeText={setSearchTerm}
      />
      {filteredNotes.length === 0 ? (
        <Text style={listStyles.emptyText}>
          {searchTerm
            ? "No voice notes match your search."
            : "No voice notes saved yet. Start recording!"}
        </Text>
      ) : (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item: VoiceNote) => item.id}
          renderItem={({ item }) => (
            <ListItem
              note={item}
              activePlayback={activePlayback}
              onPlaybackChange={setActivePlayback}
              onDelete={handleDelete}
              onRename={handleRename}
            />
          )}
        />
      )}
    </View>
  );
};

const commonShadow = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 3.84,
  elevation: 5,
};

const listStyles = StyleSheet.create({
  listContainer: {
    flex: 1,
    paddingHorizontal: 15,
    marginTop: 15,
    paddingTop: 10,
  },
  searchInput: {
    height: 45,
    borderColor: "#E0E0E0",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 10,
    backgroundColor: "white",
  },
  itemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    marginVertical: 5,
    backgroundColor: "white",
    borderRadius: 10,
    ...commonShadow,
  },
  infoContainer: {
    flex: 1,
    marginRight: 10,
  },
  nameText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  detailText: {
    fontSize: 12,
    color: "#777",
    marginTop: 3,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 5,
  },
  renameContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: 10,
  },
  renameInput: {
    flex: 1,
    height: 40,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 8,
    marginRight: 5,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "#999",
  },
});
