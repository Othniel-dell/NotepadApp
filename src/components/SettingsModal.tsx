import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/theme/colors';
import { AppSettings, LayoutMode, SortOrder } from '@/types/notepad';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  completedTodoCount: number;
  onClearCompletedTodos: () => void;
}

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'updated', label: 'Last modified' },
  { value: 'created', label: 'Date created' },
  { value: 'title', label: 'Title (A–Z)' },
];

const LAYOUT_OPTIONS: { value: LayoutMode; label: string }[] = [
  { value: 'grid', label: 'Grid' },
  { value: 'list', label: 'List' },
];

export function SettingsModal({
  visible,
  onClose,
  settings,
  onUpdateSettings,
  completedTodoCount,
  onClearCompletedTodos,
}: SettingsModalProps) {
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
            <Text style={styles.title}>Settings</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={Colors.textSecondary} />
            </Pressable>
          </View>

          <Text style={styles.sectionLabel}>View</Text>
          <View style={styles.segmented}>
            {LAYOUT_OPTIONS.map((opt) => {
              const active = settings.layoutMode === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => onUpdateSettings({ layoutMode: opt.value })}
                  style={[styles.segment, active && styles.segmentActive]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      active && styles.segmentTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Sort notes by</Text>
          <View style={styles.optionGroup}>
            {SORT_OPTIONS.map((opt) => {
              const active = settings.sortOrder === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => onUpdateSettings({ sortOrder: opt.value })}
                  style={styles.optionRow}
                >
                  <Text style={styles.optionText}>{opt.label}</Text>
                  {active && (
                    <Ionicons
                      name="checkmark"
                      size={18}
                      color={Colors.accent}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.switchRow}>
            <View>
              <Text style={styles.optionText}>Haptic feedback</Text>
              <Text style={styles.optionSub}>
                Subtle vibration when checking items
              </Text>
            </View>
            <Switch
              value={settings.hapticsEnabled}
              onValueChange={(v) => onUpdateSettings({ hapticsEnabled: v })}
              trackColor={{ false: '#3A3A3C', true: Colors.accent }}
              thumbColor="#FFFFFF"
            />
          </View>

          {completedTodoCount > 0 && (
            <Pressable
              onPress={() => {
                onClearCompletedTodos();
                onClose();
              }}
              style={({ pressed }) => [
                styles.dangerBtn,
                pressed && styles.dangerBtnPressed,
              ]}
            >
              <Ionicons name="trash-outline" size={17} color={Colors.danger} />
              <Text style={styles.dangerText}>
                Clear {completedTodoCount} completed to-do
                {completedTodoCount === 1 ? '' : 's'}
              </Text>
            </Pressable>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 6,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    padding: 3,
    marginBottom: 14,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: Colors.accent,
  },
  segmentText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  segmentTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  optionGroup: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    marginBottom: 14,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  optionText: {
    color: Colors.textPrimary,
    fontSize: 15,
  },
  optionSub: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.dangerSoft,
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 4,
  },
  dangerBtnPressed: {
    opacity: 0.8,
  },
  dangerText: {
    color: Colors.danger,
    fontSize: 14,
    fontWeight: '600',
  },
});
