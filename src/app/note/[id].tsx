import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/theme/colors';
import { useNotepad } from '@/context/NotepadContext';
import { ChecklistItem } from '@/types/notepad';
import { formatEditorDate } from '@/utils/date';
import { createId } from '@/utils/id';

export default function NoteEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    notes,
    folders,
    activeFolder,
    upsertNote,
    deleteNotes,
    triggerHaptic,
  } = useNotepad();

  const isNewParam = id === 'new' || !id;
  const existingNote = useMemo(
    () => (isNewParam ? undefined : notes.find((n) => n.id === id)),
    [id, isNewParam, notes]
  );

  const noteIdRef = useRef<string>(existingNote?.id ?? createId());
  const hasSavedRef = useRef<boolean>(Boolean(existingNote));

  const initialFolderId = useMemo(() => {
    if (existingNote) return existingNote.folderId;
    if (
      activeFolder !== 'all' &&
      activeFolder !== 'pinned' &&
      activeFolder !== 'uncategorized'
    ) {
      return activeFolder;
    }
    return null;
  }, [existingNote, activeFolder]);

  const [title, setTitle] = useState(existingNote?.title ?? '');
  const [content, setContent] = useState(existingNote?.content ?? '');
  const [checklist, setChecklist] = useState<ChecklistItem[]>(
    existingNote?.checklist ?? []
  );
  const [folderId, setFolderId] = useState<string | null>(initialFolderId);
  const [pinned, setPinned] = useState<boolean>(existingNote?.pinned ?? false);
  const [updatedAt, setUpdatedAt] = useState<number>(
    () => existingNote?.updatedAt ?? Date.now()
  );
  const [folderModalOpen, setFolderModalOpen] = useState(false);

  const isEmpty =
    title.trim().length === 0 &&
    content.trim().length === 0 &&
    checklist.length === 0;

  useEffect(() => {
    if (isEmpty && !hasSavedRef.current) return;

    const timer = setTimeout(() => {
      const saved = upsertNote({
        id: noteIdRef.current,
        title,
        content,
        checklist,
        folderId,
        pinned,
      });
      hasSavedRef.current = true;
      setUpdatedAt(saved.updatedAt);
    }, 220);

    return () => clearTimeout(timer);
  }, [title, content, checklist, folderId, pinned, isEmpty, upsertNote]);

  const handleBack = () => {
    if (!isEmpty || hasSavedRef.current) {
      upsertNote({
        id: noteIdRef.current,
        title,
        content,
        checklist,
        folderId,
        pinned,
      });
    }
    router.back();
  };

  const handleDelete = () => {
    if (!hasSavedRef.current && isEmpty) {
      router.back();
      return;
    }
    Alert.alert('Delete note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteNotes([noteIdRef.current]);
          router.back();
        },
      },
    ]);
  };

  const handleShare = async () => {
    const lines: string[] = [];
    if (title.trim()) lines.push(title.trim());
    if (checklist.length > 0) {
      lines.push(
        ...checklist.map((c) => `${c.done ? '[x]' : '[ ]'} ${c.text}`)
      );
    }
    if (content.trim()) lines.push(content.trim());

    const message = lines.join('\n\n');
    if (!message) return;
    await Share.share({ message });
  };

  const addChecklistItem = () => {
    triggerHaptic('light');
    setChecklist((prev) => [...prev, { id: createId(), text: '', done: false }]);
  };

  const toggleChecklistItem = (itemId: string) => {
    triggerHaptic('selection');
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, done: !item.done } : item
      )
    );
  };

  const updateChecklistText = (itemId: string, text: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, text } : item))
    );
  };

  const removeChecklistItem = (itemId: string) => {
    setChecklist((prev) => prev.filter((item) => item.id !== itemId));
  };

  const charCount =
    title.length +
    content.length +
    checklist.reduce((sum, item) => sum + item.text.length, 0);

  const folderLabel = useMemo(() => {
    if (!folderId) return 'Uncategorized';
    return folders.find((f) => f.id === folderId)?.name ?? 'Uncategorized';
  }, [folderId, folders]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={handleBack}
          hitSlop={10}
          style={styles.iconBtn}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={23} color={Colors.textPrimary} />
        </Pressable>

        <View style={styles.topActions}>
          <Pressable
            onPress={() => {
              triggerHaptic('selection');
              setPinned((p) => !p);
            }}
            hitSlop={10}
            style={styles.iconBtn}
            accessibilityLabel={pinned ? 'Unpin note' : 'Pin note'}
          >
            <Ionicons
              name={pinned ? 'pin' : 'pin-outline'}
              size={21}
              color={pinned ? Colors.accent : Colors.textPrimary}
            />
          </Pressable>

          <Pressable
            onPress={handleShare}
            hitSlop={10}
            style={styles.iconBtn}
            accessibilityLabel="Share note"
          >
            <Ionicons
              name="share-outline"
              size={21}
              color={Colors.textPrimary}
            />
          </Pressable>

          <Pressable
            onPress={handleDelete}
            hitSlop={10}
            style={styles.iconBtn}
            accessibilityLabel="Delete note"
          >
            <Ionicons name="trash-outline" size={21} color={Colors.danger} />
          </Pressable>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.editorContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>
              {formatEditorDate(updatedAt)}  |  {charCount} characters
            </Text>
            <Pressable
              onPress={() => setFolderModalOpen(true)}
              style={styles.folderPill}
            >
              <Ionicons
                name="folder-outline"
                size={13}
                color={Colors.textSecondary}
              />
              <Text style={styles.folderPillText}>{folderLabel}</Text>
            </Pressable>
          </View>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={Colors.textMuted}
            style={styles.titleInput}
            multiline
            autoFocus={isNewParam}
          />

          {checklist.length > 0 && (
            <View style={styles.checklistSection}>
              {checklist.map((item) => (
                <View key={item.id} style={styles.checkRow}>
                  <Pressable
                    onPress={() => toggleChecklistItem(item.id)}
                    hitSlop={6}
                    style={[
                      styles.checkbox,
                      item.done && styles.checkboxDone,
                    ]}
                  >
                    {item.done && (
                      <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                    )}
                  </Pressable>
                  <TextInput
                    value={item.text}
                    onChangeText={(text) => updateChecklistText(item.id, text)}
                    placeholder="List item"
                    placeholderTextColor={Colors.textMuted}
                    style={[
                      styles.checkInput,
                      item.done && styles.checkInputDone,
                    ]}
                    returnKeyType="next"
                    onSubmitEditing={addChecklistItem}
                  />
                  <Pressable
                    onPress={() => removeChecklistItem(item.id)}
                    hitSlop={8}
                    style={styles.removeCheckBtn}
                  >
                    <Ionicons name="close" size={16} color={Colors.textMuted} />
                  </Pressable>
                </View>
              ))}

              <Pressable
                onPress={addChecklistItem}
                style={styles.addCheckRow}
              >
                <Ionicons name="add" size={18} color={Colors.accent} />
                <Text style={styles.addCheckText}>Add item</Text>
              </Pressable>
            </View>
          )}

          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Start typing..."
            placeholderTextColor={Colors.textMuted}
            style={styles.bodyInput}
            multiline
            textAlignVertical="top"
          />
        </ScrollView>

        <View style={styles.bottomToolbar}>
          <Pressable onPress={addChecklistItem} style={styles.toolbarBtn}>
            <Ionicons
              name="checkbox-outline"
              size={20}
              color={Colors.textSecondary}
            />
            <Text style={styles.toolbarText}>Add checklist item</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={folderModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFolderModalOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setFolderModalOpen(false)}
        >
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <Text style={styles.modalTitle}>Move to folder</Text>
            <Pressable
              onPress={() => {
                setFolderId(null);
                setFolderModalOpen(false);
              }}
              style={[
                styles.folderOption,
                folderId === null && styles.folderOptionSelected,
              ]}
            >
              <Text style={styles.folderOptionText}>Uncategorized</Text>
              {folderId === null && (
                <Ionicons name="checkmark" size={18} color={Colors.accent} />
              )}
            </Pressable>
            {folders.map((folder) => {
              const selected = folderId === folder.id;
              return (
                <Pressable
                  key={folder.id}
                  onPress={() => {
                    setFolderId(folder.id);
                    setFolderModalOpen(false);
                  }}
                  style={[
                    styles.folderOption,
                    selected && styles.folderOptionSelected,
                  ]}
                >
                  <Text style={styles.folderOptionText}>{folder.name}</Text>
                  {selected && (
                    <Ionicons
                      name="checkmark"
                      size={18}
                      color={Colors.accent}
                    />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  iconBtn: {
    padding: 6,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  editorContent: {
    paddingHorizontal: 18,
    paddingBottom: 40,
    flexGrow: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 8,
  },
  metaText: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  folderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  folderPillText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  titleInput: {
    color: Colors.textPrimary,
    fontSize: 23,
    fontWeight: '700',
    lineHeight: 30,
    marginBottom: 14,
    padding: 0,
  },
  checklistSection: {
    marginBottom: 14,
    gap: 8,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: Colors.checkboxBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  checkInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
    paddingVertical: 2,
  },
  checkInputDone: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  removeCheckBtn: {
    padding: 4,
  },
  addCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  addCheckText: {
    color: Colors.accent,
    fontSize: 14,
    fontWeight: '500',
  },
  bodyInput: {
    flex: 1,
    minHeight: 260,
    color: Colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
    padding: 0,
  },
  bottomToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.borderSubtle,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.background,
  },
  toolbarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  toolbarText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  folderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  folderOptionSelected: {
    backgroundColor: Colors.accentSoft,
  },
  folderOptionText: {
    color: Colors.textPrimary,
    fontSize: 15,
  },
});
