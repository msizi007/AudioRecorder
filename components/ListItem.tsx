import { RecordingListItemProps } from "@/types";
import { getDurationFormatted } from "@/utils";
import { AntDesign, Ionicons, MaterialIcons } from "@expo/vector-icons";
// 1. Swap the import
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import React, { FC, useEffect, useState } from "react";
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

export const ListItem: FC<RecordingListItemProps> = ({
  note,
  onPlaybackChange,
  activePlayback,
  onDelete,
  onRename,
}) => {
  // 2. Initialize the player for this specific URI
  const player = useAudioPlayer(note.uri);
  const status = useAudioPlayerStatus(player);

  const [isRenaming, setIsRenaming] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>(note.name);

  // 3. Handle external "stop" requests (when another note starts playing)
  useEffect(() => {
    if (activePlayback !== note.id && status.playing) {
      player.pause();
    }
  }, [activePlayback, note.id, status.playing]);

  // 4. Update the parent state when playback starts/ends naturally
  useEffect(() => {
    if (status.playing) {
      onPlaybackChange(note.id);
    } else if (!status.playing && activePlayback === note.id) {
      // Only reset if it's THIS note that stopped
      // Note: expo-audio handles "didJustFinish" internally via !status.playing
      if (!status.playing) {
        onPlaybackChange(null);
      }
    }
  }, [status.playing, !status.playing]);

  const playPause = () => {
    try {
      if (status.playing) {
        player.pause();
      } else {
        // If it finished, seek back to start before playing
        if (!status.playing) {
          player.seekTo(0);
        }
        player.play();
      }
    } catch (error) {
      console.error("Playback Error", error);
      Alert.alert("Error", "Could not play audio.");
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
              {/* status.playing drives the animation now */}
              <AudioWave isPlaying={status.playing} />
            </View>
          </View>
        </TouchableOpacity>
      )}

      <View style={listStyles.actionsContainer}>
        <TouchableOpacity onPress={playPause}>
          <AntDesign
            style={listStyles.playButton}
            name={status.playing ? "pause-circle" : "play-circle"}
            size={32}
            color={status.playing ? "#FF9800" : "#4CAF50"}
          />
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

// ... styles stay exactly the same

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
