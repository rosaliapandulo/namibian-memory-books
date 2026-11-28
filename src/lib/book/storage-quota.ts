/**
 * Storage-full handling for the IndexedDB drafts and photos (browser-storage rules: handle
 * QuotaExceededError, ask for persistent storage). A low-space early warning can be added later
 * with navigator.storage.estimate() once the editor has a place to show it.
 */
export function isQuotaError(e: unknown): boolean {
  const name = (e as { name?: string } | null)?.name;
  return name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED";
}

export class StorageFullError extends Error {
  constructor() {
    super("This device's storage is full, so your latest changes could not be saved. Your book is still on your screen and nothing is lost yet. Free some space, then save again.");
    this.name = "StorageFullError";
  }
}

type Nav = { storage?: { persist?: () => Promise<boolean> } };

/** Ask the browser not to evict the drafts when the device runs low. Harmless if refused or unsupported. */
export async function requestPersistence(nav: Nav = typeof navigator === "undefined" ? {} : (navigator as Nav)): Promise<boolean> {
  try {
    return (await nav.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
