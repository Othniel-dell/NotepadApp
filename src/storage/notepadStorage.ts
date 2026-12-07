import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, Folder, Note, TodoItem } from '@/types/notepad';

const KEYS = {
  notes: '@notepad/notes_v1',
  todos: '@notepad/todos_v1',
  folders: '@notepad/folders_v1',
  settings: '@notepad/settings_v1',
  initialized: '@notepad/initialized_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'dark',
  layoutMode: 'grid',
  sortOrder: 'updated',
  hapticsEnabled: true,
};

function createStarterData(): {
  notes: Note[];
  todos: TodoItem[];
  folders: Folder[];
} {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  const folders: Folder[] = [
    { id: 'folder-personal', name: 'Personal', createdAt: now - 10 * day },
    { id: 'folder-work', name: 'Work', createdAt: now - 10 * day },
  ];

  const notes: Note[] = [
    {
      id: 'starter-1',
      title: 'Welcome to Notes',
      content:
        'Tap any note to edit, long-press to select multiple notes, or tap + below to create a new one.',
      checklist: [],
      folderId: 'folder-personal',
      pinned: false,
      createdAt: now - 30 * 1000,
      updatedAt: now - 30 * 1000,
    },
    {
      id: 'starter-2',
      title: 'Quick Checklist',
      content: '',
      checklist: [
        { id: 'chk-1', text: 'Tap checkboxes right from the grid', done: false },
        { id: 'chk-2', text: 'Switch between grid and list view', done: false },
        { id: 'chk-3', text: 'Organize notes into folders', done: true },
      ],
      folderId: 'folder-personal',
      pinned: false,
      createdAt: now - day,
      updatedAt: now - day,
    },
    {
      id: 'starter-3',
      title: 'Project Ideas',
      content:
        '1. Offline-first mobile notepad with fast search\n2. Clean AMOLED dark theme\n3. Instant auto-save',
      checklist: [],
      folderId: 'folder-work',
      pinned: false,
      createdAt: now - 2 * day,
      updatedAt: now - 2 * day,
    },
    {
      id: 'starter-4',
      title: 'Meeting Notes',
      content: 'Follow up on deployment timeline and review design feedback.',
      checklist: [],
      folderId: 'folder-work',
      pinned: false,
      createdAt: now - 4 * day,
      updatedAt: now - 4 * day,
    },
  ];

  const todos: TodoItem[] = [
    {
      id: 'todo-1',
      text: 'Try adding a new to-do with the + button',
      done: false,
      createdAt: now - 2 * hour,
      updatedAt: now - 2 * hour,
    },
    {
      id: 'todo-2',
      text: 'Explore folders by tapping "Notes ▾" at the top',
      done: false,
      createdAt: now - day,
      updatedAt: now - day,
    },
  ];

  return { notes, todos, folders };
}

export async function loadNotepadData(): Promise<{
  notes: Note[];
  todos: TodoItem[];
  folders: Folder[];
  settings: AppSettings;
}> {
  try {
    const [notesRaw, todosRaw, foldersRaw, settingsRaw, initialized] =
      await Promise.all([
        AsyncStorage.getItem(KEYS.notes),
        AsyncStorage.getItem(KEYS.todos),
        AsyncStorage.getItem(KEYS.folders),
        AsyncStorage.getItem(KEYS.settings),
        AsyncStorage.getItem(KEYS.initialized),
      ]);

    if (!initialized) {
      const starter = createStarterData();
      await Promise.all([
        AsyncStorage.setItem(KEYS.notes, JSON.stringify(starter.notes)),
        AsyncStorage.setItem(KEYS.todos, JSON.stringify(starter.todos)),
        AsyncStorage.setItem(KEYS.folders, JSON.stringify(starter.folders)),
        AsyncStorage.setItem(KEYS.settings, JSON.stringify(DEFAULT_SETTINGS)),
        AsyncStorage.setItem(KEYS.initialized, '1'),
      ]);
      return { ...starter, settings: DEFAULT_SETTINGS };
    }

    return {
      notes: notesRaw ? (JSON.parse(notesRaw) as Note[]) : [],
      todos: todosRaw ? (JSON.parse(todosRaw) as TodoItem[]) : [],
      folders: foldersRaw ? (JSON.parse(foldersRaw) as Folder[]) : [],
      settings: settingsRaw
        ? { ...DEFAULT_SETTINGS, ...(JSON.parse(settingsRaw) as Partial<AppSettings>) }
        : DEFAULT_SETTINGS,
    };
  } catch (error) {
    console.warn('Failed to load notepad data:', error);
    return {
      notes: [],
      todos: [],
      folders: [],
      settings: DEFAULT_SETTINGS,
    };
  }
}

export async function saveNotes(notes: Note[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.notes, JSON.stringify(notes));
}

export async function saveTodos(todos: TodoItem[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.todos, JSON.stringify(todos));
}

export async function saveFolders(folders: Folder[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.folders, JSON.stringify(folders));
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}
