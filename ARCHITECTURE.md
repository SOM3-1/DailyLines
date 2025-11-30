# Daily Lines — Architecture (Bare React Native, Android-first)

## High-level layers
- **UI:** Home (note list/sort), Note screen (entry timeline with ruled background, edit mode), Search, Settings/Backup.
- **State/Domain:** Note and entry stores (domain models + validation for time integrity), editor controller (entry creation/edit rules), theme manager, search index manager.
- **Persistence:** SQLite for primary data (notes, entries, versions), MMKV (or similar) for fast preferences (theme, sort mode), file system for backups/PDF exports. All timestamps stored as ISO UTC strings.

## Data model (initial)
- `Note`: noteId (uuid), title, createdAt (UTC), lastModifiedAt (UTC), entries[] (ordered by createdAt asc).
- `EntryVersion`: entryVersionId (uuid), noteId, createdAt (UTC), text (with markdown-style bullets), status (`active` | `edited` | `deleted`), parentEntryId (for grouping versions), optional deletedAt (UTC).
- `SearchIndexRow`: noteId, entryVersionId, createdAt, textSnippet (derived), title (for cross-note search sorting).

## Mermaid — flow overview
```mermaid
flowchart LR
  subgraph UI[UI Layer]
    H[Home List & Sort]
    N[Note Timeline + Editor]
    S[Search]
    B[Backup/Export]
  end

  subgraph Domain[State & Domain]
    Store[Notes & Entries Store]
    Editor[Editor Controller\n(timestamp + version rules)]
    Theme[Theme/Prefs]
    Index[Search Index Manager]
  end

  subgraph Persistence[Persistence]
    DB[(SQLite DB)]
    Prefs[(MMKV / fast prefs)]
    Files[(Backup + PDF output)]
  end

  H --> Store
  N --> Editor
  Editor --> Store
  Store --> DB
  Index --> DB
  S --> Index
  Theme <--> Prefs
  B --> Files
  DB --> B
  Files --> Store
```

## Key flows (v1)
- **New note:** UI → Store creates note with `createdAt`/`lastModifiedAt` (UTC) → DB persist → Home resorts by `lastModifiedAt`.
- **New entry:** Explicit user action triggers Editor → timestamp captured immediately (UTC) → Store appends new `EntryVersion` (status `active`) → DB persist → Home updates `lastModifiedAt`.
- **Edit entry:** User enters edit mode → Editor duplicates text into new `EntryVersion` (status `active`), marks prior version `edited` (struck through) → DB append only → timeline keeps chronological order.
- **Delete entry:** Edit mode action marks prior `EntryVersion` status `deleted`, optional `deletedAt`, no removal.
- **Search:** Search screen queries `Index` (populated from DB) for title + entry text, sorted by entry `createdAt` desc → tap scrolls to entry in Note screen.
- **Backup/Import:** Export: DB → JSON payload with checksum/signature → file system. Import: validate checksum → replace DB contents atomically. JSON export is read-only (no import from manual edits).
- **PDF export:** DB → textual render with timestamps; strike-through represented via supported format or prefixed `(deleted)/(edited)`.

## Performance considerations
- Use FlatList/SectionList with virtualization for long timelines; ruled background rendered via lightweight background component (not stored).
- Autosave triggers on idle (500–1000ms), app background, and navigation away from note.
- Timestamps derived only at entry creation/edit time; never mutated later; detect large clock jumps to optionally log.
