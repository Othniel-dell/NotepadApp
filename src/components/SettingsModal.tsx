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
import { useNotepad } from '@/context/NotepadContext';
import { AppSettings, LayoutMode, SortOrder, ThemeMode } from '@/types/notepad';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  completedTodoCount: number;
  onClearCompletedTodos: () => void;
}

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'White' },
];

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
  const { colors } = useNotepad();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.modalBackdrop }]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={() => {}}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Settings
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            Appearance
          </Text>
          <View
            style={[
              styles.segmented,
              { backgroundColor: colors.surfaceElevated },
            ]}
          >
            {THEME_OPTIONS.map((opt) => {
              const active = settings.themeMode === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => onUpdateSettings({ themeMode: opt.value })}
                  style={[
                    styles.segment,
                    active && { backgroundColor: colors.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? '#FFFFFF' : colors.textSecondary },
                      active && styles.segmentTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            View
          </Text>
          <View
            style={[
              styles.segmented,
              { backgroundColor: colors.surfaceElevated },
            ]}
          >
            {LAYOUT_OPTIONS.map((opt) => {
              const active = settings.layoutMode === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => onUpdateSettings({ layoutMode: opt.value })}
                  style={[
                    styles.segment,
                    active && { backgroundColor: colors.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? '#FFFFFF' : colors.textSecondary },
                      active && styles.segmentTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            Sort notes by
          </Text>
          <View
            style={[
              styles.optionGroup,
              { backgroundColor: colors.surfaceElevated },
            ]}
          >
            {SORT_OPTIONS.map((opt) => {
              const active = settings.sortOrder === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => onUpdateSettings({ sortOrder: opt.value })}
                  style={[
                    styles.optionRow,
                    { borderBottomColor: colors.border },
                  ]}
                >
                  <Text
                    style={[styles.optionText, { color: colors.textPrimary }]}
                  >
                    {opt.label}
                  </Text>
                  {active && (
                    <Ionicons
                      name="checkmark"
                      size={18}
                      color={colors.accent}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>

          <View
            style={[
              styles.switchRow,
              { backgroundColor: colors.surfaceElevated },
            ]}
          >
            <View>
              <Text style={[styles.optionText, { color: colors.textPrimary }]}>
                Haptic feedback
              </Text>
              <Text style={[styles.optionSub, { color: colors.textMuted }]}>
                Subtle vibration when checking items
              </Text>
            </View>
            <Switch
              value={settings.hapticsEnabled}
              onValueChange={(v) => onUpdateSettings({ hapticsEnabled: v })}
              trackColor={{ false: colors.switchTrackOff, true: colors.accent }}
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
                { backgroundColor: colors.dangerSoft },
                pressed && styles.dangerBtnPressed,
              ]}
            >
              <Ionicons name="trash-outline" size={17} color={colors.danger} />
              <Text style={[styles.dangerText, { color: colors.danger }]}>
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
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  sheet: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 6,
  },
  segmented: {
    flexDirection: 'row',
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
  segmentText: {
    fontSize: 14,
    fontWeight: '500',
  },
  segmentTextActive: {
    fontWeight: '600',
  },
  optionGroup: {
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
  },
  optionText: {
    fontSize: 15,
  },
  optionSub: {
    fontSize: 12,
    marginTop: 2,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 4,
  },
  dangerBtnPressed: {
    opacity: 0.8,
  },
  dangerText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
