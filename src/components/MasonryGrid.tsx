import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { LayoutMode, Note } from '@/types/notepad';
import { NoteCard } from '@/components/NoteCard';

interface MasonryGridProps {
  notes: Note[];
  layoutMode: LayoutMode;
  selectedIds: Set<string>;
  selectionMode: boolean;
  onPressNote: (note: Note) => void;
  onLongPressNote: (note: Note) => void;
  onToggleChecklistItem: (noteId: string, itemId: string) => void;
}

function estimateCardWeight(note: Note): number {
  let weight = 44; // base padding + footer
  if (note.title.trim()) {
    weight += note.title.length > 22 ? 42 : 24;
  }
  if (note.checklist.length > 0) {
    weight += Math.min(note.checklist.length, 4) * 24;
  }
  if (note.voiceMemos && note.voiceMemos.length > 0) {
    weight += 28;
  }
  if (note.content.trim()) {
    const lines = Math.min(4, Math.ceil(note.content.length / 26));
    weight += lines * 19;
  }
  return weight;
}

export function MasonryGrid({
  notes,
  layoutMode,
  selectedIds,
  selectionMode,
  onPressNote,
  onLongPressNote,
  onToggleChecklistItem,
}: MasonryGridProps) {
  const { leftColumn, rightColumn } = useMemo(() => {
    const left: Note[] = [];
    const right: Note[] = [];
    let leftWeight = 0;
    let rightWeight = 0;

    for (const note of notes) {
      const w = estimateCardWeight(note);
      if (leftWeight <= rightWeight) {
        left.push(note);
        leftWeight += w;
      } else {
        right.push(note);
        rightWeight += w;
      }
    }

    return { leftColumn: left, rightColumn: right };
  }, [notes]);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {layoutMode === 'list' ? (
        <View style={styles.listContainer}>
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              isSelected={selectedIds.has(note.id)}
              selectionMode={selectionMode}
              onPress={() => onPressNote(note)}
              onLongPress={() => onLongPressNote(note)}
              onToggleChecklistItem={(itemId) =>
                onToggleChecklistItem(note.id, itemId)
              }
            />
          ))}
        </View>
      ) : (
        <View style={styles.columns}>
          <View style={styles.column}>
            {leftColumn.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                isSelected={selectedIds.has(note.id)}
                selectionMode={selectionMode}
                onPress={() => onPressNote(note)}
                onLongPress={() => onLongPressNote(note)}
                onToggleChecklistItem={(itemId) =>
                  onToggleChecklistItem(note.id, itemId)
                }
              />
            ))}
          </View>
          <View style={styles.column}>
            {rightColumn.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                isSelected={selectedIds.has(note.id)}
                selectionMode={selectionMode}
                onPress={() => onPressNote(note)}
                onLongPress={() => onLongPressNote(note)}
                onToggleChecklistItem={(itemId) =>
                  onToggleChecklistItem(note.id, itemId)
                }
              />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 96,
  },
  listContainer: {
    width: '100%',
  },
  columns: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  column: {
    flex: 1,
  },
});
