import { localUuid } from "@/lib/local-uuid";
import type { StudioDesign } from "@/lib/book/studio";
import { saveNarrationAudio } from "@/lib/book/local-draft";
import { withPageNarration } from "./data";
import { checkNarrationLimits } from "./limits";
import { NarrationError } from "./recorder";
import type { PageNarration } from "./types";

export type NarrationClip = { blob: Blob; durationMs: number; mime: string };

type Deps = { save?: (id: string, blob: Blob) => Promise<void>; newId?: () => string };

/**
 * Keeps a page recording: checks the limits, writes the audio to the browser's narration store once,
 * and returns the design with the new entry (the caller commits it, so it is one undo step).
 * The old recording of that page is left in the store until clean-up, so Undo can bring it back.
 * Throws NarrationError (limits) or StorageFullError (device full), both with plain messages.
 */
export async function saveNarrationClip(design: StudioDesign, pageId: string, clip: NarrationClip, deps: Deps = {}): Promise<StudioDesign> {
  if (!design.pages.some((p) => p.id === pageId)) throw new NarrationError("That page is no longer in the book.");
  if (!(clip.durationMs > 0) || clip.blob.size === 0) throw new NarrationError("Nothing was recorded. Check the microphone and try again.");
  const check = checkNarrationLimits(design.narration, pageId, { durationMs: clip.durationMs, bytes: clip.blob.size });
  if (!check.ok) throw new NarrationError(check.message);
  const audioId = (deps.newId ?? (() => localUuid()))();
  await (deps.save ?? saveNarrationAudio)(audioId, clip.blob);
  const entry: PageNarration = { audioId, durationMs: Math.round(clip.durationMs), bytes: clip.blob.size, mime: clip.mime };
  return withPageNarration(design, pageId, entry);
}

/** The design without this page's recording (the audio is cleared later, so Undo still works). */
export const removePageRecording = (design: StudioDesign, pageId: string): StudioDesign => withPageNarration(design, pageId, undefined);
