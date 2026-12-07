import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotepad } from '@/context/NotepadContext';
import { Note } from '@/types/notepad';
import { formatCardDate, formatDuration } from '@/utils/date';

interface NoteCardProps {
  note: Note;
  isSelected: boolean;
  selectionMode: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onToggleChecklistItem: (itemId: string) => void;
}

export function NoteCard({
  note,
  isSelected,
  selectionMode,
  onPress,
  onLongPress,
  onToggleChecklistItem,
}: NoteCardProps) {
  const { colors } = useNotepad();
  const hasTitle = note.title.trim().length > 0;
  const hasChecklist = note.checklist.length > 0;
  const hasContent = note.content.trim().length > 0;
  const voiceMemos = note.voiceMemos ?? [];
  const hasVoice = voiceMemos.length > 0;
  const totalVoiceMs = voiceMemos.reduce((sum, m) => sum + m.durationMs, 0);
  const visibleChecklist = note.checklist.slice(0, 4);
  const remainingCount = note.checklist.length - visibleChecklist.length;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={260}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: isSelected
            ? colors.selectedCard
            : pressed
              ? colors.surfaceElevated
              : colors.surface,
          borderColor: isSelected ? colors.accent : 'transparent',
        },
      ]}
    >
      {(hasTitle || selectionMode) && (
        <View style={styles.titleRow}>
          <Text
            style={[styles.title, { color: colors.textPrimary }]}
            numberOfLines={2}
          >
            {hasTitle ? note.title : 'Untitled'}
          </Text>
          {selectionMode && (
            <View
              style={[
                styles.selectBadge,
                { borderColor: colors.textSecondary },
                isSelected && {
                  backgroundColor: colors.accent,
                  borderColor: colors.accent,
                },
              ]}
            >
              {isSelected && (
                <Ionicons name="checkmark" size={12} color="#FFFFFF" />
              )}
            </View>
          )}
        </View>
      )}

      {hasChecklist && (
        <View style={styles.checklistContainer}>
          {visibleChecklist.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => {
                if (selectionMode) {
                  onPress();
                } else {
                  onToggleChecklistItem(item.id);
                }
              }}
              hitSlop={4}
              style={styles.checkRow}
            >
              <View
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
                  <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                )}
              </View>
              <Text
                style={[
                  styles.checkText,
                  { color: colors.checklistText },
                  item.done && [
                    styles.checkTextDone,
                    { color: colors.textMuted },
                  ],
                ]}
                numberOfLines={2}
              >
                {item.text || 'Empty item'}
              </Text>
            </Pressable>
          ))}
          {remainingCount > 0 && (
            <Text style={[styles.moreItems, { color: colors.textMuted }]}>
              +{remainingCount} more
            </Text>
          )}
        </View>
      )}

      {hasContent && (
        <Text
          style={[
            styles.body,
            { color: colors.textSecondary },
            hasChecklist && styles.bodyAfterChecklist,
          ]}
          numberOfLines={hasChecklist ? 2 : 4}
        >
          {note.content}
        </Text>
      )}

      {hasVoice && (
        <View
          style={[
            styles.voiceBadge,
            { backgroundColor: colors.accentSoft },
          ]}
        >
          <Ionicons name="mic" size={12} color={colors.accent} />
          <Text style={[styles.voiceBadgeText, { color: colors.accent }]}>
            {voiceMemos.length === 1
              ? `Voice note · ${formatDuration(totalVoiceMs)}`
              : `${voiceMemos.length} voice notes · ${formatDuration(totalVoiceMs)}`}
          </Text>
        </View>
      )}

      {!hasTitle && !hasChecklist && !hasContent && !hasVoice && (
        <Text style={[styles.emptyPreview, { color: colors.textMuted }]}>
          Empty note
        </Text>
      )}

      <View style={styles.footer}>
        <Text style={[styles.date, { color: colors.textMuted }]}>
          {formatCardDate(note.updatedAt)}
        </Text>
        {note.pinned && (
          <Ionicons name="pin" size={12} color={colors.accent} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 6,
  },
  title: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '600',
    lineHeight: 21,
  },
  selectBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checklistContainer: {
    gap: 6,
    marginTop: 2,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
  },
  checkTextDone: {
    textDecorationLine: 'line-through',
  },
  moreItems: {
    fontSize: 12,
    marginTop: 2,
  },
  body: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  bodyAfterChecklist: {
    marginTop: 6,
  },
  voiceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
  },
  voiceBadgeText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  emptyPreview: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  date: {
    fontSize: 11.5,
  },
});
