import React, { useEffect, useState } from 'react';
import { TextInput, View, Text, FlatList, StyleSheet, useColorScheme } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { SearchResult } from '../types';
import { darkThemeColors, lightThemeColors } from '../theme/colors';
import { formatTimestampForDisplay } from '../utils/time';
import { useNotesContext } from '../providers/NotesProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

export default function SearchScreen({ navigation }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const isDark = useColorScheme() === 'dark';
  const palette = isDark ? darkThemeColors : lightThemeColors;
  const { search } = useNotesContext();

  useEffect(() => {
    let active = true;
    const run = async () => {
      const hits = await search(query);
      if (active) setResults(hits);
    };
    run();
    return () => {
      active = false;
    };
  }, [query, search]);

  return (
    <View style={[styles.container, { backgroundColor: palette.page }]}>
      <TextInput
        placeholder="Search notes and entries"
        placeholderTextColor={palette.textSecondary}
        value={query}
        onChangeText={setQuery}
        style={[
          styles.input,
          {
            borderColor: palette.line,
            color: palette.textPrimary,
            backgroundColor: palette.surface,
          },
        ]}
      />

      <FlatList
        data={results}
        keyExtractor={item => item.entryVersionId}
        renderItem={({ item }) => (
          <View style={[styles.result, { borderColor: palette.line }]}>
            <Text style={[styles.resultTitle, { color: palette.textPrimary }]}>
              {item.noteTitle}
            </Text>
            <Text style={[styles.resultTimestamp, { color: palette.timestamp }]}>
              {formatTimestampForDisplay(item.entryCreatedAt)}
            </Text>
            <Text
              style={[styles.resultSnippet, { color: palette.textSecondary }]}
              numberOfLines={2}
              onPress={() => navigation.navigate('Note', { noteId: item.noteId })}
            >
              {item.snippet}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          query ? (
            <Text style={{ color: palette.textSecondary, paddingTop: 16 }}>
              No matches yet.
            </Text>
          ) : (
            <Text style={{ color: palette.textSecondary, paddingTop: 16 }}>
              Start typing to search notes and entries.
            </Text>
          )
        }
        contentContainerStyle={{ paddingBottom: 32 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 16,
  },
  result: {
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  resultTimestamp: {
    marginTop: 4,
    fontSize: 12,
  },
  resultSnippet: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
  },
});
