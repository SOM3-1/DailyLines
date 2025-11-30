import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View, StyleSheet, useColorScheme } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import NoteCard from '../components/NoteCard';
import { SortMode } from '../types';
import { darkThemeColors, lightThemeColors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useNotesContext } from '../providers/NotesProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const SORT_OPTIONS: { mode: SortMode; label: string }[] = [
  { mode: 'lastModifiedDesc', label: 'Recent' },
  { mode: 'alphaAsc', label: 'A→Z' },
  { mode: 'createdAsc', label: 'Oldest' },
  { mode: 'createdDesc', label: 'Newest' },
];

export default function HomeScreen({ navigation }: Props) {
  const [sortMode, setSortMode] = useState<SortMode>('lastModifiedDesc');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const isDark = useColorScheme() === 'dark';
  const palette = isDark ? darkThemeColors : lightThemeColors;
  const { getNotesSorted, createNote, deleteNote, bulkDeleteNotes } = useNotesContext();

  const notes = useMemo(() => getNotesSorted(sortMode), [getNotesSorted, sortMode]);

  return (
    <View style={[styles.container, { backgroundColor: palette.page }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.textPrimary }]}>Daily Lines</Text>
        <View style={styles.headerActions}>
          {selectMode && (
            <Pressable
              onPress={() => {
                const ids = Array.from(selectedIds);
                if (ids.length === 0) {
                  Alert.alert('No notes selected');
                  return;
                }
                Alert.alert('Delete selected?', `Delete ${ids.length} note(s)?`, [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                      bulkDeleteNotes(ids);
                      setSelectedIds(new Set());
                      setSelectMode(false);
                    },
                  },
                ]);
              }}
              style={[styles.secondaryButton, { borderColor: palette.line }]}
            >
              <Text style={{ color: palette.textSecondary }}>Delete</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => setSelectMode(prev => !prev)}
            style={({ pressed }) => [
              styles.secondaryButton,
              { borderColor: palette.line, backgroundColor: pressed ? palette.line : 'transparent' },
            ]}
          >
            <Text style={{ color: palette.textSecondary }}>{selectMode ? 'Done' : 'Select'}</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Search')}
            style={({ pressed }) => [
              styles.secondaryButton,
              { borderColor: palette.line, backgroundColor: pressed ? palette.line : 'transparent' },
            ]}
          >
            <Text style={{ color: palette.textSecondary }}>Search</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.sortRow}>
        {SORT_OPTIONS.map(option => (
          <Pressable
            key={option.mode}
            onPress={() => setSortMode(option.mode)}
            style={[
              styles.chip,
              {
                backgroundColor: sortMode === option.mode ? palette.accent : palette.surface,
                borderColor: sortMode === option.mode ? palette.accent : palette.line,
              },
            ]}
          >
            <Text
              style={{
                color: sortMode === option.mode ? '#fff' : palette.textSecondary,
                fontWeight: '600',
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={notes}
        keyExtractor={item => item.noteId}
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            selected={selectedIds.has(item.noteId)}
            selectMode={selectMode}
            onSelectToggle={() => {
              setSelectedIds(prev => {
                const next = new Set(prev);
                next.has(item.noteId) ? next.delete(item.noteId) : next.add(item.noteId);
                return next;
              });
            }}
            onPress={() => {
              if (selectMode) {
                setSelectedIds(prev => {
                  const next = new Set(prev);
                  next.has(item.noteId) ? next.delete(item.noteId) : next.add(item.noteId);
                  return next;
                });
              } else {
                navigation.navigate('Note', { noteId: item.noteId });
              }
            }}
            onLongPress={() =>
              Alert.alert('Delete note?', 'This will remove the note (archive/trash in future).', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => deleteNote(item.noteId),
                },
              ])
            }
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={[styles.emptyTitle, { color: palette.textPrimary }]}>Start a fresh page</Text>
            <Text style={{ color: palette.textSecondary, marginTop: 6 }}>
              Tap + to create your first note. Entries get timestamps automatically.
            </Text>
          </View>
        }
      />

      <Pressable
        onPress={async () => {
          const note = await createNote('New note');
          navigation.navigate('Note', { noteId: note.noteId });
        }}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: palette.accent, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F9F8F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  secondaryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  sortRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  list: {
    paddingBottom: 24,
    paddingHorizontal: 8,
    flexGrow: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  fabText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    marginTop: -2,
  },
  emptyCard: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e3dccf',
    marginTop: 32,
    marginHorizontal: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
});
