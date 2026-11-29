import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StudioDesign } from "@/lib/book/studio";
import { loadNarrationAudio } from "@/lib/book/local-draft";
import { getBookFlow } from "./useBookFlow";
import { createNarrationPlayer, type NarrationPlayer } from "@/lib/narration/player";
import { createHighlighter } from "@/lib/narration/highlight";
import { timesFor, wordIndexAt } from "@/lib/narration/timing";
import { pageLines, pageWords, type PageWord } from "@/lib/narration/words";
import type { BookFlow } from "@/lib/typography/book-flow";

export type ReadToMeHandle = { toggle(): void };

type Props = {
  design: StudioDesign;
  /** Ids of the interior pages in view, left to right. */
  pageIds: string[];
  /** The element the drawn pages are inside, searched when a word is highlighted. */
  getRoot: () => ParentNode | null;
  /** Where recordings come from. Default: the browser's narration store. */
  loadAudio?: (audioId: string) => Promise<Blob | undefined>;
  /** For tests. */
  createPlayer?: () => NarrationPlayer;
  getFlow?: () => BookFlow | undefined;
  className?: string;
};

const safeFlow = (design: StudioDesign): BookFlow | undefined => { try { return getBookFlow(design); } catch { return undefined; } };

/**
 * "Read to me" for the flip book: plays the recording of the page (or the two pages of a spread) in view and
 * marks the word being read. It starts only when the reader presses the button (or Space on the book), and it
 * stops when the page changes. The mark has no animation, so reduced motion needs no special case.
 */
export const ReadToMe = forwardRef<ReadToMeHandle, Props>(function ReadToMe({ design, pageIds, getRoot, loadAudio = loadNarrationAudio, createPlayer, getFlow, className }, ref) {
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [message, setMessage] = useState("");
  const playerRef = useRef<NarrationPlayer | null>(null);
  const highlighterRef = useRef<ReturnType<typeof createHighlighter> | null>(null);
  const run = useRef(0);
  const queue = pageIds.filter((id) => !!design.narration?.[id]);
  const queueKey = pageIds.join("|");
  const designRef = useRef(design);
  designRef.current = design;
  const statusRef = useRef(status);
  statusRef.current = status;

  const player = () => (playerRef.current ??= createPlayer ? createPlayer() : createNarrationPlayer({ loadAudio }));
  const stopAll = useCallback(() => {
    run.current++;
    playerRef.current?.stop();
    highlighterRef.current?.clear();
    setStatus("idle");
  }, []);

  /* A new page in view: stop at once and wait for the reader to press the button again. */
  useEffect(() => { stopAll(); setMessage(""); }, [queueKey, stopAll]);
  useEffect(() => () => { run.current++; playerRef.current?.stop(); highlighterRef.current?.clear(); }, []);

  const playPage = useCallback((at: number, ids: string[], mine: number) => {
    const d = designRef.current;
    const id = ids[at];
    const entry = id ? d.narration?.[id] : undefined;
    if (!id || !entry) { highlighterRef.current?.clear(); setStatus("idle"); return; }
    const flow = (getFlow ?? (() => safeFlow(d)))();
    const words: PageWord[] = pageWords(d, id, flow);
    const lines = pageLines(d, id, flow);
    const times = timesFor(words.map((w) => w.text), entry.durationMs, entry.words);
    const root = getRoot();
    const hl = (highlighterRef.current = root ? createHighlighter(root) : null);
    let last = -2;
    setStatus("playing");
    void player().play(entry, {
      onTime: (ms) => {
        if (mine !== run.current) return;
        const idx = wordIndexAt(times, ms);
        if (idx !== last) { last = idx; hl?.show(words[idx], lines); }
      },
      onEnd: () => { if (mine !== run.current) return; hl?.clear(); playPage(at + 1, ids, mine); },
      onError: (m) => { if (mine !== run.current) return; hl?.clear(); setMessage(m); setStatus("idle"); },
    });
  }, [getFlow, getRoot]);

  const toggle = useCallback(() => {
    if (statusRef.current === "playing") { playerRef.current?.pause(); setStatus("paused"); return; }
    if (statusRef.current === "paused") { void playerRef.current?.resume(); setStatus("playing"); return; }
    if (!queue.length) { setMessage("There is no recording on the page in view."); return; }
    setMessage("");
    const mine = ++run.current;
    playPage(0, queue, mine);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queueKey, playPage, design.narration]);
  useImperativeHandle(ref, () => ({ toggle }), [toggle]);

  const label = status === "playing" ? "Pause reading" : status === "paused" ? "Continue reading" : "Read to me";
  return (
    <>
      <Button type="button" variant="outline" data-read-to-me={status} className={className ?? "h-11 min-w-11 rounded-full"} aria-label={label} onClick={toggle}>
        {status === "playing" ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}{label}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">{status === "playing" ? "Reading aloud" : status === "paused" ? "Paused" : message}</span>
      {message && status === "idle" && <span className="basis-full text-sm text-muted-foreground" data-read-to-me-message>{message}</span>}
    </>
  );
});
