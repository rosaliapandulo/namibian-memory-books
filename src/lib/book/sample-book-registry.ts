import { buildNamibiaMagazine, type SampleBook, type SampleBookId } from "./sample-book";
import { buildCoastMagazine, buildGalleryPortraits } from "./sample-book-more";

export type { SampleBookId };
/** The sample books that exist, in the order the review page lists them. */
export const SAMPLE_BOOK_IDS: SampleBookId[] = ["namibia-sample-magazine", "magazine-coast", "gallery-portraits"];

export function buildSampleBook(id: SampleBookId): SampleBook {
  switch (id) {
    case "namibia-sample-magazine": return buildNamibiaMagazine();
    case "magazine-coast": return buildCoastMagazine();
    case "gallery-portraits": return buildGalleryPortraits();
    default: throw new Error(`No sample book called ${id}.`);
  }
}
