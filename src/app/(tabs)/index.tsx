import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotepad } from '@/context/NotepadContext';
import { Note } from '@/types/notepad';
import { MasonryGrid } from '@/components/MasonryGrid';
import { FAB } from '@/components/FAB';
import { FolderPickerModal } from '@/components/FolderPickerModal';
import { SettingsModal } from '@/components/SettingsModal';

export default function NotesScreen() {
  const router = useRouter();
  const {
    isLoading,
    notes,
    todos,
    folders,
    settings,
    colors,
    activeFolder,
    setActiveFolder,
    deleteNotes,
    toggleNotePin,
    toggleNoteChecklistItem,
    addFolder,
    deleteFolder,
    clearCompletedTodos,
    updateSettings,
    triggerHaptic,
  } = useNotepad();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [folderModalVisible, setFolderModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);

  const selectionMode = selectedIds.size > 0;

  const activeFolderLabel = useMemo(() => {
    if (activeFolder === 'all') return 'Notes';
    if (activeFolder === 'pinned') return 'Pinned';
    if (activeFolder === 'uncategorized') return 'Uncategorized';
    const found = folders.find((f) => f.id === activeFolder);
    return found ? found.name : 'Notes';
  }, [activeFolder, folders]);

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = notes.filter((note) => {
      if (activeFolder === 'pinned' && !note.pinned) return false;
      if (activeFolder === 'uncategorized' && note.folderId !== null) {
        return false;
      }
      if (
        activeFolder !== 'all' &&
        activeFolder !== 'pinned' &&
        activeFolder !== 'uncategorized' &&
        note.folderId !== activeFolder
      ) {
        return false;
      }

      if (!query) return true;
      const inTitle = note.title.toLowerCase().includes(query);
      const inContent = note.content.toLowerCase().includes(query);
      const inChecklist = note.checklist.some((item) =>
        item.text.toLowerCase().includes(query)
      );
      return inTitle || inContent || inChecklist;
    });

    return [...filtered].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (settings.sortOrder === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (settings.sortOrder === 'created') {
        return b.createdAt - a.createdAt;
      }
      return b.updatedAt - a.updatedAt;
    });
  }, [notes, activeFolder, searchQuery, settings.sortOrder]);

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handlePressNote = (note: Note) => {
    if (selectionMode) {
      triggerHaptic('selection');
      toggleSelection(note.id);
    } else {
      router.push(`/note/${note.id}`);
    }
  };

  const handleLongPressNote = (note: Note) => {
    triggerHaptic('medium');
    toggleSelection(note.id);
  };

  const handleDeleteSelected = () => {
    const count = selectedIds.size;
    Alert.alert(
      'Delete notes',
      `Delete ${count} selected note${count === 1 ? '' : 's'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteNotes(Array.from(selectedIds));
            setSelectedIds(new Set());
          },
        },
      ]
    );
  };

  const handlePinSelected = () => {
    const ids = Array.from(selectedIds);
    const allPinned = ids.every(
      (id) => notes.find((n) => n.id === id)?.pinned
    );
    toggleNotePin(ids, !allPinned);
    setSelectedIds(new Set());
  };

  const toggleLayoutMode = () => {
    triggerHaptic('selection');
    updateSettings({
      layoutMode: settings.layoutMode === 'grid' ? 'list' : 'grid',
    });
  };

  const toggleThemeMode = () => {
    triggerHaptic('selection');
    updateSettings({
      themeMode: settings.themeMode === 'dark' ? 'light' : 'dark',
    });
  };

  const completedTodoCount = todos.filter((t) => t.done).length;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      {selectionMode ? (
        <View style={styles.selectionBar}>
          <Pressable
            onPress={() => setSelectedIds(new Set())}
            hitSlop={8}
            style={styles.iconBtn}
          >
            <Ionicons name="close" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text
            style={[styles.selectionTitle, { color: colors.textPrimary }]}
          >
            {selectedIds.size} selected
          </Text>
          <View style={styles.selectionActions}>
            <Pressable
              onPress={() =>
                setSelectedIds(new Set(filteredNotes.map((n) => n.id)))
              }
              hitSlop={8}
              style={styles.iconBtn}
            >
              <Ionicons
                name="checkmark-done-outline"
                size={22}
                color={colors.textPrimary}
              />
            </Pressable>
            <Pressable
              onPress={handlePinSelected}
              hitSlop={8}
              style={styles.iconBtn}
            >
              <Ionicons
                name="pin-outline"
                size={21}
                color={colors.textPrimary}
              />
            </Pressable>
            <Pressable
              onPress={handleDeleteSelected}
              hitSlop={8}
              style={styles.iconBtn}
            >
              <Ionicons name="trash-outline" size={21} color={colors.danger} />
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          <View style={styles.topUtilityRow}>
            <Pressable
              onPress={toggleThemeMode}
              hitSlop={10}
              style={styles.iconBtn}
              accessibilityLabel="Toggle dark or white theme"
            >
              <Ionicons
                name={
                  settings.themeMode === 'dark'
                    ? 'sunny-outline'
                    : 'moon-outline'
                }
                size={21}
                color={colors.textPrimary}
              />
            </Pressable>
            <Pressable
              onPress={toggleLayoutMode}
              hitSlop={10}
              style={styles.iconBtn}
              accessibilityLabel="Toggle grid or list view"
            >
              <Ionicons
                name={
                  settings.layoutMode === 'grid'
                    ? 'grid-outline'
                    : 'list-outline'
                }
                size={22}
                color={colors.textPrimary}
              />
            </Pressable>
            <Pressable
              onPress={() => setSettingsModalVisible(true)}
              hitSlop={10}
              style={styles.iconBtn}
              accessibilityLabel="Open settings"
            >
              <Ionicons
                name="settings-outline"
                size={22}
                color={colors.textPrimary}
              />
            </Pressable>
          </View>

          <View style={styles.titleRow}>
            <Pressable
              onPress={() => setFolderModalVisible(true)}
              style={({ pressed }) => [
                styles.folderTrigger,
                pressed && { opacity: 0.75 },
              ]}
            >
              <Text
                style={[styles.headerTitle, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                {activeFolderLabel}
              </Text>
              <Ionicons
                name="caret-down"
                size={13}
                color={colors.textSecondary}
                style={styles.caret}
              />
            </Pressable>
          </View>
        </>
      )}

      <View
        style={[
          styles.searchContainer,
          { backgroundColor: colors.surface },
        ]}
      >
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search"
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.textPrimary }]}
          returnKeyType="search"
          clearButtonMode="never"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
            <Ionicons
              name="close-circle"
              size={18}
              color={colors.textMuted}
            />
          </Pressable>
        )}
      </View>

      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="small" color={colors.accent} />
        </View>
      ) : filteredNotes.length === 0 ? (
        <View style={styles.centerState}>
          <Ionicons
            name="document-text-outline"
            size={44}
            color={colors.textMuted}
          />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            {searchQuery ? 'No matching notes' : 'No notes yet'}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            {searchQuery
              ? 'Try a different keyword'
              : 'Tap + to write your first note'}
          </Text>
        </View>
      ) : (
        <MasonryGrid
          notes={filteredNotes}
          layoutMode={settings.layoutMode}
          selectedIds={selectedIds}
          selectionMode={selectionMode}
          onPressNote={handlePressNote}
          onLongPressNote={handleLongPressNote}
          onToggleChecklistItem={toggleNoteChecklistItem}
        />
      )}

      {!selectionMode && (
        <FAB
          onPress={() => {
            triggerHaptic('light');
            router.push('/note/new');
          }}
          accessibilityLabel="Create new note"
        />
      )}

      <FolderPickerModal
        visible={folderModalVisible}
        onClose={() => setFolderModalVisible(false)}
        activeFolder={activeFolder}
        onSelectFolder={setActiveFolder}
        folders={folders}
        notes={notes}
        onCreateFolder={addFolder}
        onDeleteFolder={deleteFolder}
      />

      <SettingsModal
        visible={settingsModalVisible}
        onClose={() => setSettingsModalVisible(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        completedTodoCount={completedTodoCount}
        onClearCompletedTodos={clearCompletedTodos}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topUtilityRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 6,
    gap: 14,
  },
  iconBtn: {
    padding: 4,
  },
  titleRow: {
    paddingHorizontal: 18,
    paddingTop: 2,
    paddingBottom: 12,
  },
  folderTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  caret: {
    marginTop: 4,
  },
  selectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  selectionTitle: {
    flex: 1,
    marginLeft: 12,
    fontSize: 18,
    fontWeight: '600',
  },
  selectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 60,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
});
