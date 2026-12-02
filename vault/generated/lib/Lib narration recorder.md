---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/narration]
path: src/lib/narration/recorder.ts
updated: 2026-11-30
generated: true
---

# recorder.ts

- File: `src/lib/narration/recorder.ts`
- Folder: [[Lib folder narration]]
- Size: 162 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `MIC_BLOCKED` | const | Plain-words problems the person can act on. |
| `MIC_MISSING` | const |  |
| `MIC_BUSY` | const |  |
| `CANNOT_RECORD` | const |  |
| `RECORD_FAILED` | const |  |
| `NarrationError` | class |  |
| `RecordedClip` | type |  |
| `RecorderState` | type |  |
| `StreamLike` | type |  |
| `RecorderLike` | type |  |
| `AnalyserLike` | type |  |
| `AudioContextLike` | type |  |
| `MediaRecorderCtor` | type |  |
| `RecorderEnv` | type | Everything the browser provides, so tests can supply fakes. |
| `MIME_CHOICES` | const | Best recording format this browser knows: Opus in WebM (Chrome, Edge, Firefox), else MP4 (Safari). |
| `pickMime` | function |  |
| `browserEnv` | function |  |
| `canRecord` | const | Can this browser record at all (a microphone API and MediaRecorder)? |
| `micErrorMessage` | function |  |
| `Recorder` | type |  |
| `createRecorder` | function | Records one clip at a time. |

## Imports

### Components
- none

### Lib modules
- [[Lib narration limits]]

## Imported by

### Routes
- none

### Other modules
- [[Component book NarrationSection]]
- [[Lib narration save]]

## Tests

- [[Test components book narration-ui]]
- [[Test lib narration narration]]
- [[Test lib narration recorder]]

Back to [[Lib index]].
