import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/theme/colors';
import { TodoItem } from '@/types/notepad';

interface TodoRowProps {
  todo: TodoItem;
  onToggle: () => void;
  onDelete: () => void;
}

export function TodoRow({ todo, onToggle, onDelete }: TodoRowProps) {
  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={[styles.checkbox, todo.done && styles.checkboxDone]}>
        {todo.done && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
      </View>

      <Text
        style={[styles.text, todo.done && styles.textDone]}
        numberOfLines={3}
      >
        {todo.text}
      </Text>

      <Pressable
        onPress={onDelete}
        hitSlop={10}
        style={styles.deleteBtn}
        accessibilityLabel="Delete to-do"
      >
        <Ionicons name="close" size={18} color={Colors.textMuted} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 10,
    gap: 12,
  },
  rowPressed: {
    backgroundColor: Colors.surfaceElevated,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.6,
    borderColor: Colors.checkboxBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  text: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
    lineHeight: 21,
  },
  textDone: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  deleteBtn: {
    padding: 4,
  },
});
