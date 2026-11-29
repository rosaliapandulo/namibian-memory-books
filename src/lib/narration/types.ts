/**
 * Read-aloud narration (B3). One recording per book page, kept in the browser only.
 * The design stores this small record; the audio itself lives in IndexedDB under `audioId`.
 */
export type NarrationWordTime = { start: number; end: number };

export type PageNarration = {
  /** Key of the audio Blob in the browser's narration store. */
  audioId: string;
  /** Length of the recording in milliseconds. */
  durationMs: number;
  /** Size of the audio in bytes, so the book total can be checked without opening the audio. */
  bytes: number;
  /** Media type the browser recorded (for example audio/webm;codecs=opus). */
  mime: string;
  /** Hand-timed words (a later "Tap to time" feature). Missing = timed evenly from the length. */
  words?: NarrationWordTime[] | undefined;
};

/** Narration by page id. */
export type NarrationMap = Record<string, PageNarration>;
