import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotepad } from '@/context/NotepadContext';
import { TodoItem } from '@/types/notepad';
import { VoiceClipPlayer } from '@/components/VoiceClipPlayer';

interface TodoRowProps {
  todo: TodoItem;
  onToggle: () => void;
  onDelete: () => void;
}

export function TodoRow({ todo, onToggle, onDelete }: TodoRowProps) {
  const { colors } = useNotepad();

  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
        },
      ]}
    >
      <View style={styles.topLine}>
        <View
          style={[
            styles.checkbox,
            { borderColor: colors.checkboxBorder },
            todo.done && {
              backgroundColor: colors.accent,
              borderColor: colors.accent,
            },
          ]}
        >
          {todo.done && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
        </View>

        <Text
          style={[
            styles.text,
            { color: colors.textPrimary },
            todo.done && [styles.textDone, { color: colors.textMuted }],
          ]}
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
          <Ionicons name="close" size={18} color={colors.textMuted} />
        </Pressable>
      </View>

      {todo.voiceMemo && (
        <View style={styles.voiceWrap}>
          <VoiceClipPlayer memo={todo.voiceMemo} compact />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 10,
    gap: 10,
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
  },
  textDone: {
    textDecorationLine: 'line-through',
  },
  deleteBtn: {
    padding: 4,
  },
  voiceWrap: {
    paddingLeft: 34,
  },
});
