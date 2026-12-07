# NotepadApp

A fast, offline-first mobile notepad and to-do app built with **Expo (SDK 58)**, **React Native**, **Expo Router**, and **TypeScript**.

## Features

- **Notes Grid & List View**: Staggered 2-column masonry layout with a one-tap toggle to single-column list view.
- **Dark & White Themes**: Pure black AMOLED dark mode and clean white light mode, switchable from the header or Settings.
- **Interactive Checklists**: Create notes with plain text, checklists, or both — toggle checklist items directly from the home grid or inside the editor.
- **Folders & Pinning**: Filter by All Notes, Pinned, Uncategorized, or custom folders; create and delete folders anytime.
- **Multi-Select Actions**: Long-press any note card to select multiple notes to pin/unpin or delete.
- **Instant Search**: Filter notes across titles, body content, and checklist items, or search tasks on the To-do tab.
- **Dedicated To-do Tab**: Manage standalone tasks with haptic checkboxes, a collapsible Completed section, and quick-add modal.
- **Auto-Save & Offline Storage**: All notes, checklists, to-dos, folders, and preferences are persisted locally using `@react-native-async-storage/async-storage`.

## Project Structure

```text
src/
  app/
    _layout.tsx          # Root Stack, SplashScreen handling, and theme StatusBar
    (tabs)/
      _layout.tsx        # Bottom tab navigator (Notes & To-do)
      index.tsx          # Notes masonry/list screen, search, folders, multi-select
      todos.tsx          # To-do screen with active & completed tasks
    note/
      [id].tsx           # Auto-saving note & checklist editor
  components/            # NoteCard, MasonryGrid, TodoRow, FAB, FolderPickerModal, SettingsModal
  context/               # NotepadContext (state, CRUD, theme, haptics)
  storage/               # AsyncStorage persistence & starter data
  theme/                 # DarkColors & LightColors definitions
  types/                 # TypeScript interfaces
  utils/                 # Date formatting & ID generation
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the development server

```bash
npx expo start
```

- Press **`w`** to open the Metro web interface (`npx expo start --web`).
- Press **`a`** for Android, **`i`** for iOS, or scan the QR code with **Expo Go**.

> **Windows PowerShell note:** If `npx` is blocked by execution policy, run `npx.cmd expo start` instead.

## Verification & Checks

```bash
npx tsc --noEmit   # TypeScript typecheck
npx expo lint      # ESLint check
npx expo-doctor    # Project & dependency diagnostics
```

## Building with EAS

```bash
npx eas-cli@latest build --platform android --profile preview
```
