## Audio Recorder
![AudioRecorder](https://socialify.git.ci/msizi007/AudioRecorder/image?language=1&name=1&owner=1&stargazers=1&theme=Light)

This is an audio recorder native application. Allows users to journal using audio recorder.

#### Get started

1. Install dependencies

```bash
npm install
```

2. Start the app using npm start

```bash
npm start
```

#### Project Structure

```bash
Audio Recorder
├── app/                  # Expo Router pages (Navigation & Screens)
│   ├── _layout.tsx       # Root layout and global providers
│   └── index.tsx         # Main entry screen
├── assets/               # Static files
│   ├── audio/            # Saved or sample audio recordings
│   └── images/           # App icons, splash screen, and UI assets
├── components/           # Reusable UI components
│   ├── Controls.tsx      # Play/Pause/Stop recording buttons
│   ├── List.tsx          # Container for the recording list
│   └── ListItem.tsx      # Individual recording row/item
├── utils/                # Helper functions and logic
│   └── timer.ts          # Logic for stopwatch and time formatting
├── types.ts              # Global TypeScript interfaces/types
├── utils.ts              # General purpose utility functions
├── app.json              # Expo configuration file
├── package.json          # Project dependencies and scripts
└── tsconfig.json         # TypeScript configuration
```
