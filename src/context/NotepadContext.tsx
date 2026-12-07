import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as Haptics from 'expo-haptics';
import {
  AppSettings,
  ChecklistItem,
  Folder,
  Note,
  TodoItem,
  VoiceMemo,
} from '@/types/notepad';
import {
  DEFAULT_SETTINGS,
  loadNotepadData,
  saveFolders,
  saveNotes,
  saveSettings,
  saveTodos,
} from '@/storage/notepadStorage';
import { DarkColors, LightColors, ThemeColors } from '@/theme/colors';
import { createId } from '@/utils/id';

export type FolderFilter = 'all' | 'pinned' | 'uncategorized' | string;

interface NoteUpsertInput {
  id?: string;
  title: string;
  content: string;
  checklist: ChecklistItem[];
  voiceMemos?: VoiceMemo[];
  folderId: string | null;
  pinned?: boolean;
}

interface NotepadContextValue {
  isLoading: boolean;
  notes: Note[];
  todos: TodoItem[];
  folders: Folder[];
  settings: AppSettings;
  colors: ThemeColors;
  activeFolder: FolderFilter;
  setActiveFolder: (filter: FolderFilter) => void;
  upsertNote: (input: NoteUpsertInput) => Note;
  deleteNotes: (ids: string[]) => void;
  toggleNotePin: (ids: string[], pinned?: boolean) => void;
  moveNotesToFolder: (ids: string[], folderId: string | null) => void;
  toggleNoteChecklistItem: (noteId: string, itemId: string) => void;
  addTodo: (text: string, voiceMemo?: VoiceMemo | null) => void;
  toggleTodo: (id: string) => void;
  updateTodoText: (id: string, text: string) => void;
  deleteTodo: (id: string) => void;
  clearCompletedTodos: () => void;
  addFolder: (name: string) => Folder;
  deleteFolder: (id: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  triggerHaptic: (style?: 'light' | 'medium' | 'selection') => void;
}

const NotepadContext = createContext<NotepadContextValue | null>(null);

export function NotepadProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [notes, setNotes] = useState<Note[]>([]);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [activeFolder, setActiveFolder] = useState<FolderFilter>('all');

  useEffect(() => {
    let mounted = true;
    loadNotepadData().then((data) => {
      if (!mounted) return;
      setNotes(data.notes);
      setTodos(data.todos);
      setFolders(data.folders);
      setSettings(data.settings);
      setIsLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const triggerHaptic = useCallback(
    (style: 'light' | 'medium' | 'selection' = 'light') => {
      if (!settings.hapticsEnabled) return;
      if (style === 'selection') {
        Haptics.selectionAsync().catch(() => {});
      } else if (style === 'medium') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    },
    [settings.hapticsEnabled]
  );

  const upsertNote = useCallback((input: NoteUpsertInput): Note => {
    const now = Date.now();
    let resultNote: Note | null = null;

    setNotes((prev) => {
      const existing = input.id
        ? prev.find((n) => n.id === input.id)
        : undefined;

      const updated: Note = existing
        ? {
            ...existing,
            title: input.title,
            content: input.content,
            checklist: input.checklist,
            voiceMemos: input.voiceMemos ?? existing.voiceMemos ?? [],
            folderId: input.folderId,
            pinned: input.pinned ?? existing.pinned,
            updatedAt: now,
          }
        : {
            id: input.id ?? createId(),
            title: input.title,
            content: input.content,
            checklist: input.checklist,
            voiceMemos: input.voiceMemos ?? [],
            folderId: input.folderId,
            pinned: input.pinned ?? false,
            createdAt: now,
            updatedAt: now,
          };

      resultNote = updated;
      const next = existing
        ? prev.map((n) => (n.id === updated.id ? updated : n))
        : [updated, ...prev];
      saveNotes(next).catch(() => {});
      return next;
    });

    return (
      resultNote ?? {
        id: input.id ?? createId(),
        title: input.title,
        content: input.content,
        checklist: input.checklist,
        voiceMemos: input.voiceMemos ?? [],
        folderId: input.folderId,
        pinned: input.pinned ?? false,
        createdAt: now,
        updatedAt: now,
      }
    );
  }, []);

  const deleteNotes = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    setNotes((prev) => {
      const next = prev.filter((n) => !idSet.has(n.id));
      saveNotes(next).catch(() => {});
      return next;
    });
  }, []);

  const toggleNotePin = useCallback((ids: string[], pinned?: boolean) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    setNotes((prev) => {
      const next = prev.map((n) => {
        if (!idSet.has(n.id)) return n;
        return { ...n, pinned: pinned ?? !n.pinned, updatedAt: Date.now() };
      });
      saveNotes(next).catch(() => {});
      return next;
    });
  }, []);

  const moveNotesToFolder = useCallback(
    (ids: string[], folderId: string | null) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      setNotes((prev) => {
        const next = prev.map((n) =>
          idSet.has(n.id) ? { ...n, folderId, updatedAt: Date.now() } : n
        );
        saveNotes(next).catch(() => {});
        return next;
      });
    },
    []
  );

  const toggleNoteChecklistItem = useCallback(
    (noteId: string, itemId: string) => {
      triggerHaptic('selection');
      setNotes((prev) => {
        const next = prev.map((n) => {
          if (n.id !== noteId) return n;
          return {
            ...n,
            checklist: n.checklist.map((item) =>
              item.id === itemId ? { ...item, done: !item.done } : item
            ),
            updatedAt: Date.now(),
          };
        });
        saveNotes(next).catch(() => {});
        return next;
      });
    },
    [triggerHaptic]
  );

  const addTodo = useCallback(
    (text: string, voiceMemo?: VoiceMemo | null) => {
      const trimmed = text.trim();
      if (!trimmed && !voiceMemo) return;
      triggerHaptic('light');
      const now = Date.now();
      const item: TodoItem = {
        id: createId(),
        text: trimmed || 'Voice to-do',
        done: false,
        voiceMemo: voiceMemo ?? null,
        createdAt: now,
        updatedAt: now,
      };
      setTodos((prev) => {
        const next = [item, ...prev];
        saveTodos(next).catch(() => {});
        return next;
      });
    },
    [triggerHaptic]
  );

  const toggleTodo = useCallback(
    (id: string) => {
      triggerHaptic('selection');
      setTodos((prev) => {
        const next = prev.map((t) =>
          t.id === id ? { ...t, done: !t.done, updatedAt: Date.now() } : t
        );
        saveTodos(next).catch(() => {});
        return next;
      });
    },
    [triggerHaptic]
  );

  const updateTodoText = useCallback((id: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTodos((prev) => {
      const next = prev.map((t) =>
        t.id === id ? { ...t, text: trimmed, updatedAt: Date.now() } : t
      );
      saveTodos(next).catch(() => {});
      return next;
    });
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveTodos(next).catch(() => {});
      return next;
    });
  }, []);

  const clearCompletedTodos = useCallback(() => {
    setTodos((prev) => {
      const next = prev.filter((t) => !t.done);
      saveTodos(next).catch(() => {});
      return next;
    });
  }, []);

  const addFolder = useCallback((name: string): Folder => {
    const trimmed = name.trim();
    const folder: Folder = {
      id: createId(),
      name: trimmed || 'Untitled',
      createdAt: Date.now(),
    };
    setFolders((prev) => {
      const next = [...prev, folder];
      saveFolders(next).catch(() => {});
      return next;
    });
    return folder;
  }, []);

  const deleteFolder = useCallback(
    (id: string) => {
      setFolders((prev) => {
        const next = prev.filter((f) => f.id !== id);
        saveFolders(next).catch(() => {});
        return next;
      });
      setNotes((prev) => {
        const next = prev.map((n) =>
          n.folderId === id ? { ...n, folderId: null } : n
        );
        saveNotes(next).catch(() => {});
        return next;
      });
      if (activeFolder === id) {
        setActiveFolder('all');
      }
    },
    [activeFolder]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next).catch(() => {});
      return next;
    });
  }, []);

  const colors = useMemo(
    () => (settings.themeMode === 'light' ? LightColors : DarkColors),
    [settings.themeMode]
  );

  const value = useMemo<NotepadContextValue>(
    () => ({
      isLoading,
      notes,
      todos,
      folders,
      settings,
      colors,
      activeFolder,
      setActiveFolder,
      upsertNote,
      deleteNotes,
      toggleNotePin,
      moveNotesToFolder,
      toggleNoteChecklistItem,
      addTodo,
      toggleTodo,
      updateTodoText,
      deleteTodo,
      clearCompletedTodos,
      addFolder,
      deleteFolder,
      updateSettings,
      triggerHaptic,
    }),
    [
      isLoading,
      notes,
      todos,
      folders,
      settings,
      colors,
      activeFolder,
      upsertNote,
      deleteNotes,
      toggleNotePin,
      moveNotesToFolder,
      toggleNoteChecklistItem,
      addTodo,
      toggleTodo,
      updateTodoText,
      deleteTodo,
      clearCompletedTodos,
      addFolder,
      deleteFolder,
      updateSettings,
      triggerHaptic,
    ]
  );

  return (
    <NotepadContext.Provider value={value}>{children}</NotepadContext.Provider>
  );
}

export function useNotepad(): NotepadContextValue {
  const ctx = useContext(NotepadContext);
  if (!ctx) {
    throw new Error('useNotepad must be used within NotepadProvider');
  }
  return ctx;
}
