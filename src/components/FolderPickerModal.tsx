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
import { Colors } from '@/theme/colors';
import { FolderFilter } from '@/context/NotepadContext';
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
          selected && styles.rowSelected,
          pressed && styles.rowPressed,
        ]}
      >
        <View style={styles.rowLeft}>
          <Ionicons
            name={icon}
            size={18}
            color={selected ? Colors.accent : Colors.textSecondary}
          />
          <Text
            style={[styles.rowLabel, selected && styles.rowLabelSelected]}
            numberOfLines={1}
          >
            {label}
          </Text>
        </View>
        <View style={styles.rowRight}>
          <Text style={styles.count}>{count}</Text>
          {deletableFolderId && (
            <Pressable
              onPress={() => onDeleteFolder(deletableFolderId)}
              hitSlop={8}
              style={styles.deleteFolderBtn}
            >
              <Ionicons
                name="trash-outline"
                size={16}
                color={Colors.textMuted}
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
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Folders</Text>
            <Pressable onPress={() => setIsCreating((v) => !v)} hitSlop={8}>
              <Ionicons
                name={isCreating ? 'close' : 'folder-open-outline'}
                size={20}
                color={Colors.accent}
              />
            </Pressable>
          </View>

          {isCreating && (
            <View style={styles.createRow}>
              <TextInput
                value={newFolderName}
                onChangeText={setNewFolderName}
                placeholder="New folder name..."
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleCreate}
              />
              <Pressable onPress={handleCreate} style={styles.addBtn}>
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

            {folders.length > 0 && <View style={styles.divider} />}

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
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-start',
    paddingTop: 100,
    paddingHorizontal: 18,
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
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
    color: Colors.textPrimary,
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
    backgroundColor: Colors.surfaceElevated,
    color: Colors.textPrimary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  addBtn: {
    backgroundColor: Colors.accent,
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
  rowSelected: {
    backgroundColor: Colors.accentSoft,
  },
  rowPressed: {
    backgroundColor: Colors.surfaceElevated,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rowLabel: {
    color: Colors.textPrimary,
    fontSize: 15,
    flex: 1,
  },
  rowLabelSelected: {
    color: Colors.accent,
    fontWeight: '600',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  count: {
    color: Colors.textMuted,
    fontSize: 13,
  },
  deleteFolderBtn: {
    padding: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 6,
  },
});
