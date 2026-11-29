# Read-aloud narration (B3)

A parent or grandparent records their voice, page by page, for a children's book. In the flip-book preview a "Read to me" button plays the recording of the page in view and marks the word being read. Narration is for children's books only (kind "children").

## Data
`StudioDesign.narration` is a map from page id to `{ audioId, durationMs, bytes, mime, words? }` (`src/lib/narration/types.ts`). The audio itself is a Blob in the browser's IndexedDB, in a store named `narration` (database `memory-books`, version 3), keyed by `audioId`.

- Old drafts open unchanged: version 3 only adds the empty store, and a design with no `narration` field is untouched.
- A recording is written once, when it is made (`saveNarrationClip` in `src/lib/narration/save.ts`). Autosave never rewrites audio, only the small design record.
- Delete and re-record only change the design (one undo step). The old audio stays until clean-up, so Undo brings it back.
- Clean-up (`pruneUnusedAudio`) removes audio that no saved book refers to. It runs when the app opens and inside "delete a saved book", which removes that book's recordings (a recording another book still uses is kept).
- `normalizeStudio` drops a recording whose page is gone or that cannot be read, and says so in `issues`.
- Local drafts are never duplicated by the app (only account books are, and those carry no audio), so there is no copy flow to extend. If a copy is ever added, it can share audio ids: clean-up counts every book that uses an id.
- When a book is saved to the account for ordering, the design is sent without the `narration` field (`withoutNarration`). The audio is never uploaded in this version.

## Limits
- 3 minutes per page. Recording stops by itself at the limit and the clip is kept, with a plain note.
- 40 MB of recordings per book (each entry stores its size, so the total needs no audio read). A recording that would pass the limit is refused with a plain message.
- A full device gives the usual storage-full message (`StorageFullError`), because narration writes go through the same transaction handling as photos.

## Privacy
The recording is the customer's private voice. It stays in this browser, is not printed, is not part of the print file, and is not uploaded. Recording starts only when Record is pressed. The microphone is released when the recording ends or is cancelled.

## Recording (`src/lib/narration/recorder.ts`)
MediaRecorder, preferring `audio/webm;codecs=opus` and falling back to `audio/webm`, `audio/mp4` (Safari) and `audio/ogg;codecs=opus`. Feature detected: where the browser cannot record, the section says so and Record is disabled, but existing recordings still play. A level meter reads an AnalyserNode. The state is shown as text ("Recording 0:07") with an icon, not only colour. Plain messages for a blocked microphone ("The microphone is blocked. Allow it in the address bar and try again."), no microphone, a busy microphone and an unsupported browser. Everything the browser provides is injected, so tests use a fake.

## Word timing (`src/lib/narration/timing.ts`)
Even timing: the recording's length is shared between the words of the page in proportion to their number of characters. It does not listen to the audio, so it drifts when the reader pauses. If hand timings (`words`) exist and match the number of words, they win. A "Tap to time" refinement (tap each word while the recording plays) is a later improvement and is not built.

## Playback
`ReadToMe.tsx` in the flip-book controls, shown when the book has any recording. It plays the pages in view (one page, or the two of a spread, left then right), starts only from a button press or Space on the book (browser policy: never automatic), pauses and continues, and stops when the page changes. Words are marked in the page as already drawn, with no re-flow and no change to `FlowedFrame`: the browser's Custom Highlight API marks the exact word (`::highlight(narration-word)` in `styles.css`). Where that API is missing (older browsers) the whole line being read is marked instead. The mark does not animate, so reduced motion needs nothing special. Buttons are 44 px with the normal focus ring; the page text size and contrast settings from the Display menu apply because the pages are the same pages. The highlighter finds the drawn frame by matching its lines, so it needs the frame to be drawn (pages far from the reader's place are drawn blank until near).

## Editor
`NarrationSection.tsx`, in the Text panel, children's books only. Lists every page with its story and "Not recorded" or "0:12 recorded"; Record, Play, Re-record and Delete per page; the "Read-aloud narration" outline from `task-outlines.ts`.

## Browser support
Recording: Chrome, Edge, Firefox (webm/opus) and Safari 14.1+ (mp4), on https or localhost. Word marking: Chrome and Edge 105+, Safari 17.2+, Firefox 140+; line marking elsewhere.

## What sharing needs later
A shared online view must upload the audio (private storage, owner consent, a share link that can be turned off), play it through the same `ReadToMe` (it takes a `loadAudio` function, so a shared view can supply one that fetches from the server), delete audio when the book or share is deleted, and cover consent for a child's voice if one is recorded. Pre-flight does not mention narration, because it never reaches the printer.

## Tested and not tested
Unit tests cover data, limits, quota messages, timing, the fake recorder, the section and the Read to me control. In a real browser, a generated 5 second tone was stored through the same save function the recorder uses, and the section, Play, preview Read to me with word marking, stopping on a page turn, reload and book deletion were checked. Real microphone recording was not tested end to end.
