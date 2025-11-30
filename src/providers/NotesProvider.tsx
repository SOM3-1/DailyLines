import React, { createContext, useContext, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { EntryStatus, EntryVersion, Note, SearchResult, SortMode } from '../types';
import { nowUtcISO } from '../utils/time';
import { InMemoryStorageAdapter, StorageAdapter } from '../storage/StorageAdapter';
import { SQLiteStorageAdapter } from '../storage/SQLiteStorage';

type NotesContextValue = {
  notes: Note[];
  getNote: (noteId: string) => Note | undefined;
  createNote: (title?: string) => Promise<Note>;
  renameNote: (noteId: string, title: string) => Promise<Note | undefined>;
  deleteNote: (noteId: string) => Promise<void>;
  addEntry: (noteId: string, text: string, createdAt?: string) => Promise<EntryVersion | undefined>;
  editEntry: (noteId: string, parentEntryId: string, text: string) => Promise<EntryVersion | undefined>;
  deleteEntry: (noteId: string, parentEntryId: string) => Promise<void>;
  bulkDeleteNotes: (noteIds: string[]) => Promise<void>;
  search: (query: string) => Promise<SearchResult[]>;
  getNotesSorted: (sortMode: SortMode) => Note[];
};

const NotesContext = createContext<NotesContextValue | undefined>(undefined);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const adapterRef = useRef<StorageAdapter | null>(null);
  const [notesMap, setNotesMap] = useState<Map<string, Note>>(new Map());

  const value = useMemo<NotesContextValue>(
    () => ({
      notes: Array.from(notesMap.values()),
      getNote: (noteId: string) => notesMap.get(noteId),
      getNotesSorted: (sortMode: SortMode) => sortNotes(Array.from(notesMap.values()), sortMode),
      createNote: async (title = 'Untitled note') => {
        const adapter = await ensureAdapter(adapterRef);
        const note = await adapter.createNote(title.trim() || 'Untitled note');
        setNotesMap(prev => {
          const next = new Map(prev);
          next.set(note.noteId, note);
          return next;
        });
        return note;
      },
      renameNote: async (noteId: string, title: string) => {
        const existing = notesMap.get(noteId);
        if (!existing) return undefined;
        const updated = { ...existing, title };
        const adapter = await ensureAdapter(adapterRef);
        await adapter.upsertNote(updated);
        setNotesMap(prev => {
          const next = new Map(prev);
          next.set(noteId, updated);
          return next;
        });
        return updated;
      },
      deleteNote: async (noteId: string) => {
        const adapter = await ensureAdapter(adapterRef);
        await adapter.deleteNote(noteId);
        setNotesMap(prev => {
          const next = new Map(prev);
          next.delete(noteId);
          return next;
        });
      },
      bulkDeleteNotes: async (noteIds: string[]) => {
        const next = new Map(notesMap);
        noteIds.forEach(id => next.delete(id));
        setNotesMap(next);
        const adapter = await ensureAdapter(adapterRef);
        await Promise.all(noteIds.map(id => adapter.deleteNote(id)));
      },
      addEntry: async (noteId: string, text: string, createdAtOverride?: string) => {
        const note = notesMap.get(noteId);
        if (!note) return undefined;
        const createdAt = createdAtOverride ?? nowUtcISO();
        const parentEntryId = generateId('entry');
        const entryVersionId = generateId('ver');
        const version: EntryVersion = {
          entryVersionId,
          parentEntryId,
          noteId,
          createdAt,
          text,
          status: 'active',
        };
        const entries = [...note.entries, version].sort((a, b) =>
          a.createdAt.localeCompare(b.createdAt),
        );
        const updated: Note = { ...note, entries, lastModifiedAt: createdAt };
        const adapter = await ensureAdapter(adapterRef);
        await adapter.upsertNote(updated);
        setNotesMap(prev => {
          const next = new Map(prev);
          next.set(noteId, updated);
          return next;
        });
        return version;
      },
      editEntry: async (noteId: string, parentEntryId: string, text: string) => {
        const note = notesMap.get(noteId);
        if (!note) return undefined;
        const createdAt = nowUtcISO();
        const entryVersionId = generateId('ver');
        const updatedEntries = note.entries.map(entry =>
          entry.parentEntryId === parentEntryId ? { ...entry, status: 'edited' as EntryStatus } : entry,
        );
        const newVersion: EntryVersion = {
          entryVersionId,
          parentEntryId,
          noteId,
          createdAt,
          text,
          status: 'active',
        };
        const entries = [...updatedEntries, newVersion].sort((a, b) =>
          a.createdAt.localeCompare(b.createdAt),
        );
        const updated: Note = { ...note, entries, lastModifiedAt: createdAt };
        const adapter = await ensureAdapter(adapterRef);
        await adapter.upsertNote(updated);
        setNotesMap(prev => {
          const next = new Map(prev);
          next.set(noteId, updated);
          return next;
        });
        return newVersion;
      },
      deleteEntry: async (noteId: string, parentEntryId: string) => {
        const note = notesMap.get(noteId);
        if (!note) return;
        const deletedAt = nowUtcISO();
        const entries = note.entries.map(entry =>
          entry.parentEntryId === parentEntryId
            ? { ...entry, status: 'deleted' as EntryStatus, deletedAt }
            : entry,
        );
        const updated: Note = { ...note, entries, lastModifiedAt: deletedAt };
        const adapter = await ensureAdapter(adapterRef);
        await adapter.upsertNote(updated);
        setNotesMap(prev => {
          const next = new Map(prev);
          next.set(noteId, updated);
          return next;
        });
      },
      search: async (query: string) => {
        const q = query.toLowerCase().trim();
        if (!q) return [];
        const results: SearchResult[] = [];
        for (const note of notesMap.values()) {
          for (const entry of note.entries) {
            if (entry.text.toLowerCase().includes(q) || note.title.toLowerCase().includes(q)) {
              results.push({
                noteId: note.noteId,
                entryVersionId: entry.entryVersionId,
                entryCreatedAt: entry.createdAt,
                noteTitle: note.title,
                snippet: entry.text.slice(0, 140),
              });
            }
          }
        }
        return results.sort((a, b) => b.entryCreatedAt.localeCompare(a.entryCreatedAt));
      },
    }),
    [notesMap],
  );

  React.useEffect(() => {
    (async () => {
      try {
        adapterRef.current = new SQLiteStorageAdapter();
        await adapterRef.current.bootstrap();
        const notes = await adapterRef.current.listNotes('lastModifiedDesc');
        const map = new Map<string, Note>();
        notes.forEach(n => map.set(n.noteId, n));
        setNotesMap(map);
      } catch (e) {
        console.warn('SQLite unavailable, falling back to in-memory storage.', e);
        adapterRef.current = new InMemoryStorageAdapter();
        await adapterRef.current.bootstrap();
      }
    })();
  }, []);

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotesContext(): NotesContextValue {
  const ctx = useContext(NotesContext);
  if (!ctx) {
    Alert.alert('NotesProvider missing');
    throw new Error('NotesProvider missing');
  }
  return ctx;
}

function sortNotes(notes: Note[], mode: SortMode): Note[] {
  return [...notes].sort((a, b) => {
    switch (mode) {
      case 'alphaAsc':
        return a.title.localeCompare(b.title);
      case 'createdAsc':
        return a.createdAt.localeCompare(b.createdAt);
      case 'createdDesc':
        return b.createdAt.localeCompare(a.createdAt);
      case 'lastModifiedDesc':
      default:
        return b.lastModifiedAt.localeCompare(a.lastModifiedAt);
    }
  });
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

async function ensureAdapter(ref: React.MutableRefObject<StorageAdapter | null>): Promise<StorageAdapter> {
  if (!ref.current) {
    ref.current = new InMemoryStorageAdapter();
    await ref.current.bootstrap();
  }
  return ref.current;
}
