import { RecordingControlsProps, VoiceNote } from "@/types";
import { formatTime } from "@/utils/timer";
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import {
  documentDirectory,
  getInfoAsync,
  makeDirectoryAsync,
  moveAsync,
} from "expo-file-system/legacy";
import React, { FC, useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const RECORDINGS_DIR: string = documentDirectory + "voice_notes/";

export const Controls: FC<RecordingControlsProps> = ({ onRecordingSaved }) => {
  // New expo-audio hooks
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  const [seconds, setSeconds] = useState<number>(0);

  // Permission & Mode Setup
  useEffect(() => {
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        Alert.alert("Permission Required", "Microphone access is needed.");
      }
      setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: true,
      });
    })();
  }, []);

  // Timer logic tied to recorderState
  useEffect(() => {
    let interval: NodeJS.Timeout | number;
    if (recorderState.isRecording) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setSeconds(0);
    }
    return () => clearInterval(interval);
  }, [recorderState.isRecording]);

  const startRecording = async () => {
    try {
      // Only prepare if it hasn't been prepared yet
      if (!recorderState.isRecording) {
        await audioRecorder.prepareToRecordAsync();
      }
      audioRecorder.record();
    } catch (err) {
      console.error("Failed to start", err);
    }
  };

  const stopRecording = async () => {
    try {
      await audioRecorder.stop();
      const temporaryUri = audioRecorder.uri;

      if (!temporaryUri) return;

      // Ensure directory exists
      const dirInfo = await getInfoAsync(RECORDINGS_DIR);
      if (!dirInfo.exists) {
        await makeDirectoryAsync(RECORDINGS_DIR, { intermediates: true });
      }

      const timestamp = Date.now();
      const fileName = `voice_note_${timestamp}.m4a`;
      const permanentUri = RECORDINGS_DIR + fileName;

      await moveAsync({ from: temporaryUri, to: permanentUri });

      const newNote: VoiceNote = {
        id: timestamp.toString(),
        name: `Voice Note ${timestamp}`,
        uri: permanentUri,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        duration: recorderState.durationMillis, // recorderState provides this!
      };

      onRecordingSaved(newNote);
    } catch (err) {
      Alert.alert("Save Error", "Failed to save recording.");
    }
  };

  return (
    <View style={controlsStyles.container}>
      <TouchableOpacity
        style={[
          controlsStyles.button,
          recorderState.isRecording
            ? controlsStyles.buttonStop
            : controlsStyles.buttonStart,
        ]}
        onPress={recorderState.isRecording ? stopRecording : startRecording}
      >
        <Text style={controlsStyles.buttonText}>
          {recorderState.isRecording ? "Stop Recording" : "Start Recording"}
        </Text>
      </TouchableOpacity>

      {recorderState.isRecording && (
        <>
          <Text style={controlsStyles.timer}>{formatTime(seconds)}</Text>
          <Text style={controlsStyles.recordingIndicator}>Recording...</Text>
        </>
      )}
    </View>
  );
};

// ... keep your controlsStyles the same ...

const commonShadow = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 3.84,
  elevation: 5,
};

const controlsStyles = StyleSheet.create({
  container: {
    padding: 15,
    alignItems: "center",
  },
  timer: {
    marginTop: 10,
    fontSize: 24,
    fontWeight: "bold",
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    ...commonShadow,
  },
  buttonStart: {
    backgroundColor: "#4CAF50",
  },
  buttonStop: {
    backgroundColor: "#F44336",
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  recordingIndicator: {
    marginTop: 10,
    fontSize: 16,
    color: "#F44336",
    fontWeight: "600",
  },
});
