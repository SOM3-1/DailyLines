# Daily Lines — Product Requirements

This document captures the v1 requirements for the Daily Lines ruled-notebook React Native app.

## R1. Application Overview
- R1.1 The application is a ruled-notebook style note-taking app implemented in React Native.
- R1.2 The app stores all data locally on the device; no cloud sync or server is used in v1.
- R1.3 A “Note” is a container for multiple “Entries,” each with timestamps, text, and history.
- R1.4 The app emphasizes accurate timestamps, version integrity, realistic notebook visuals, accessibility, and long-term use.
- R1.5 All timestamping rules, entry creation rules, and edit history rules must prioritize truthfulness of recorded time.

## R2. Note Management Requirements
- R2.1 Users must be able to create a new note at any time.
- R2.2 Notes must have a title that users can rename.
- R2.3 Users must be able to delete a note.
- R2.4 Deleted notes should move to an Archive or Trash area (optional for v1 but must be architecturally ready).
- R2.5 Notes must internally store: noteId, title, createdAt (UTC), lastModifiedAt, list of entries[].
- R2.6 Notes on the home screen sort by lastModifiedAt descending by default.
- R2.7 Additional sort modes: alphabetical (ascending), createdAt ascending, createdAt descending.
- R2.8 The home screen must show: note title, last modified time, optional preview of first entry line.

## R3. Entry Creation Requirements
- R3.1 Users must explicitly trigger creation of a new entry (primary mechanism).
- R3.2 A new entry is created only with a deliberate user action such as a “New Entry” button or a double-enter shortcut.
- R3.3 Automatic timestamps must be applied at the moment of entry creation.
- R3.4 Timestamp format must include: weekday, month name, day, year, and time with no seconds (example: “[Sat, Nov 29, 2025, 3:42 PM]”).
- R3.5 createdAt must be stored as an ISO 8601 UTC string.
- R3.6 User’s local timezone must only affect the displayed format, not the stored timestamp.
- R3.7 After a new entry is created, the cursor must be positioned after the timestamp for typing.
- R3.8 An entry continues until the user initiates another entry creation action.
- R3.9 Partial pauses or slow typing within an entry do not generate new timestamps.
- R3.10 Entries must accept multiline text, paragraphs, and any natural text structure.
- R3.11 Blank lines inside entries must be preserved exactly as the user typed.
- R3.12 No attempt is made to infer new entries from pauses, duration, or time gaps.
- R3.13 Speech-to-text input must also create one entry whose timestamp is when recording begins.

## R4. Entry Editing and History Requirements
- R4.1 Editing an existing entry must never overwrite the original entry.
- R4.2 When a user edits an entry, the original version must remain visible and immutable.
- R4.3 Edited entries must be visually struck through to indicate they are outdated.
- R4.4 A new entry representing the edited content must be created directly beneath the old entry.
- R4.5 The new entry receives a new timestamp representing the edit time.
- R4.6 Entry versions must remain in chronological order based on timestamps.
- R4.7 If only part of the entry text is changed, the entire old entry must still be struck through.
- R4.8 The app must not attempt partial diffing or per-line strike-through; entire entry-level versioning is used.
- R4.9 If an entry is deleted, it must be struck through instead of removed.
- R4.10 Deletions may optionally store deletedAt timestamp.
- R4.11 Users must not be able to modify timestamps manually.
- R4.12 Users must enter a specific “Edit Mode” to modify old entries to avoid accidental edits.
- R4.13 Undo is available only within the active typing session and does not affect saved version history.
- R4.14 Version collapse must be supported: older versions can be hidden behind a toggle for cleaner view.

## R5. Entry Formatting Requirements (Bullets, Numbering, Paragraphs)
- R5.1 Entries must support bulleted lists.
- R5.2 Entries must support numbered lists.
- R5.3 Bullets can be activated via toolbar button or by typing “* ” or “- ” followed by space.
- R5.4 Numbered lists activate when user types a pattern like “1. ”.
- R5.5 When pressing Enter within a bullet or number list, the next line must automatically become a new list item.
- R5.6 Pressing Enter on an empty list item must exit list mode and produce a blank non-list line.
- R5.7 Numbered lists must auto-renumber when items are inserted or removed.
- R5.8 Lists must stay within a single entry and must not produce new entries unless explicitly requested.
- R5.9 Bullet indentation must be horizontal only and not affect line spacing.
- R5.10 Wrapped text from bullets must maintain correct indent alignment.
- R5.11 Markdown-style list markers must be preserved in stored text.

## R6. Text Input Requirements (Keyboard, Stylus, Voice)
- R6.1 The app must support system keyboard input for all text entry.
- R6.2 The app must support stylus input via handwriting-to-text (Samsung S Pen or similar).
- R6.3 Stylus strokes are not stored as ink; only converted text is stored.
- R6.4 The app must support voice-to-text live dictation.
- R6.5 Voice dictation must append text into the active entry.
- R6.6 The timestamp for voice-created entries must be when dictation starts.
- R6.7 Text fields must honor system font size accessibility settings.
- R6.8 Text fields must honor system bold-text accessibility mode.
- R6.9 Icons and UI controls must scale proportionally with font settings.

## R7. UI and User Experience (UX) Requirements
- R7.1 The app must visually resemble a ruled notebook.
- R7.2 Ruled lines must appear behind text across the entire scrollable area.
- R7.3 Ruled lines must adapt dynamically to text line-height and font scaling.
- R7.4 Ruled lines must render infinitely as the user scrolls.
- R7.5 Optional left margin line (like real notebook) may exist as a setting.
- R7.6 Date separators must appear automatically when entries span multiple calendar days.
- R7.7 The editor must position timestamps at left margin with consistent spacing.
- R7.8 The timestamp must be styled with smaller, dimmer text than main content.
- R7.9 The main note screen must support both phone and tablet layouts.
- R7.10 Tablet layout must use wider margins and optional two-pane view.
- R7.11 The user must be able to scroll smoothly through notes containing thousands of entries.
- R7.12 Tap on search result must open the note and scroll to the exact entry.
- R7.13 Editing must be deliberate and require explicit mode-switching.
- R7.14 Entry versions must visually group together with clear hierarchical structure.

## R8. Theming Requirements
- R8.1 The app must support Light Theme.
- R8.2 The app must support Dark Theme.
- R8.3 Theme affects: background color, ruled line color, text color, timestamp color, UI controls.
- R8.4 Dark theme must use low-glare backgrounds (not pure black unless optional).
- R8.5 Light theme must use soft white or cream backgrounds.
- R8.6 Icons must adapt color based on theme.
- R8.7 Themed ruled lines must remain subtle and non-distracting.
- R8.8 Switching themes must not affect stored content.

## R9. Search Requirements
- R9.1 Search must operate across all notes and entries.
- R9.2 Search must match title, entry text, and list items.
- R9.3 Search results must list: note title, entry timestamp, snippet of the matching text.
- R9.4 Results must be sorted by entry timestamp descending.
- R9.5 Tapping a search result must open the note and scroll to the matching entry.
- R9.6 Search must remain performant with large text datasets.

## R10. Sorting Requirements
- R10.1 Notes default to sorting by lastModifiedAt descending.
- R10.2 Users can choose alphabetical sorting.
- R10.3 Users may sort notes by createdAt ascending or descending.
- R10.4 Entries inside a note must always sort by createdAt ascending (timeline order).
- R10.5 Versioned entries must still appear in order by timestamp, even when edits occur.

## R11. Storage Layer Requirements (React Native)
- R11.1 The app must store all data locally using SQLite, MMKV, or WatermelonDB.
- R11.2 Data integrity must be maintained even after app crashes.
- R11.3 Autosave must trigger after typing inactivity (~500–1000ms).
- R11.4 Autosave must trigger when the app moves to background.
- R11.5 Autosave must trigger when navigating away from the note.
- R11.6 Storage must support long-term usage with thousands of entries.
- R11.7 All timestamps must be stored as ISO UTC.
- R11.8 Ruled-line rendering metadata must not be stored in the database; visual only.
- R11.9 Storage must fully preserve all versions of entries.
- R11.10 Editing must append new entries, not overwrite existing data.

## R12. Backup and Import Requirements
- R12.1 The app must provide a full backup feature exporting notes and entries.
- R12.2 Backup files must contain all note data, entry versions, timestamps, and deletions.
- R12.3 Backup files must include a checksum or signature to prevent tampering.
- R12.4 On import, the checksum must be validated.
- R12.5 If checksum does not match, the backup must be rejected.
- R12.6 JSON export must be available but must be read-only and not importable.
- R12.7 Users must not restore from a manually edited JSON file.
- R12.8 Users must be informed if a backup is corrupted or modified.
- R12.9 Importing a valid backup must fully overwrite existing app data.

## R13. PDF Export Requirements
- R13.1 PDF export must produce plain text with timestamps.
- R13.2 Ruled lines should not be included in v1 export.
- R13.3 Bullet lists must export as plain characters (* or 1.).
- R13.4 Struck-through entries must export as struck-through text if the format supports it; if not, prefix with “(deleted)” or “(edited)”.
- R13.5 Export must preserve relative ordering of entries.
- R13.6 Export must respect the user’s local time formatting.
- R13.7 Export must handle large notes efficiently.

## R14. Performance Requirements
- R14.1 Scrolling must remain smooth for long notes.
- R14.2 Virtualized rendering must be used for large entry sets.
- R14.3 Search must remain responsive even with thousands of entries.
- R14.4 Ruled-line background rendering must not cause lag.
- R14.5 App startup must be fast even with large datasets.
- R14.6 Text rendering must remain smooth under accessibility scaling.

## R15. Time Integrity Requirements
- R15.1 Timestamp must be assigned at entry-creation time only.
- R15.2 Timestamp must never be changed after the entry is created.
- R15.3 System clock changes must not retroactively affect old entries.
- R15.4 Large system time jumps must be detected and optionally logged.
- R15.5 Long pauses in typing must not create new timestamps.
- R15.6 Only explicit user action (“New Entry”) triggers timestamp creation.

## R16. Security Requirements
- R16.1 All device data must be stored in secure device storage.
- R16.2 User may optionally enable PIN/biometric lock for the app (v2).
- R16.3 Backup files must be signed to validate authenticity.
- R16.4 Modified backups must be rejected without partial import.
- R16.5 The app must not expose internal database files outside secure directories.

## R17. Non-Functional Requirements
- R17.1 The app must remain fully functional offline.
- R17.2 No server dependency must exist in v1.
- R17.3 UI responsiveness must be maintained regardless of note size.
- R17.4 The UI must adapt to screen rotation.
- R17.5 Tablet UI must support larger workspace and stylus use.
- R17.6 The app must be stable during theme switches.
- R17.7 All features must behave consistently across Android and iOS.
- R17.8 All UI text must be readable under system accessibility scaling.
