export type SortMode = 'lastModifiedDesc' | 'alphaAsc' | 'createdAsc' | 'createdDesc';

export type EntryStatus = 'active' | 'edited' | 'deleted';

export interface EntryVersion {
  entryVersionId: string;
  parentEntryId: string;
  noteId: string;
  createdAt: string; // ISO UTC
  text: string;
  status: EntryStatus;
  deletedAt?: string; // ISO UTC when status === 'deleted'
}

export interface Note {
  noteId: string;
  title: string;
  createdAt: string; // ISO UTC
  lastModifiedAt: string; // ISO UTC
  entries: EntryVersion[];
}

export interface SearchResult {
  noteId: string;
  entryVersionId: string;
  entryCreatedAt: string;
  noteTitle: string;
  snippet: string;
}
