import { useCallback, useEffect, useState } from "react";
import type { PreviewCartItem } from "@/lib/dev-auth";

// "Save for later" in the cart. The book stays in My books; this only remembers which ones the visitor
// set aside, and how many, in this browser (one list per signed-in visitor). Nothing is stored on the server.

export type SavedItem = {
  projectId: string;
  title: string;
  size: string;
  cover: string;
  pages: number;
  quantity: number;
  savedAt: string;
  /** Preview mode only: the whole preview cart row, so it can be put back exactly. */
  previewItem?: PreviewCartItem;
};

const KEY = (userId: string) => `nmb-saved-for-later:${userId}`;

export function readSaved(userId: string): SavedItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY(userId)) ?? "[]") as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.filter((i): i is SavedItem => !!i && typeof i === "object" && typeof (i as SavedItem).projectId === "string" && typeof (i as SavedItem).title === "string");
  } catch {
    return [];
  }
}

function writeSaved(userId: string, items: SavedItem[]): boolean {
  try {
    localStorage.setItem(KEY(userId), JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

/** Adds (or replaces) an item; returns the new list, or null when the browser could not store it. */
export function addSaved(userId: string, item: SavedItem): SavedItem[] | null {
  const next = [item, ...readSaved(userId).filter((i) => i.projectId !== item.projectId)];
  return writeSaved(userId, next) ? next : null;
}

export function removeSaved(userId: string, projectId: string): SavedItem[] {
  const next = readSaved(userId).filter((i) => i.projectId !== projectId);
  writeSaved(userId, next);
  return next;
}

/** The fields kept for a cart row. The full design is only kept in preview mode, where the row is the only copy. */
export function savedFromCartRow(
  row: { project_id: string; quantity: number; projects: { title: string; size: string; cover_type: string; page_count: number } },
  keepPreviewRow?: PreviewCartItem,
): SavedItem {
  return {
    projectId: row.project_id,
    title: row.projects.title || "Untitled book",
    size: row.projects.size,
    cover: row.projects.cover_type,
    pages: row.projects.page_count,
    quantity: row.quantity,
    savedAt: new Date().toISOString(),
    ...(keepPreviewRow ? { previewItem: keepPreviewRow } : {}),
  };
}

/** The saved list for a visitor, kept in step with this browser's storage. Empty until the page has loaded. */
export function useSavedForLater(userId: string | undefined) {
  const [items, setItems] = useState<SavedItem[]>([]);
  useEffect(() => {
    setItems(userId ? readSaved(userId) : []);
  }, [userId]);
  const save = useCallback((item: SavedItem) => {
    if (!userId) return false;
    const next = addSaved(userId, item);
    if (next) setItems(next);
    return !!next;
  }, [userId]);
  const drop = useCallback((projectId: string) => {
    if (userId) setItems(removeSaved(userId, projectId));
  }, [userId]);
  return { items, save, drop };
}
