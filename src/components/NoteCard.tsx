import React from 'react';
import { Pressable, Text, View, StyleSheet, useColorScheme } from 'react-native';
import { Note } from '../types';
import { formatTimestampForDisplay } from '../utils/time';
import { darkThemeColors, lightThemeColors } from '../theme/colors';

type Props = {
  note: Note;
  onPress?: () => void;
  onLongPress?: () => void;
  selectMode?: boolean;
  selected?: boolean;
  onSelectToggle?: () => void;
};

export default function NoteCard({ note, onPress, onLongPress, selectMode, selected, onSelectToggle }: Props) {
  const isDark = useColorScheme() === 'dark';
  const palette = isDark ? darkThemeColors : lightThemeColors;
  const preview = note.entries[0]?.text.split('\n')[0] ?? 'Empty note';

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.line, opacity: pressed ? 0.9 : 1 },
        selected ? { borderColor: palette.accent, shadowOpacity: 0.15 } : null,
      ]}
    >
      <View style={styles.row}>
        <Text style={[styles.title, { color: palette.textPrimary }]} numberOfLines={1}>
          {note.title || 'Untitled note'}
        </Text>
        {selectMode && (
          <Pressable
            onPress={onSelectToggle}
            style={[
              styles.checkbox,
              {
                borderColor: selected ? palette.accent : palette.line,
                backgroundColor: selected ? palette.accent : 'transparent',
              },
            ]}
          >
            {selected && <Text style={{ color: '#fff', fontWeight: '800' }}>✓</Text>}
          </Pressable>
        )}
      </View>
      <Text style={[styles.timestamp, { color: palette.timestamp }]}>
        {formatTimestampForDisplay(note.lastModifiedAt)}
      </Text>
      <Text style={[styles.preview, { color: palette.textSecondary }]} numberOfLines={1}>
        {preview}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
  },
  timestamp: {
    marginTop: 4,
    fontSize: 12,
  },
  preview: {
    marginTop: 8,
    fontSize: 13,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
