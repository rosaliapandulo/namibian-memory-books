/**
 * Plain-language outlines for the heavy tasks (slice S4 of workstation personalisation).
 * Pure data. Each outline has a title and 3 to 5 short steps (at most 90 characters each, no em dashes).
 * The twelve tasks come from the pipeline list in docs/ideas/workstation-personalisation.md.
 * Only some are shown in the app yet; the rest get their outline when their feature is next touched.
 */

export type TaskOutlineId =
  | "autofill" | "upload-photos" | "apply-template" | "preview" | "order" | "phone-upload" | "print-file"
  | "photo-import" | "word-import" | "spreads" | "narration" | "finishing";

export interface TaskOutlineData {
  id: TaskOutlineId;
  title: string;
  steps: readonly string[];
}

export const MAX_STEP_CHARS = 90;

export const TASK_OUTLINES: Readonly<Record<TaskOutlineId, TaskOutlineData>> = {
  autofill: {
    id: "autofill",
    title: "Arranging your photos",
    steps: [
      "Choose Autofill, or Re-arrange all photos to start again.",
      "Read the summary: how many photos, how many pages, and any pages added.",
      "Press Arrange. Photos move to new layouts. Your own words stay put.",
      "Not right? Press Undo once and every page goes back as it was.",
    ],
  },
  "upload-photos": {
    id: "upload-photos",
    title: "Adding many photos",
    steps: [
      "Choose your photos. You can pick a whole group at once.",
      "Photos stay in this browser on this device. Nothing is sent while you add them.",
      "Wait for the count to update, then check the thumbnails.",
      "Small photos show a warning later, so you can swap them before you order.",
    ],
  },
  "apply-template": {
    id: "apply-template",
    title: "Using a template on a book with photos",
    steps: [
      "Pick a theme, then a template, and look at the preview.",
      "Your photos, title and captions are kept.",
      "Page layouts and the cover style change to the template's look.",
      "Sample words in the preview are placeholders. Your own words stay.",
    ],
  },
  preview: {
    id: "preview",
    title: "Previewing your book",
    steps: [
      "Open Preview. The first time it needs a few seconds to get ready.",
      "Drag the book or press the arrow keys to turn pages.",
      "Press Play tour to watch the whole book turn by itself.",
      "Turn page sound on or off with the speaker button.",
      "Close the preview to go back. Nothing changes while you look.",
    ],
  },
  order: {
    id: "order",
    title: "Ordering your book",
    steps: [
      "We check your book for small photos, sample pictures left in, and empty pages.",
      "Tap a problem to go to that page and fix it.",
      "You can still order with problems. Tick the box to say you have seen them.",
      "Add the book to your cart. We save your design first.",
    ],
  },
  "phone-upload": {
    id: "phone-upload",
    title: "Adding photos from your phone",
    steps: [
      "Point your phone camera at the square code.",
      "Open the page that appears and choose your photos.",
      "Wait a moment while they are sent.",
      "They appear here and in your book. The code stops working after a few minutes.",
    ],
  },
  "print-file": {
    id: "print-file",
    title: "Saving the print file",
    steps: [
      "Choose the bleed your printer asks for.",
      "Press Print, then choose Save as PDF as the printer.",
      "Set margins to None, scale to 100% and turn on Background graphics.",
      "Send the PDF to your printer. Check the first sheets for cut-off edges.",
    ],
  },
  "photo-import": {
    id: "photo-import",
    title: "Bringing in photos from other places",
    steps: [
      "Choose where your photos are kept.",
      "Allow access to just the photos you pick.",
      "Choose the photos and wait while they come across.",
      "They appear in your photo list, ready to place.",
    ],
  },
  "word-import": {
    id: "word-import",
    title: "Bringing in text from a Word file",
    steps: [
      "Choose your Word file.",
      "Check the preview of your text.",
      "Pick where the text should start in your book.",
      "The words flow across your pages. You can edit every page afterwards.",
    ],
  },
  spreads: {
    id: "spreads",
    title: "Working across two pages",
    steps: [
      "Go to two pages that face each other.",
      "Add a photo across both pages, or pick a ready layout.",
      "Move, resize and crop it on the book. The fold stays where it is.",
      "Photos near the fold can be cut when the book is bound.",
    ],
  },
  narration: {
    id: "narration",
    title: "Read-aloud narration",
    steps: [
      "Write or paste the words for each page.",
      "Press Record on a page and read it aloud. Press Stop when you are done.",
      "Press Play to listen. Re-record the page if you want another try.",
      "In the preview, press Read to me to hear the story and see each word light up.",
    ],
  },
  finishing: {
    id: "finishing",
    title: "The finishing service",
    steps: [
      "Tick Finish my book for me, or ask for a quote.",
      "We contact you to confirm before we start.",
      "We check your layout and photo placement, fix spacing, and tidy the text.",
    ],
  },
};

export const TASK_OUTLINE_IDS = Object.keys(TASK_OUTLINES) as TaskOutlineId[];

/** The id stored in dismissedHints. The prefix keeps outlines apart from hints. */
export const outlineHintId = (id: string): string => `outline:${id}`;
