import { Note, EntryVersion, SortMode, SearchResult } from '../types';

export interface StorageAdapter {
  bootstrap(): Promise<void>;
  createNote(title: string): Promise<Note>;
  renameNote(noteId: string, title: string): Promise<Note>;
  deleteNote(noteId: string): Promise<void>; // soft-delete ready; archive/trash in future
  upsertNote(note: Note): Promise<void>;
  listNotes(sortMode: SortMode): Promise<Note[]>;
  getNote(noteId: string): Promise<Note | null>;

  appendEntryVersion(noteId: string, version: EntryVersion): Promise<void>;
  markEntryVersionStatus(entryVersionId: string, status: EntryVersion['status'], deletedAt?: string): Promise<void>;

  search(query: string): Promise<SearchResult[]>;

  exportBackup(): Promise<{ path: string; checksum: string }>;
  importBackup(filePath: string): Promise<void>;
}

// Placeholder in-memory implementation to unblock UI wiring while SQLite/MMKV is added.
export class InMemoryStorageAdapter implements StorageAdapter {
  private notes = new Map<string, Note>();

  async bootstrap(): Promise<void> {
    return Promise.resolve();
  }

  async createNote(title: string): Promise<Note> {
    const now = new Date().toISOString();
    const noteId = this.generateId();
    const note: Note = {
      noteId,
      title,
      createdAt: now,
      lastModifiedAt: now,
      entries: [],
    };
    this.notes.set(noteId, note);
    return note;
  }

  async renameNote(noteId: string, title: string): Promise<Note> {
    const note = this.requireNote(noteId);
    const updated = { ...note, title };
    this.notes.set(noteId, updated);
    return updated;
  }

  async deleteNote(noteId: string): Promise<void> {
    this.notes.delete(noteId);
  }

  async upsertNote(note: Note): Promise<void> {
    this.notes.set(note.noteId, note);
  }

  async listNotes(sortMode: SortMode): Promise<Note[]> {
    const items = Array.from(this.notes.values());
    switch (sortMode) {
      case 'alphaAsc':
        return items.sort((a, b) => a.title.localeCompare(b.title));
      case 'createdAsc':
        return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      case 'createdDesc':
        return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      case 'lastModifiedDesc':
      default:
        return items.sort((a, b) => b.lastModifiedAt.localeCompare(a.lastModifiedAt));
    }
  }

  async getNote(noteId: string): Promise<Note | null> {
    return this.notes.get(noteId) ?? null;
  }

  async appendEntryVersion(noteId: string, version: EntryVersion): Promise<void> {
    const note = this.requireNote(noteId);
    const entries = [...note.entries, version].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt),
    );
    const updated: Note = {
      ...note,
      entries,
      lastModifiedAt: version.createdAt,
    };
    this.notes.set(noteId, updated);
  }

  async markEntryVersionStatus(
    entryVersionId: string,
    status: EntryVersion['status'],
    deletedAt?: string,
  ): Promise<void> {
    for (const [id, note] of this.notes) {
      const entries = note.entries.map(entry =>
        entry.entryVersionId === entryVersionId
          ? { ...entry, status, deletedAt: deletedAt ?? entry.deletedAt }
          : entry,
      );
      this.notes.set(id, { ...note, entries });
    }
  }

  async search(query: string): Promise<SearchResult[]> {
    const q = query.toLowerCase();
    const results: SearchResult[] = [];
    for (const note of this.notes.values()) {
      for (const entry of note.entries) {
        if (entry.text.toLowerCase().includes(q) || note.title.toLowerCase().includes(q)) {
          results.push({
            noteId: note.noteId,
            entryVersionId: entry.entryVersionId,
            entryCreatedAt: entry.createdAt,
            noteTitle: note.title,
            snippet: entry.text.slice(0, 120),
          });
        }
      }
    }
    return results.sort((a, b) => b.entryCreatedAt.localeCompare(a.entryCreatedAt));
  }

  async exportBackup(): Promise<{ path: string; checksum: string }> {
    throw new Error('Not implemented: exportBackup');
  }

  async importBackup(_filePath: string): Promise<void> {
    throw new Error('Not implemented: importBackup');
  }

  private requireNote(noteId: string): Note {
    const note = this.notes.get(noteId);
    if (!note) {
      throw new Error(`Note not found: ${noteId}`);
    }
    return note;
  }

  private generateId(): string {
    return `id_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}
