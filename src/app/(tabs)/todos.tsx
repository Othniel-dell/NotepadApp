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
import { Colors } from '@/theme/colors';
import { useNotepad } from '@/context/NotepadContext';
import { TodoRow } from '@/components/TodoRow';
import { FAB } from '@/components/FAB';
import { SettingsModal } from '@/components/SettingsModal';

export default function TodosScreen() {
  const {
    todos,
    settings,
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
    if (!trimmed) return;
    addTodo(trimmed);
    setNewTodoText('');
    setAddModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topUtilityRow}>
        <Pressable
          onPress={() => setSettingsVisible(true)}
          hitSlop={10}
          style={styles.iconBtn}
          accessibilityLabel="Open settings"
        >
          <Ionicons
            name="settings-outline"
            size={22}
            color={Colors.textPrimary}
          />
        </Pressable>
      </View>

      <View style={styles.titleRow}>
        <Text style={styles.headerTitle}>To-do</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color={Colors.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search"
          placeholderTextColor={Colors.textMuted}
          style={styles.searchInput}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
            <Ionicons
              name="close-circle"
              size={18}
              color={Colors.textMuted}
            />
          </Pressable>
        )}
      </View>

      {activeTodos.length === 0 && completedTodos.length === 0 ? (
        <View style={styles.centerState}>
          <Ionicons
            name="checkmark-circle-outline"
            size={44}
            color={Colors.textMuted}
          />
          <Text style={styles.emptyTitle}>
            {searchQuery ? 'No matching tasks' : 'No to-dos yet'}
          </Text>
          <Text style={styles.emptySubtitle}>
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
                    color={Colors.textSecondary}
                  />
                  <Text style={styles.completedTitle}>
                    Completed ({completedTodos.length})
                  </Text>
                </View>
                <Pressable onPress={clearCompletedTodos} hitSlop={8}>
                  <Text style={styles.clearText}>Clear</Text>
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
            style={styles.modalBackdropInner}
            onPress={() => setAddModalVisible(false)}
          >
            <Pressable style={styles.addSheet} onPress={() => {}}>
              <Text style={styles.addSheetTitle}>New to-do</Text>
              <TextInput
                value={newTodoText}
                onChangeText={setNewTodoText}
                placeholder="What needs to be done?"
                placeholderTextColor={Colors.textMuted}
                style={styles.addInput}
                autoFocus
                multiline
                returnKeyType="done"
                blurOnSubmit
                onSubmitEditing={handleAdd}
              />
              <View style={styles.addActions}>
                <Pressable
                  onPress={() => {
                    setNewTodoText('');
                    setAddModalVisible(false);
                  }}
                  style={styles.cancelBtn}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleAdd}
                  style={[
                    styles.saveBtn,
                    !newTodoText.trim() && styles.saveBtnDisabled,
                  ]}
                  disabled={!newTodoText.trim()}
                >
                  <Text style={styles.saveBtnText}>Save</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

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
    backgroundColor: Colors.background,
  },
  topUtilityRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 6,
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
    color: Colors.textPrimary,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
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
    color: Colors.textSecondary,
    fontSize: 13.5,
    fontWeight: '600',
  },
  clearText: {
    color: Colors.accent,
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
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtitle: {
    color: Colors.textMuted,
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
  },
  modalBackdropInner: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'flex-end',
  },
  addSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  addSheetTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  addInput: {
    backgroundColor: Colors.surfaceElevated,
    color: Colors.textPrimary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    minHeight: 56,
    maxHeight: 120,
  },
  addActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cancelBtnText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
  saveBtn: {
    backgroundColor: Colors.accent,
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
