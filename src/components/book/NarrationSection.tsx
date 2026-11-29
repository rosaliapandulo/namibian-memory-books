import { useCallback, useEffect, useRef, useState } from "react";
import { Circle, Mic, Pause, Play, RotateCcw, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollapsibleSection } from "./CollapsibleSection";
import { TaskOutline } from "./TaskOutline";
import type { StudioDesign } from "@/lib/book/studio";
import { loadNarrationAudio } from "@/lib/book/local-draft";
import { resolveKind } from "@/lib/book/trims";
import { StorageFullError } from "@/lib/book/storage-quota";
import { formatDuration, MAX_PAGE_NARRATION_MS, narrationBytes, MAX_BOOK_NARRATION_BYTES } from "@/lib/narration/limits";
import { canRecord, createRecorder, NarrationError, type RecordedClip, type Recorder, type RecorderEnv } from "@/lib/narration/recorder";
import { createNarrationPlayer, type NarrationPlayer } from "@/lib/narration/player";
import { removePageRecording, saveNarrationClip } from "@/lib/narration/save";
import { pageStory } from "@/lib/narration/words";
import { cn } from "@/lib/utils";

type Props = {
  design: StudioDesign;
  /** Current design, read when a recording finishes (the person may have edited meanwhile). */
  getDesign: () => StudioDesign;
  commit: (next: StudioDesign) => void;
  /** For tests: the browser pieces the recorder uses, and the audio player. */
  env?: RecorderEnv;
  createPlayer?: () => NarrationPlayer;
  /** For tests: where a finished clip is kept. */
  keepClip?: typeof saveNarrationClip;
};

const preview = (text: string) => (text.length > 90 ? `${text.slice(0, 90).trimEnd()}…` : text);

/**
 * "Read-aloud narration" in the Text panel, for children's books only. Lists every page with its story and whether a
 * recording exists, and lets the person record, play, re-record and delete it. Recording starts only when Record is pressed.
 * The audio stays in this browser (IndexedDB) and is never printed or uploaded.
 */
export function NarrationSection({ design, getDesign, commit, env, createPlayer, keepClip = saveNarrationClip }: Props) {
  const [recording, setRecording] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const [error, setError] = useState<{ pageId: string; message: string } | null>(null);
  const [note, setNote] = useState("");
  const recorderRef = useRef<Recorder | null>(null);
  const playerRef = useRef<NarrationPlayer | null>(null);
  const supported = canRecord(env);

  const keep = useCallback(async (pageId: string, clip: RecordedClip) => {
    try {
      const next = await keepClip(getDesign(), pageId, clip);
      commit(next);
      setNote(clip.stoppedByLimit ? "Recording stopped at 3 minutes, the limit for one page. It was kept." : "");
    } catch (e) {
      setError({ pageId, message: e instanceof NarrationError || e instanceof StorageFullError ? e.message : "The recording could not be saved. Please try again." });
    }
  }, [commit, getDesign, keepClip]);

  /* Only a visible tick: the level and the time are read from the recorder while it runs. */
  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => { setLevel(recorderRef.current?.level() ?? 0); setElapsed(recorderRef.current?.elapsed() ?? 0); }, 100);
    return () => window.clearInterval(id);
  }, [recording]);
  useEffect(() => () => { recorderRef.current?.cancel(); playerRef.current?.stop(); }, []);

  if (resolveKind(design.sizeId, design.kind) !== "children") return null;

  const player = () => (playerRef.current ??= createPlayer ? createPlayer() : createNarrationPlayer({ loadAudio: loadNarrationAudio }));
  const stopPlaying = () => { playerRef.current?.stop(); setPlaying(null); };

  const start = async (pageId: string) => {
    stopPlaying(); setError(null); setNote("");
    setAsking(true);
    const rec = createRecorder({
      ...(env ? { env } : {}),
      onLimit: (clip) => { setRecording(null); setLevel(0); void keep(pageId, clip); },
    });
    recorderRef.current = rec;
    try {
      await rec.start();
      setRecording(pageId);
    } catch (e) {
      setError({ pageId, message: e instanceof NarrationError ? e.message : "The recording did not work. Please try again." });
    } finally { setAsking(false); }
  };
  const stop = async (pageId: string) => {
    const rec = recorderRef.current;
    if (!rec) return;
    try { const clip = await rec.stop(); setRecording(null); setLevel(0); await keep(pageId, clip); }
    catch (e) { setRecording(null); setError({ pageId, message: e instanceof NarrationError ? e.message : "The recording did not work. Please try again." }); }
  };
  const cancel = () => { recorderRef.current?.cancel(); setRecording(null); setLevel(0); };
  const play = (pageId: string) => {
    const entry = design.narration?.[pageId];
    if (!entry) return;
    if (playing === pageId) { stopPlaying(); return; }
    setError(null);
    setPlaying(pageId);
    void player().play(entry, { onEnd: () => setPlaying(null), onError: (message) => { setPlaying(null); setError({ pageId, message }); } });
  };
  const remove = (pageId: string) => { stopPlaying(); commit(removePageRecording(getDesign(), pageId)); setNote("Recording deleted. Undo brings it back."); };

  const used = narrationBytes(design.narration);
  const busy = asking || recording !== null;

  return (
    <div data-only="text" data-narration-section className="space-y-3">
      <CollapsibleSection id="narration" title="Read-aloud narration" className="space-y-3">
        <div className="space-y-3">
          <TaskOutline id="narration" current={1} auto={false} />
          <p className="text-xs text-muted-foreground">Record your voice for each page. Readers can press Read to me in the preview. The recordings stay on this device and are not printed.</p>
          {!supported && <p role="alert" className="rounded-md border border-border bg-muted p-2 text-sm">This browser cannot record sound. Try a recent version of Chrome, Edge, Firefox or Safari, on a secure (https) page. Recordings you already made can still be played.</p>}
          {used > 0 && <p className="text-xs text-muted-foreground" data-narration-size>Recordings use {(used / (1024 * 1024)).toFixed(1)} MB of {Math.round(MAX_BOOK_NARRATION_BYTES / (1024 * 1024))} MB. Up to {formatDuration(MAX_PAGE_NARRATION_MS)} per page.</p>}
          <ol className="space-y-2" aria-label="Pages and their recordings">
            {design.pages.map((page, i) => {
              const entry = design.narration?.[page.id];
              const story = pageStory(design, page.id);
              const mine = recording === page.id;
              const msg = error?.pageId === page.id ? error.message : "";
              return (
                <li key={page.id} data-narration-page={page.id} className="rounded-md border border-border bg-card p-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium">Page {i + 1}</span>
                    <span data-narration-state className={cn("text-xs", entry ? "text-foreground" : "text-muted-foreground")}>{entry ? `${formatDuration(entry.durationMs)} recorded` : "Not recorded"}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{story ? preview(story) : "No story text on this page."}</p>
                  {mine ? (
                    <div className="mt-2 space-y-2" data-narration-recording>
                      <p role="status" className="flex items-center gap-2 text-sm font-medium"><Circle aria-hidden="true" className="size-3 fill-destructive text-destructive" />Recording <span className="tabular-nums">{formatDuration(elapsed)}</span></p>
                      <div aria-hidden="true" className="h-2 w-full overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${Math.round(level * 100)}%` }} /></div>
                      <div className="flex gap-2">
                        <Button type="button" size="sm" className="min-h-11" onClick={() => void stop(page.id)}><Square aria-hidden="true" />Stop</Button>
                        <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={cancel}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {entry ? (
                        <>
                          <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => play(page.id)} aria-label={`${playing === page.id ? "Stop" : "Play"} page ${i + 1}`}>{playing === page.id ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}{playing === page.id ? "Stop" : "Play"}</Button>
                          <Button type="button" size="sm" variant="outline" className="min-h-11" disabled={!supported || busy} onClick={() => void start(page.id)} aria-label={`Re-record page ${i + 1}`}><RotateCcw aria-hidden="true" />Re-record</Button>
                          <Button type="button" size="sm" variant="ghost" className="min-h-11" disabled={busy} onClick={() => remove(page.id)} aria-label={`Delete recording of page ${i + 1}`}><Trash2 aria-hidden="true" />Delete</Button>
                        </>
                      ) : (
                        <Button type="button" size="sm" variant="outline" className="min-h-11" disabled={!supported || busy} onClick={() => void start(page.id)} aria-label={`Record page ${i + 1}`}><Mic aria-hidden="true" />Record</Button>
                      )}
                    </div>
                  )}
                  {msg && <p role="alert" className="mt-2 text-sm text-destructive">{msg}</p>}
                </li>
              );
            })}
          </ol>
          <p role="status" className="text-sm text-muted-foreground">{note}</p>
        </div>
      </CollapsibleSection>
    </div>
  );
}
