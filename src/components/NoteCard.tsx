import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/theme/colors';
import { Note } from '@/types/notepad';
import { formatCardDate } from '@/utils/date';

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
  const hasTitle = note.title.trim().length > 0;
  const hasChecklist = note.checklist.length > 0;
  const hasContent = note.content.trim().length > 0;
  const visibleChecklist = note.checklist.slice(0, 4);
  const remainingCount = note.checklist.length - visibleChecklist.length;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={260}
      style={({ pressed }) => [
        styles.card,
        isSelected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
    >
      {(hasTitle || selectionMode) && (
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>
            {hasTitle ? note.title : 'Untitled'}
          </Text>
          {selectionMode && (
            <View
              style={[
                styles.selectBadge,
                isSelected && styles.selectBadgeActive,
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
                style={[styles.checkbox, item.done && styles.checkboxDone]}
              >
                {item.done && (
                  <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                )}
              </View>
              <Text
                style={[styles.checkText, item.done && styles.checkTextDone]}
                numberOfLines={2}
              >
                {item.text || 'Empty item'}
              </Text>
            </Pressable>
          ))}
          {remainingCount > 0 && (
            <Text style={styles.moreItems}>+{remainingCount} more</Text>
          )}
        </View>
      )}

      {hasContent && (
        <Text
          style={[styles.body, hasChecklist && styles.bodyAfterChecklist]}
          numberOfLines={hasChecklist ? 2 : 4}
        >
          {note.content}
        </Text>
      )}

      {!hasTitle && !hasChecklist && !hasContent && (
        <Text style={styles.emptyPreview}>Empty note</Text>
      )}

      <View style={styles.footer}>
        <Text style={styles.date}>{formatCardDate(note.updatedAt)}</Text>
        {note.pinned && (
          <Ionicons name="pin" size={12} color={Colors.accent} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderColor: Colors.accent,
    backgroundColor: '#1E2433',
  },
  cardPressed: {
    backgroundColor: Colors.surfaceElevated,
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
    color: Colors.textPrimary,
    fontSize: 15.5,
    fontWeight: '600',
    lineHeight: 21,
  },
  selectBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: Colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  selectBadgeActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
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
    borderColor: Colors.checkboxBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxDone: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  checkText: {
    flex: 1,
    color: '#B5B5BA',
    fontSize: 13.5,
    lineHeight: 19,
  },
  checkTextDone: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  moreItems: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  body: {
    color: Colors.textSecondary,
    fontSize: 13.5,
    lineHeight: 19,
  },
  bodyAfterChecklist: {
    marginTop: 6,
  },
  emptyPreview: {
    color: Colors.textMuted,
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
    color: Colors.textMuted,
    fontSize: 11.5,
  },
});
