//IMPORTS
import { RecordingListItemProps } from "@/types";
import { getDurationFormatted } from "@/utils";
import { AntDesign, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { documentDirectory } from "expo-file-system/legacy";
import React, { FC, useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { AudioWave } from "./AudioWave";

// --- CONSTANTS ---
const RECORDINGS_KEY: string = "voice_notes_list";
const RECORDINGS_DIR: string = documentDirectory + "voice_notes/";

export const ListItem: FC<RecordingListItemProps> = ({
  note,
  onPlaybackChange,
  activePlayback,
  onDelete,
  onRename,
}) => {
  const soundObjectRef = useRef<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isRenaming, setIsRenaming] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>(note.name);

  useEffect(() => {
    return () => {
      if (soundObjectRef.current) {
        soundObjectRef.current.unloadAsync().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    const stopSound = async () => {
      if (soundObjectRef.current && isPlaying) {
        await soundObjectRef.current.stopAsync().catch(() => {});
        setIsPlaying(false);
        onPlaybackChange(null);
      }
    };

    if (activePlayback !== note.id && isPlaying) {
      stopSound();
    }
  }, [activePlayback, note.id, isPlaying, onPlaybackChange]);

  const playPause = async () => {
    try {
      if (isPlaying) {
        await soundObjectRef.current?.pauseAsync();
        setIsPlaying(false);
        onPlaybackChange(null);
      } else {
        onPlaybackChange(note.id);

        if (soundObjectRef.current) {
          await soundObjectRef.current.unloadAsync();
          soundObjectRef.current = null;
        }

        const { sound } = await Audio.Sound.createAsync(
          { uri: note.uri },
          { shouldPlay: true },
          (status) => {
            if ("didJustFinish" in status && status.didJustFinish) {
              setIsPlaying(false);
              onPlaybackChange(null);
              sound.unloadAsync().catch(() => {});
            }
          },
        );

        soundObjectRef.current = sound;
        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Playback Error", error);
      Alert.alert("Playback Error", "Could not play the audio file.");
      setIsPlaying(false);
      onPlaybackChange(null);
    }
  };

  const handleRename = () => {
    if (newName.trim() === "") {
      Alert.alert("Invalid Name", "Note name cannot be empty.");
      return;
    }
    onRename(note.id, newName.trim());
    setIsRenaming(false);
  };

  return (
    <View style={listStyles.itemContainer}>
      {isRenaming ? (
        <View style={listStyles.renameContainer}>
          <TextInput
            style={listStyles.renameInput}
            onChangeText={setNewName}
            value={newName}
            autoFocus
            onSubmitEditing={handleRename}
            placeholder="Enter new name"
          />
          <Button title="Save" onPress={handleRename} />
        </View>
      ) : (
        <TouchableOpacity onPress={playPause} style={listStyles.infoContainer}>
          <View>
            <Text style={listStyles.nameText}>{note.name}</Text>
            <Text style={listStyles.detailText}>
              {note.date} at {note.time} | Duration:{" "}
              {getDurationFormatted(note.duration)}
            </Text>
            <View style={{ marginTop: 5 }}>
              <AudioWave isPlaying={isPlaying} />
            </View>
          </View>
        </TouchableOpacity>
      )}

      <View style={listStyles.actionsContainer}>
        <TouchableOpacity onPress={playPause}>
          {isPlaying ? (
            <AntDesign
              style={listStyles.playButton}
              name="pause-circle"
              size={32}
              color="#FF9800"
            />
          ) : (
            <AntDesign
              style={listStyles.playButton}
              name="play-circle"
              size={32}
              color="#4CAF50"
            />
          )}
        </TouchableOpacity>

        {!isRenaming && (
          <TouchableOpacity onPress={() => setIsRenaming(true)}>
            <MaterialIcons
              style={listStyles.editButton}
              name="edit"
              size={24}
              color="#2196F3"
            />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => onDelete(note)}>
          <Ionicons
            style={listStyles.deleteButton}
            name="trash"
            size={24}
            color="#F44336"
          />
        </TouchableOpacity>
      </View>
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
  },
  deleteButton: {
    borderWidth: 2,
    padding: 5,
    borderRadius: 5,
    borderColor: "#F44336",
  },
  editButton: {
    borderWidth: 2,
    padding: 5,
    borderRadius: 5,
    borderColor: "#2196F3",
  },
  playButton: {
    padding: 5,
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
