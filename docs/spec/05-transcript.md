# 05 — Transcript

[Index](../SPEC.md) · Prev: [04 — Timeline](04-timeline.md) · Next:
[06 — Playback and skip](06-playback.md)

**Files:** `src/renderer/src/components/Transcript.tsx`,
`src/shared/transcript.ts`, `src/shared/transcriptSearch.ts`,
`src/shared/transcriptExport.ts`,
`src/renderer/src/components/TranscriptExportDialog.tsx`,
`src/renderer/src/selection.ts`, `src/main/export.ts`.
**Tests:** `test/core.test.ts`, `test/selection.test.ts`,
`test/transcriptTools.test.ts`.

## Stories

### Story 18 — Word seeking and exact active word

**Status:** Fix now · **Priority:** P0

As a user, I want clicking a word to seek to it and the active highlight to be
the word under the playhead, not the previous one.

- Click seeks to `word.start` and selects the word.
- `findActiveWord(words, time)` returns the word containing the time.
- Selecting a mark highlights its first word, not the preceding word.
- A pause is represented by its chip, not by highlighting a spoken word.
- The pause chip shows the final cut duration (or `—` when the pause is not cut);
  its tooltip includes the original pause and the cut duration.

### Story 19 — Selection sync with the defect list

**Status:** Fix now · **Priority:** P0

As a user, I want clicking a marked word in the transcript to select and scroll
to the matching item in the right defect list.

- Clicking a word with a defect sets `activeDefectId` and seeks.
- Clicking a plain word without a defect only seeks/selects it and clears the
  active card.
- A word covered only by a minimum-duration candidate reveals that candidate
  (story 46) and switches the filter to «все».
- The list scrolls the active item into view (`scrollIntoView`).
- Selecting an item in the list selects/highlights the matching word(s) in the
  transcript.
- A deleted card focused from the transcript switches the type filter to
  «все», so the thin card is visible. If `showDismissed` is off, deleted cards
  stay hidden by the user's choice.
- Logical groups and automatic groups work the same way.

### Story 20 — Follow mode

**Status:** Done · **Priority:** P1

As a user, I want the transcript to follow the playing word, with a manual
free-scroll mode.

- Follow centers the active segment.
- Manual scrolling turns follow off.
- The button label reflects the state.

### Story 21 — Only with defects

**Status:** Done · **Priority:** P1

As a user, I want to show only segments that contain defects.

- Keeps segments with a defect word or a pause chip.
- Empty state explains whether there are no defects or no speech.
- The display-only type filter narrows which defects count while this mode is
  on ([story 55](13-defect-panel.md)).

### Story 22 — Sentence pause rows

**Status:** Next · **Priority:** P1

As a user, I want long pauses after a sentence to get their own row with the
duration, while ordinary long pauses are not specially highlighted.

- At least 2.5 s and `endsSentence(previousWord)`.
- Row shows the duration (e.g. "5.2 c · пауза после фразы").
- Not a defect, not a mark, not exported as a defect.
- Ordinary long pauses inside a sentence get no special row.
- 5–15 s pauses remain readable and virtualized.

### Story 23 — Dim items skipped by fast-forward

**Status:** Next · **Priority:** P1

As a user, I want items skipped by fast-forward to look disabled/dimmed in the
transcript and defect list.

- Words and pause chips inside skip intervals get a dimmed/disabled style.
- The defect panel itself is not dimmed; cards stay interactive in skip mode.
- Every non-deleted item is dimmed when it is skipped.
- Turning fast-forward off restores normal style.
- Visual only; confirmation state is not mutated.

### Story 24 — Partial transcript visibility

**Status:** Done (verify) · **Priority:** P1

As a user, I want finished chunks to appear while the rest is still being
analyzed.

- After each chunk, transcript + peaks update.
- User can seek, click, mark and review during the job.
- Later partials keep marks, bookmarks, notes, cut overrides, confirmed/dismissed ids.
- First partial resets automatic confirmation state (invariant 11).
- "partial" badge stays until the final transcript.

### Story 57 — Transcript search and text export

**Status:** Done · **Priority:** P1

As a user, I want to find words in the transcript and save it as plain text
with or without timecodes, keeping the phrase breaks of the transcript view.

- The search field is hidden by default and appears like a browser/VS Code
  find bar: Ctrl/Cmd+F or the magnifier button immediately before «Следовать»
  opens it and focuses the input; Escape, the close button or the magnifier
  button closes it and clears the query.
- Search matches within the visible phrases (respecting «только с дефектами»).
  Matching is case-insensitive, ignores punctuation and treats ё as е; a single
  token may match inside a word and several tokens match consecutive words of
  one phrase. Matches never span a phrase boundary.
- All matched words are highlighted, the current match is stronger, Enter /
  Shift+Enter or the previous/next buttons wrap through matches and scroll
  the phrase into view. Search state is UI-only and does not enter project
  state or history.
- The **«Выгрузить»** button replaces Copy and opens a small modal with a file
  name input and a «Выгрузить с тайм-кодами» checkbox (off by default). The
  default name is `<transcript>_<video file stem>` where `<transcript>` is the
  localized word «транскрипт»/«transcript» and the video extension is dropped.
- Submitting opens a save dialog and writes `.txt`. The file always keeps the
  phrase segmentation and line breaks of the transcript view: one phrase per
  line, with the same word spacing, one trailing newline.
- With the checkbox on, each line starts with the phrase start in square
  brackets (`[m:ss] `, or `[h:mm:ss] `), using `formatTimecode`; otherwise
  lines contain only phrase text. Pause chips and gap rows are not exported.
- Cancelling the modal or the save dialog writes nothing.

## Acceptance criteria

### Story 18

- [ ] Click seeks to the word start.
- [ ] The active word is exactly the word under the playhead.
- [ ] Selecting a mark highlights its first word.
- [ ] No previous-word highlight for a filler/mark selection.
- [ ] Pause chips are used for pauses.
- [ ] The pause chip shows the cut duration, or `—` when it is not cut.
- [ ] Regression: `findActiveWord(words, defect.start + ε)` returns the first
      defect word.

### Story 19

- [ ] Clicking a marked word selects its defect in the list.
- [ ] The list scrolls the active item into view.
- [ ] Selecting a list item highlights the matching transcript word(s).
- [ ] Hidden-by-filter items are revealed or the filter is adjusted.
- [ ] A word covered only by a deleted card focuses its thin card.
- [ ] A word covered only by a minimum-duration candidate focuses its card.
- [ ] Clicking a plain word only seeks and clears the active card.
- [ ] Logical/automatic groups sync correctly.
- [ ] Pause defects sync with their chip.

### Story 20

- [ ] Follow centers the active segment.
- [ ] Scrolling turns follow off.
- [ ] The label reflects the state.
- [ ] Follow does not fight manual panning.

### Story 21

- [ ] Segments with a defect word or pause chip remain.
- [ ] Other segments disappear.
- [ ] Turning it off restores the transcript.
- [ ] The empty state distinguishes no defects from no speech.

### Story 22

- [ ] Sentence-boundary silence ≥ 2.5 s creates a row.
- [ ] The row shows the duration.
- [ ] It is not a defect/mark/export item.
- [ ] Ordinary long pauses get no special row.
- [ ] Long rows do not break virtualization or scrolling.

### Story 23

- [ ] Words and pause chips inside skip intervals are dimmed.
- [ ] The defect panel is not dimmed in skip mode.
- [ ] Deleted items are not dimmed as skipped.
- [ ] Disabling skip restores normal style.
- [ ] No review mutation from styling.

### Story 24

- [ ] Partial transcript and peaks appear after each chunk.
- [ ] Review/seek/mark works during the job.
- [ ] Later partials preserve local edits for the visible prefix.
- [ ] First partial resets automatic confirmation state.
- [ ] Partial badge is visible until done.

### Story 57

- [ ] Search is case-insensitive, ignores punctuation and matches ё as е.
- [ ] Partial-word and multi-word within-phrase matches work; matches do not
      cross phrases.
- [ ] The search field is hidden until Ctrl/Cmd+F or the magnifier button
      before «Следовать»; Escape/close hides it and clears the query.
- [ ] The toolbar shows match count; previous/next wrap, highlight the current
      match and scroll its phrase into view.
- [ ] Search respects «только с дефектами»; clearing restores normal view.
- [ ] «Выгрузить» opens a small modal with the default file name
      `<transcript>_<video stem>` and the timestamps checkbox unchecked.
- [ ] Both export variants keep one phrase per line identical to the transcript
      view segmentation.
- [ ] With the checkbox on, each line gets its phrase start timecode; off, the
      file has no timecodes.
- [ ] The save dialog uses the entered name with `.txt`; cancel writes
      nothing.

## Verification

- `test/core.test.ts` covers active word and segments.
- `test/selection.test.ts` covers selection-to-defect mapping.
- `test/transcriptTools.test.ts` covers transcript search and text export.
- Partial transcript behaviour needs a macOS run with a real job.