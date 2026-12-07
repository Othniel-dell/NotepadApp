import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FolderFilter, useNotepad } from '@/context/NotepadContext';
import { Folder, Note } from '@/types/notepad';

interface FolderPickerModalProps {
  visible: boolean;
  onClose: () => void;
  activeFolder: FolderFilter;
  onSelectFolder: (filter: FolderFilter) => void;
  folders: Folder[];
  notes: Note[];
  onCreateFolder: (name: string) => void;
  onDeleteFolder: (id: string) => void;
}

export function FolderPickerModal({
  visible,
  onClose,
  activeFolder,
  onSelectFolder,
  folders,
  notes,
  onCreateFolder,
  onDeleteFolder,
}: FolderPickerModalProps) {
  const { colors } = useNotepad();
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const pinnedCount = notes.filter((n) => n.pinned).length;
  const uncategorizedCount = notes.filter((n) => !n.folderId).length;

  const handleCreate = () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    onCreateFolder(trimmed);
    setNewFolderName('');
    setIsCreating(false);
  };

  const renderRow = (
    key: FolderFilter,
    label: string,
    count: number,
    icon: keyof typeof Ionicons.glyphMap,
    deletableFolderId?: string
  ) => {
    const selected = activeFolder === key;
    return (
      <Pressable
        key={key}
        onPress={() => {
          onSelectFolder(key);
          onClose();
        }}
        style={({ pressed }) => [
          styles.row,
          selected && { backgroundColor: colors.accentSoft },
          pressed && !selected && { backgroundColor: colors.surfaceElevated },
        ]}
      >
        <View style={styles.rowLeft}>
          <Ionicons
            name={icon}
            size={18}
            color={selected ? colors.accent : colors.textSecondary}
          />
          <Text
            style={[
              styles.rowLabel,
              { color: selected ? colors.accent : colors.textPrimary },
              selected && styles.rowLabelSelected,
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
        </View>
        <View style={styles.rowRight}>
          <Text style={[styles.count, { color: colors.textMuted }]}>
            {count}
          </Text>
          {deletableFolderId && (
            <Pressable
              onPress={() => onDeleteFolder(deletableFolderId)}
              hitSlop={8}
              style={styles.deleteFolderBtn}
            >
              <Ionicons
                name="trash-outline"
                size={16}
                color={colors.textMuted}
              />
            </Pressable>
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.modalBackdrop }]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={() => {}}
        >
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              Folders
            </Text>
            <Pressable onPress={() => setIsCreating((v) => !v)} hitSlop={8}>
              <Ionicons
                name={isCreating ? 'close' : 'folder-open-outline'}
                size={20}
                color={colors.accent}
              />
            </Pressable>
          </View>

          {isCreating && (
            <View style={styles.createRow}>
              <TextInput
                value={newFolderName}
                onChangeText={setNewFolderName}
                placeholder="New folder name..."
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceElevated,
                    color: colors.textPrimary,
                  },
                ]}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleCreate}
              />
              <Pressable
                onPress={handleCreate}
                style={[styles.addBtn, { backgroundColor: colors.accent }]}
              >
                <Text style={styles.addBtnText}>Add</Text>
              </Pressable>
            </View>
          )}

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {renderRow('all', 'All Notes', notes.length, 'document-text-outline')}
            {pinnedCount > 0 &&
              renderRow('pinned', 'Pinned', pinnedCount, 'pin-outline')}
            {renderRow(
              'uncategorized',
              'Uncategorized',
              uncategorizedCount,
              'albums-outline'
            )}

            {folders.length > 0 && (
              <View
                style={[styles.divider, { backgroundColor: colors.border }]}
              />
            )}

            {folders.map((folder) => {
              const count = notes.filter((n) => n.folderId === folder.id).length;
              return renderRow(
                folder.id,
                folder.name,
                count,
                'folder-outline',
                folder.id
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 100,
    paddingHorizontal: 18,
  },
  sheet: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    maxHeight: '65%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  createRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  addBtn: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  list: {
    flexGrow: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rowLabel: {
    fontSize: 15,
    flex: 1,
  },
  rowLabelSelected: {
    fontWeight: '600',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  count: {
    fontSize: 13,
  },
  deleteFolderBtn: {
    padding: 2,
  },
  divider: {
    height: 1,
    marginVertical: 6,
  },
});
