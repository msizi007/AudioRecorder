//IMPORTS
import { RecordingControlsProps, VoiceNote } from "@/types";
import { formatTime } from "@/utils/timer";
import { Audio } from "expo-av";
import {
  documentDirectory,
  getInfoAsync,
  makeDirectoryAsync,
  moveAsync,
} from "expo-file-system/legacy";
import React, { FC, useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// --- CONSTANTS ---
const RECORDINGS_DIR: string = documentDirectory + "voice_notes/";

export const Controls: FC<RecordingControlsProps> = ({ onRecordingSaved }) => {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [permissionResponse, requestPermission] = Audio.usePermissions();
  const [seconds, setSeconds] = useState<number>(0);
  const [isCounting, setIsCounting] = useState<boolean>(false);

  useEffect(() => {
    let interval: any;

    if (isCounting) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }

    // Cleanup: This stops the timer when isCounting becomes false
    // or when the component unmounts.
    return () => clearInterval(interval);
  }, [isCounting]); // Only re-run if isCounting changes

  function resetState() {
    setRecording(null);
    setIsRecording(false);
    setSeconds(0);
  }

  const startRecording = async () => {
    setIsCounting(true);
    try {
      if (permissionResponse?.status !== "granted") {
        console.log("Requesting permission..");
        await requestPermission();
      }
      if (permissionResponse?.status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Microphone access is needed to record audio.",
        );
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        android: {
          outputFormat: Audio.RECORDING_OPTIONS_ANDROID_OUTPUT_FORMAT_MPEG_4,
          audioEncoder: Audio.RECORDING_OPTIONS_ANDROID_AUDIO_ENCODER_AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
      setRecording(recording);
      setIsRecording(true);
      console.log("Recording started");
    } catch (err) {
      console.error("Failed to start recording", err);
    }
  };

  const stopRecording = async () => {
    setIsCounting(false);
    if (!recording) return;

    setIsRecording(false);
    await recording.stopAndUnloadAsync();

    await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

    const temporaryUri = recording.getURI();
    setRecording(null);

    if (!temporaryUri) {
      console.error("Recording URI is null");
      return;
    }

    try {
      // 💥 FIXED: Using imported legacy functions directly
      const dirInfo = await getInfoAsync(RECORDINGS_DIR);
      if (!dirInfo.exists) {
        await makeDirectoryAsync(RECORDINGS_DIR, { intermediates: true });
      }

      // Create a unique file name
      const timestamp = Date.now();
      const fileName = `voice_note_${timestamp}.m4a`;
      const permanentUri = RECORDINGS_DIR + fileName;

      // 💥 FIXED: Using imported legacy functions directly
      await moveAsync({
        from: temporaryUri,
        to: permanentUri,
      });

      // Get duration
      const status = await recording.getStatusAsync();
      const durationMillis = status.durationMillis ?? 0;

      const newNote: VoiceNote = {
        id: timestamp.toString(),
        name: `Voice Note ${timestamp}`,
        uri: permanentUri,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        duration: durationMillis,
      };

      onRecordingSaved(newNote);
      resetState();
    } catch (err) {
      console.error("Failed to stop and save recording", err);
      // This alert will now catch file system errors properly
      Alert.alert(
        "Save Error",
        "Failed to save the recording. Check logs for details.",
      );
    }
  };

  return (
    <View style={controlsStyles.container}>
      <TouchableOpacity
        style={[
          controlsStyles.button,
          isRecording ? controlsStyles.buttonStop : controlsStyles.buttonStart,
        ]}
        onPress={isRecording ? stopRecording : startRecording}
      >
        <Text style={controlsStyles.buttonText}>
          {isRecording ? "Stop Recording" : "Start Recording"}
        </Text>
      </TouchableOpacity>
      {isRecording && (
        <>
          <Text style={controlsStyles.timer}>{formatTime(seconds)}</Text>
          <Text style={controlsStyles.recordingIndicator}>Recording...</Text>
        </>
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
