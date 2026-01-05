// --- Interfaces for Type Safety ---
export interface VoiceNote {
  id: string;
  name: string;
  uri: string;
  date: string;
  time: string;
  duration: number;
}

export interface RecordingControlsProps {
  onRecordingSaved: (note: VoiceNote) => void;
}

export interface RecordingListItemProps {
  note: VoiceNote;
  onPlaybackChange: (id: string | null) => void;
  activePlayback: string | null;
  onDelete: (note: VoiceNote) => void;
  onRename: (id: string, newName: string) => void;
}

export interface RecordingListProps {
  voiceNotes: VoiceNote[];
  setVoiceNotes: React.Dispatch<React.SetStateAction<VoiceNote[]>>;
}
