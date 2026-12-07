import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotepad } from '@/context/NotepadContext';
import { TodoRow } from '@/components/TodoRow';
import { FAB } from '@/components/FAB';
import { SettingsModal } from '@/components/SettingsModal';
import { VoiceClipPlayer } from '@/components/VoiceClipPlayer';
import { VoiceRecorderModal } from '@/components/VoiceRecorderModal';
import { VoiceMemo } from '@/types/notepad';

export default function TodosScreen() {
  const {
    todos,
    settings,
    colors,
    addTodo,
    toggleTodo,
    deleteTodo,
    clearCompletedTodos,
    updateSettings,
    triggerHaptic,
  } = useNotepad();

  const [searchQuery, setSearchQuery] = useState('');
  const [showCompleted, setShowCompleted] = useState(true);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newTodoText, setNewTodoText] = useState('');
  const [pendingVoiceMemo, setPendingVoiceMemo] = useState<VoiceMemo | null>(
    null
  );
  const [recorderVisible, setRecorderVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  const { activeTodos, completedTodos } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? todos.filter((t) => t.text.toLowerCase().includes(q))
      : todos;
    return {
      activeTodos: filtered.filter((t) => !t.done),
      completedTodos: filtered.filter((t) => t.done),
    };
  }, [todos, searchQuery]);

  const handleAdd = () => {
    const trimmed = newTodoText.trim();
    if (!trimmed && !pendingVoiceMemo) return;
    addTodo(trimmed, pendingVoiceMemo);
    setNewTodoText('');
    setPendingVoiceMemo(null);
    setAddModalVisible(false);
  };

  const toggleThemeMode = () => {
    triggerHaptic('selection');
    updateSettings({
      themeMode: settings.themeMode === 'dark' ? 'light' : 'dark',
    });
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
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
          onPress={() => setSettingsVisible(true)}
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
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          To-do
        </Text>
      </View>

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

      {activeTodos.length === 0 && completedTodos.length === 0 ? (
        <View style={styles.centerState}>
          <Ionicons
            name="checkmark-circle-outline"
            size={44}
            color={colors.textMuted}
          />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            {searchQuery ? 'No matching tasks' : 'No to-dos yet'}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            {searchQuery
              ? 'Try a different keyword'
              : 'Tap + to add a task'}
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {activeTodos.map((todo) => (
            <TodoRow
              key={todo.id}
              todo={todo}
              onToggle={() => toggleTodo(todo.id)}
              onDelete={() => deleteTodo(todo.id)}
            />
          ))}

          {completedTodos.length > 0 && (
            <View style={styles.completedSection}>
              <Pressable
                onPress={() => setShowCompleted((v) => !v)}
                style={styles.completedHeader}
              >
                <View style={styles.completedLeft}>
                  <Ionicons
                    name={showCompleted ? 'chevron-down' : 'chevron-forward'}
                    size={16}
                    color={colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.completedTitle,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Completed ({completedTodos.length})
                  </Text>
                </View>
                <Pressable onPress={clearCompletedTodos} hitSlop={8}>
                  <Text style={[styles.clearText, { color: colors.accent }]}>
                    Clear
                  </Text>
                </Pressable>
              </Pressable>

              {showCompleted &&
                completedTodos.map((todo) => (
                  <TodoRow
                    key={todo.id}
                    todo={todo}
                    onToggle={() => toggleTodo(todo.id)}
                    onDelete={() => deleteTodo(todo.id)}
                  />
                ))}
            </View>
          )}
        </ScrollView>
      )}

      <FAB
        onPress={() => {
          triggerHaptic('light');
          setAddModalVisible(true);
        }}
        accessibilityLabel="Add new to-do"
      />

      <Modal
        visible={addModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Pressable
            style={[
              styles.modalBackdropInner,
              { backgroundColor: colors.modalBackdrop },
            ]}
            onPress={() => setAddModalVisible(false)}
          >
            <Pressable
              style={[
                styles.addSheet,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              onPress={() => {}}
            >
              <Text
                style={[styles.addSheetTitle, { color: colors.textPrimary }]}
              >
                New to-do
              </Text>
              <TextInput
                value={newTodoText}
                onChangeText={setNewTodoText}
                placeholder="What needs to be done?"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.addInput,
                  {
                    backgroundColor: colors.surfaceElevated,
                    color: colors.textPrimary,
                  },
                ]}
                autoFocus
                multiline
                returnKeyType="done"
                blurOnSubmit
                onSubmitEditing={handleAdd}
              />

              {pendingVoiceMemo && (
                <View style={styles.pendingVoice}>
                  <VoiceClipPlayer
                    memo={pendingVoiceMemo}
                    compact
                    onDelete={() => setPendingVoiceMemo(null)}
                  />
                </View>
              )}

              <View style={styles.addActions}>
                <Pressable
                  onPress={() => setRecorderVisible(true)}
                  style={[
                    styles.voiceAttachBtn,
                    { backgroundColor: colors.accentSoft },
                  ]}
                >
                  <Ionicons name="mic-outline" size={18} color={colors.accent} />
                  <Text
                    style={[styles.voiceAttachText, { color: colors.accent }]}
                  >
                    {pendingVoiceMemo ? 'Re-record' : 'Record voice'}
                  </Text>
                </Pressable>

                <View style={styles.addActionsRight}>
                  <Pressable
                    onPress={() => {
                      setNewTodoText('');
                      setPendingVoiceMemo(null);
                      setAddModalVisible(false);
                    }}
                    style={styles.cancelBtn}
                  >
                    <Text
                      style={[
                        styles.cancelBtnText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Cancel
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleAdd}
                    style={[
                      styles.saveBtn,
                      { backgroundColor: colors.accent },
                      !newTodoText.trim() &&
                        !pendingVoiceMemo &&
                        styles.saveBtnDisabled,
                    ]}
                    disabled={!newTodoText.trim() && !pendingVoiceMemo}
                  >
                    <Text style={styles.saveBtnText}>Save</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      <VoiceRecorderModal
        visible={recorderVisible}
        onClose={() => setRecorderVisible(false)}
        onSave={(memo) => setPendingVoiceMemo(memo)}
      />

      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        completedTodoCount={todos.filter((t) => t.done).length}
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
  headerTitle: {
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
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
  listContent: {
    paddingHorizontal: 14,
    paddingTop: 2,
    paddingBottom: 96,
  },
  completedSection: {
    marginTop: 12,
  },
  completedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingVertical: 10,
  },
  completedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  completedTitle: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  clearText: {
    fontSize: 13.5,
    fontWeight: '500',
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
  modalBackdrop: {
    flex: 1,
  },
  modalBackdropInner: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  addSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    borderTopWidth: 1,
  },
  addSheetTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  addInput: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    minHeight: 56,
    maxHeight: 120,
  },
  addActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 14,
  },
  addActionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pendingVoice: {
    marginTop: 10,
  },
  voiceAttachBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  voiceAttachText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '500',
  },
  saveBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  saveBtnDisabled: {
    opacity: 0.45,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
