import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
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
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNotepad } from '@/context/NotepadContext';
import { ChecklistItem, VoiceMemo } from '@/types/notepad';
import { formatEditorDate } from '@/utils/date';
import { createId } from '@/utils/id';
import { confirmDelete } from '@/utils/confirm';
import { VoiceClipPlayer } from '@/components/VoiceClipPlayer';
import { VoiceRecorderModal } from '@/components/VoiceRecorderModal';

export default function NoteEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    notes,
    folders,
    activeFolder,
    colors,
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
  const isDeletingRef = useRef<boolean>(false);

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
  const [voiceMemos, setVoiceMemos] = useState<VoiceMemo[]>(
    existingNote?.voiceMemos ?? []
  );
  const [folderId, setFolderId] = useState<string | null>(initialFolderId);
  const [pinned, setPinned] = useState<boolean>(existingNote?.pinned ?? false);
  const [updatedAt, setUpdatedAt] = useState<number>(
    () => existingNote?.updatedAt ?? Date.now()
  );
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [recorderOpen, setRecorderOpen] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const isEmpty =
    title.trim().length === 0 &&
    content.trim().length === 0 &&
    checklist.length === 0 &&
    voiceMemos.length === 0;

  useEffect(() => {
    if (isDeletingRef.current) return;
    if (isEmpty && !hasSavedRef.current) return;

    const timer = setTimeout(() => {
      if (isDeletingRef.current) return;
      const saved = upsertNote({
        id: noteIdRef.current,
        title,
        content,
        checklist,
        voiceMemos,
        folderId,
        pinned,
      });
      hasSavedRef.current = true;
      setUpdatedAt(saved.updatedAt);
    }, 220);

    return () => clearTimeout(timer);
  }, [
    title,
    content,
    checklist,
    voiceMemos,
    folderId,
    pinned,
    isEmpty,
    upsertNote,
  ]);

  const goBackSafely = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleBack = () => {
    if (!isDeletingRef.current && (!isEmpty || hasSavedRef.current)) {
      upsertNote({
        id: noteIdRef.current,
        title,
        content,
        checklist,
        voiceMemos,
        folderId,
        pinned,
      });
    }
    goBackSafely();
  };

  const handleDelete = () => {
    if (!hasSavedRef.current && isEmpty) {
      isDeletingRef.current = true;
      goBackSafely();
      return;
    }
    confirmDelete(
      'Delete note',
      'Are you sure you want to delete this note?',
      () => {
        isDeletingRef.current = true;
        deleteNotes([noteIdRef.current]);
        goBackSafely();
      }
    );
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
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <View style={styles.topBar}>
        <Pressable
          onPress={handleBack}
          hitSlop={10}
          style={styles.iconBtn}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={23} color={colors.textPrimary} />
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
              color={pinned ? colors.accent : colors.textPrimary}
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
              color={colors.textPrimary}
            />
          </Pressable>

          <Pressable
            onPress={handleDelete}
            hitSlop={10}
            style={styles.iconBtn}
            accessibilityLabel="Delete note"
          >
            <Ionicons name="trash-outline" size={21} color={colors.danger} />
          </Pressable>
        </View>
      </View>

      <View style={[styles.flex, { paddingBottom: keyboardHeight }]}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.editorContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { color: colors.textMuted }]}>
              {formatEditorDate(updatedAt)}  |  {charCount} characters
            </Text>
            <Pressable
              onPress={() => setFolderModalOpen(true)}
              style={[styles.folderPill, { backgroundColor: colors.surface }]}
            >
              <Ionicons
                name="folder-outline"
                size={13}
                color={colors.textSecondary}
              />
              <Text
                style={[styles.folderPillText, { color: colors.textSecondary }]}
              >
                {folderLabel}
              </Text>
            </Pressable>
          </View>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.textMuted}
            style={[styles.titleInput, { color: colors.textPrimary }]}
            multiline
            autoFocus={isNewParam}
          />

          {checklist.length > 0 && (
            <View style={styles.checklistSection}>
              {checklist.map((item) => (
                <View
                  key={item.id}
                  style={[styles.checkRow, { backgroundColor: colors.surface }]}
                >
                  <Pressable
                    onPress={() => toggleChecklistItem(item.id)}
                    hitSlop={6}
                    style={[
                      styles.checkbox,
                      { borderColor: colors.checkboxBorder },
                      item.done && {
                        backgroundColor: colors.accent,
                        borderColor: colors.accent,
                      },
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
                    placeholderTextColor={colors.textMuted}
                    style={[
                      styles.checkInput,
                      { color: colors.textPrimary },
                      item.done && [
                        styles.checkInputDone,
                        { color: colors.textMuted },
                      ],
                    ]}
                    returnKeyType="next"
                    onSubmitEditing={addChecklistItem}
                  />
                  <Pressable
                    onPress={() => removeChecklistItem(item.id)}
                    hitSlop={8}
                    style={styles.removeCheckBtn}
                  >
                    <Ionicons
                      name="close"
                      size={16}
                      color={colors.textMuted}
                    />
                  </Pressable>
                </View>
              ))}

              <Pressable
                onPress={addChecklistItem}
                style={styles.addCheckRow}
              >
                <Ionicons name="add" size={18} color={colors.accent} />
                <Text style={[styles.addCheckText, { color: colors.accent }]}>
                  Add item
                </Text>
              </Pressable>
            </View>
          )}

          {voiceMemos.length > 0 && (
            <View style={styles.voiceSection}>
              {voiceMemos.map((memo) => (
                <VoiceClipPlayer
                  key={memo.id}
                  memo={memo}
                  onDelete={() =>
                    setVoiceMemos((prev) =>
                      prev.filter((m) => m.id !== memo.id)
                    )
                  }
                />
              ))}
            </View>
          )}

          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Start typing..."
            placeholderTextColor={colors.textMuted}
            style={[styles.bodyInput, { color: colors.textPrimary }]}
            multiline
            scrollEnabled={false}
            textAlignVertical="top"
            onContentSizeChange={() => {
              if (keyboardHeight > 0) {
                scrollRef.current?.scrollToEnd({ animated: false });
              }
            }}
          />
        </ScrollView>

        <View
          style={[
            styles.bottomToolbar,
            {
              borderTopColor: colors.borderSubtle,
              backgroundColor: colors.background,
              paddingBottom:
                keyboardHeight > 0 ? 10 : Math.max(insets.bottom, 10),
            },
          ]}
        >
          <Pressable onPress={addChecklistItem} style={styles.toolbarBtn}>
            <Ionicons
              name="checkbox-outline"
              size={20}
              color={colors.textSecondary}
            />
            <Text style={[styles.toolbarText, { color: colors.textSecondary }]}>
              Checklist
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              Keyboard.dismiss();
              setRecorderOpen(true);
            }}
            style={styles.toolbarBtn}
          >
            <Ionicons
              name="mic-outline"
              size={20}
              color={colors.accent}
            />
            <Text style={[styles.toolbarText, { color: colors.accent }]}>
              Voice note
            </Text>
          </Pressable>
        </View>
      </View>

      <VoiceRecorderModal
        visible={recorderOpen}
        onClose={() => setRecorderOpen(false)}
        onSave={(memo) => setVoiceMemos((prev) => [...prev, memo])}
      />

      <Modal
        visible={folderModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFolderModalOpen(false)}
      >
        <Pressable
          style={[
            styles.modalBackdrop,
            { backgroundColor: colors.modalBackdrop },
          ]}
          onPress={() => setFolderModalOpen(false)}
        >
          <Pressable
            style={[
              styles.modalSheet,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={() => {}}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Move to folder
            </Text>
            <Pressable
              onPress={() => {
                setFolderId(null);
                setFolderModalOpen(false);
              }}
              style={[
                styles.folderOption,
                folderId === null && { backgroundColor: colors.accentSoft },
              ]}
            >
              <Text
                style={[styles.folderOptionText, { color: colors.textPrimary }]}
              >
                Uncategorized
              </Text>
              {folderId === null && (
                <Ionicons name="checkmark" size={18} color={colors.accent} />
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
                    selected && { backgroundColor: colors.accentSoft },
                  ]}
                >
                  <Text
                    style={[
                      styles.folderOptionText,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {folder.name}
                  </Text>
                  {selected && (
                    <Ionicons
                      name="checkmark"
                      size={18}
                      color={colors.accent}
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
    fontSize: 12,
  },
  folderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  folderPillText: {
    fontSize: 12,
  },
  titleInput: {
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
  voiceSection: {
    marginBottom: 14,
    gap: 8,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 2,
  },
  checkInputDone: {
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
    fontSize: 14,
    fontWeight: '500',
  },
  bodyInput: {
    flex: 1,
    minHeight: 260,
    fontSize: 16,
    lineHeight: 24,
    padding: 0,
  },
  bottomToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  toolbarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  toolbarText: {
    fontSize: 14,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalSheet: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  modalTitle: {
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
  folderOptionText: {
    fontSize: 15,
  },
});
