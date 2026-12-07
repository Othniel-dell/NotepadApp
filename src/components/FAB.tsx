import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/theme/colors';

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
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.fab,
        pressed && styles.fabPressed,
        style,
      ]}
    >
      <Ionicons name="add" size={28} color={Colors.accent} />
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
    backgroundColor: Colors.fabBackground,
    borderWidth: 1,
    borderColor: Colors.fabBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
  },
  fabPressed: {
    backgroundColor: Colors.surfacePressed,
    transform: [{ scale: 0.95 }],
  },
});
