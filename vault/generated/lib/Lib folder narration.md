---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/narration/
updated: 2026-11-29
generated: true
---

# Lib folder: narration

- Folder: `src/lib/narration/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib narration data]] | Exports sanitiseNarration, cleanNarration, narrationAudioIds, withPageNarration, ... | 5 | 3 |
| [[Lib narration highlight]] | Exports HIGHLIGHT_NAME, createHighlighter, rangeIn | 1 | 0 |
| [[Lib narration limits]] | Exports MAX_PAGE_NARRATION_MS, MAX_BOOK_NARRATION_BYTES, PAGE_TOO_LONG_MESSAGE, BOOK_TOO_BIG_MESSAGE, ... | 3 | 1 |
| [[Lib narration player]] | Exports AudioLike, PlayerEnv, AUDIO_MISSING, AUDIO_BLOCKED, ... | 2 | 0 |
| [[Lib narration recorder]] | Exports MIC_BLOCKED, MIC_MISSING, MIC_BUSY, CANNOT_RECORD, ... | 2 | 3 |
| [[Lib narration save]] | Exports NarrationClip, saveNarrationClip, removePageRecording | 1 | 1 |
| [[Lib narration timing]] | Exports evenWordTimes, wordIndexAt, timesFor | 1 | 1 |
| [[Lib narration types]] | Read-aloud narration (B3). | 6 | 0 |
| [[Lib narration words]] | Exports PageWord, readableFrames, pageStory, wordsOf, ... | 3 | 0 |

## Tests in this folder

- [[Test lib narration narration]]
- [[Test lib narration recorder]]

Back to [[Lib index]].
