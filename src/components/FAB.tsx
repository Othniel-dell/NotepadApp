import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotepad } from '@/context/NotepadContext';

interface FABProps {
  onPress: () => void;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

export function FAB({
  onPress,
  accessibilityLabel = 'Create new item',
  style,
}: FABProps) {
  const { colors } = useNotepad();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.fab,
        {
          backgroundColor: pressed ? colors.surfacePressed : colors.fabBackground,
          borderColor: colors.fabBorder,
        },
        pressed && styles.fabPressed,
        style,
      ]}
    >
      <Ionicons name="add" size={28} color={colors.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  fabPressed: {
    transform: [{ scale: 0.95 }],
  },
});
