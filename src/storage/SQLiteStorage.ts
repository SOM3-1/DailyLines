import SQLite, { ResultSet, SQLiteDatabase } from 'react-native-sqlite-storage';
import { EntryVersion, Note, SearchResult, SortMode } from '../types';
import { StorageAdapter } from './StorageAdapter';

SQLite.enablePromise(true);

const DB_NAME = 'dailylines.db';
const DB_VERSION = '1.0';

export class SQLiteStorageAdapter implements StorageAdapter {
  private db: SQLiteDatabase | null = null;

  async bootstrap(): Promise<void> {
    this.db = await SQLite.openDatabase({ name: DB_NAME, location: 'default' });
    await this.db.executeSql(
      `CREATE TABLE IF NOT EXISTS notes (
        noteId TEXT PRIMARY KEY,
        title TEXT,
        createdAt TEXT,
        lastModifiedAt TEXT
      );`,
    );
    await this.db.executeSql(
      `CREATE TABLE IF NOT EXISTS entry_versions (
        entryVersionId TEXT PRIMARY KEY,
        parentEntryId TEXT,
        noteId TEXT,
        createdAt TEXT,
        text TEXT,
        status TEXT,
        deletedAt TEXT,
        FOREIGN KEY(noteId) REFERENCES notes(noteId)
      );`,
    );
  }

  async createNote(title: string): Promise<Note> {
    const now = new Date().toISOString();
    const noteId = this.generateId();
    await this.ensureDb();
    await this.db!.executeSql(
      `INSERT INTO notes (noteId, title, createdAt, lastModifiedAt) VALUES (?, ?, ?, ?);`,
      [noteId, title, now, now],
    );
    return { noteId, title, createdAt: now, lastModifiedAt: now, entries: [] };
  }

  async renameNote(noteId: string, title: string): Promise<Note> {
    await this.ensureDb();
    await this.db!.executeSql(`UPDATE notes SET title = ? WHERE noteId = ?;`, [title, noteId]);
    const note = await this.getNote(noteId);
    if (!note) throw new Error('Note not found');
    return note;
  }

  async deleteNote(noteId: string): Promise<void> {
    await this.ensureDb();
    await this.db!.executeSql(`DELETE FROM entry_versions WHERE noteId = ?;`, [noteId]);
    await this.db!.executeSql(`DELETE FROM notes WHERE noteId = ?;`, [noteId]);
  }

  async upsertNote(note: Note): Promise<void> {
    await this.ensureDb();
    await this.db!.executeSql(
      `INSERT OR REPLACE INTO notes (noteId, title, createdAt, lastModifiedAt) VALUES (?, ?, ?, ?);`,
      [note.noteId, note.title, note.createdAt, note.lastModifiedAt],
    );
    // entries are managed separately
  }

  async listNotes(sortMode: SortMode): Promise<Note[]> {
    await this.ensureDb();
    const order = this.sortClause(sortMode);
    const [res] = await this.db!.executeSql(`SELECT * FROM notes ORDER BY ${order};`);
    const notes = this.mapNotes(res);
    return Promise.all(notes.map(n => this.getNote(n.noteId) as Promise<Note>)).then(arr =>
      arr.filter(Boolean) as Note[],
    );
  }

  async getNote(noteId: string): Promise<Note | null> {
    await this.ensureDb();
    const [noteRes] = await this.db!.executeSql(`SELECT * FROM notes WHERE noteId = ? LIMIT 1;`, [
      noteId,
    ]);
    if (noteRes.rows.length === 0) return null;
    const row = noteRes.rows.item(0);
    const noteBase: Note = {
      noteId: row.noteId,
      title: row.title,
      createdAt: row.createdAt,
      lastModifiedAt: row.lastModifiedAt,
      entries: [],
    };
    const [entriesRes] = await this.db!.executeSql(
      `SELECT * FROM entry_versions WHERE noteId = ? ORDER BY createdAt ASC;`,
      [noteId],
    );
    const entries: EntryVersion[] = [];
    for (let i = 0; i < entriesRes.rows.length; i++) {
      const e = entriesRes.rows.item(i);
      entries.push({
        entryVersionId: e.entryVersionId,
        parentEntryId: e.parentEntryId,
        noteId: e.noteId,
        createdAt: e.createdAt,
        text: e.text,
        status: e.status,
        deletedAt: e.deletedAt ?? undefined,
      });
    }
    return { ...noteBase, entries };
  }

  async appendEntryVersion(noteId: string, version: EntryVersion): Promise<void> {
    await this.ensureDb();
    await this.db!.executeSql(
      `INSERT INTO entry_versions (entryVersionId, parentEntryId, noteId, createdAt, text, status, deletedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        version.entryVersionId,
        version.parentEntryId,
        noteId,
        version.createdAt,
        version.text,
        version.status,
        version.deletedAt ?? null,
      ],
    );
    await this.db!.executeSql(`UPDATE notes SET lastModifiedAt = ? WHERE noteId = ?;`, [
      version.createdAt,
      noteId,
    ]);
  }

  async markEntryVersionStatus(
    entryVersionId: string,
    status: EntryVersion['status'],
    deletedAt?: string,
  ): Promise<void> {
    await this.ensureDb();
    await this.db!.executeSql(
      `UPDATE entry_versions SET status = ?, deletedAt = ? WHERE entryVersionId = ?;`,
      [status, deletedAt ?? null, entryVersionId],
    );
  }

  async search(query: string): Promise<SearchResult[]> {
    await this.ensureDb();
    const q = `%${query.toLowerCase()}%`;
    const [res] = await this.db!.executeSql(
      `SELECT ev.entryVersionId, ev.noteId, ev.createdAt as entryCreatedAt, ev.text, n.title as noteTitle
       FROM entry_versions ev
       JOIN notes n ON n.noteId = ev.noteId
       WHERE LOWER(ev.text) LIKE ? OR LOWER(n.title) LIKE ?
       ORDER BY ev.createdAt DESC;`,
      [q, q],
    );
    const results: SearchResult[] = [];
    for (let i = 0; i < res.rows.length; i++) {
      const r = res.rows.item(i);
      results.push({
        noteId: r.noteId,
        entryVersionId: r.entryVersionId,
        entryCreatedAt: r.entryCreatedAt,
        noteTitle: r.noteTitle,
        snippet: r.text.slice(0, 140),
      });
    }
    return results;
  }

  async exportBackup(): Promise<{ path: string; checksum: string }> {
    throw new Error('Not implemented: exportBackup');
  }

  async importBackup(_filePath: string): Promise<void> {
    throw new Error('Not implemented: importBackup');
  }

  private sortClause(mode: SortMode): string {
    switch (mode) {
      case 'alphaAsc':
        return 'title COLLATE NOCASE ASC';
      case 'createdAsc':
        return 'createdAt ASC';
      case 'createdDesc':
        return 'createdAt DESC';
      case 'lastModifiedDesc':
      default:
        return 'lastModifiedAt DESC';
    }
  }

  private mapNotes(res: ResultSet): Note[] {
    const notes: Note[] = [];
    for (let i = 0; i < res.rows.length; i++) {
      const row = res.rows.item(i);
      notes.push({
        noteId: row.noteId,
        title: row.title,
        createdAt: row.createdAt,
        lastModifiedAt: row.lastModifiedAt,
        entries: [],
      });
    }
    return notes;
  }

  private generateId(): string {
    return `id_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  private async ensureDb(): Promise<void> {
    if (!this.db) {
      await this.bootstrap();
    }
  }
}
