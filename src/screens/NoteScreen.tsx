import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, TextInput, View, StyleSheet, useColorScheme } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import NotebookBackground from '../components/NotebookBackground';
import { RootStackParamList } from '../navigation/RootNavigator';
import { EntryVersion } from '../types';
import { darkThemeColors, lightThemeColors } from '../theme/colors';
import { formatTimestampForDisplay, nowUtcISO } from '../utils/time';
import { useNotesContext } from '../providers/NotesProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'Note'>;

export default function NoteScreen({ route }: Props) {
  const { getNote, addEntry, editEntry, renameNote, deleteNote } = useNotesContext();
  const note = getNote(route.params.noteId);
  const isDark = useColorScheme() === 'dark';
  const palette = isDark ? darkThemeColors : lightThemeColors;

  const latestEntry = useMemo<EntryVersion | null>(() => {
    if (!note || note.entries.length === 0) return null;
    const sorted = [...note.entries].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return sorted[sorted.length - 1];
  }, [note]);

  const [titleDraft, setTitleDraft] = useState(note?.title ?? '');
  const [draftTimestamp, setDraftTimestamp] = useState<string | null>(latestEntry?.createdAt ?? null);
  const [draftText, setDraftText] = useState(latestEntry?.text ?? '');
  const [hasPrefixedStamp, setHasPrefixedStamp] = useState(false);
  const saveTimer = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<TextInput>(null);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    setTitleDraft(note?.title ?? '');
    setDraftText(latestEntry?.text ?? '');
    setDraftTimestamp(latestEntry?.createdAt ?? null);
    setHasPrefixedStamp(!!latestEntry?.text);
  }, [note?.title, latestEntry?.text, latestEntry?.createdAt]);

  useEffect(() => {
    if (!note) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void persistDraft();
    }, 700);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [draftText]);

  if (!note) {
    return (
      <View style={[styles.empty, { backgroundColor: palette.page }]}>
        <Text style={{ color: palette.textSecondary }}>Note not found.</Text>
      </View>
    );
  }

  const ensureTimestampAndPrefix = (text: string): { ts: string; body: string } => {
    const ts = draftTimestamp ?? nowUtcISO();
    const stamp = `${formatTimestampForDisplay(ts)}\n`;
    if (text.startsWith(stamp)) {
      return { ts, body: text };
    }
    return { ts, body: `${stamp}${text}` };
  };

  const persistDraft = async () => {
    const text = draftText.trim();
    if (!text) return;
    const { ts, body } = ensureTimestampAndPrefix(draftText);
    if (latestEntry) {
      await editEntry(note.noteId, latestEntry.parentEntryId, body);
    } else {
      await addEntry(note.noteId, body, ts);
    }
    setDraftTimestamp(ts);
    setHasPrefixedStamp(true);
  };

  return (
    <View style={{ flex: 1 }}>
      <NotebookBackground lineHeight={30} marginLeft={56} />
      <View style={styles.topBar}>
        <TextInput
          value={titleDraft}
          onChangeText={setTitleDraft}
          onBlur={() => renameNote(note.noteId, titleDraft.trim() || 'Untitled')}
          style={[styles.titleInput, { color: palette.textPrimary }]}
          placeholder="Untitled"
          placeholderTextColor={palette.textSecondary}
        />
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scroll}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
      >
        <TextInput
          ref={inputRef}
          multiline
          placeholder="Start writing..."
          placeholderTextColor={palette.textSecondary}
          value={draftText}
          onFocus={() => {
            if (!hasPrefixedStamp && !draftText) {
              const ts = nowUtcISO();
              const stamp = `${formatTimestampForDisplay(ts)}\n`;
              setDraftTimestamp(ts);
              setDraftText(stamp);
              setHasPrefixedStamp(true);
              setTimeout(() => inputRef.current?.setSelection(stamp.length), 0);
            }
          }}
          onChangeText={text => {
            const { ts, body } = ensureTimestampAndPrefix(text);
            setDraftTimestamp(ts);
            setDraftText(body);
            setHasPrefixedStamp(true);
          }}
          style={[
            styles.bodyInput,
            {
              color: palette.textPrimary,
            },
          ]}
          textAlignVertical="top"
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: 'transparent',
  },
  titleInput: {
    fontSize: 22,
    fontWeight: '700',
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 80,
  },
  bodyInput: {
    minHeight: 400,
    fontSize: 17,
    lineHeight: 30,
    paddingHorizontal: 8,
    paddingVertical: 8,
    paddingLeft: 60,
    backgroundColor: 'transparent',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
