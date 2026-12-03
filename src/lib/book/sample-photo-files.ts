/** Pictures shipped with the site, offered to a customer who wants to see how a cover looks before choosing their own photo. */
export const SAMPLE_PHOTO_URLS = ["/samples/dunes.jpg", "/samples/deadvlei.jpg", "/samples/etosha-elephants.jpg", "/samples/dune-hikers.jpg"] as const;

/** Fetches the sample pictures as files. A picture that fails is skipped; no network gives an empty list. */
export async function loadSamplePhotos(fetcher: typeof fetch = (...a) => fetch(...a), urls: readonly string[] = SAMPLE_PHOTO_URLS): Promise<File[]> {
  const files = await Promise.all(urls.map(async (url) => {
    try {
      const res = await fetcher(url);
      if (!res.ok) return null;
      const blob = await res.blob();
      return new File([blob], url.split("/").pop() ?? "sample.jpg", { type: blob.type.startsWith("image/") ? blob.type : "image/jpeg" });
    } catch { return null; }
  }));
  return files.filter((f): f is File => f !== null);
}
