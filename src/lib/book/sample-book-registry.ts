import { buildNamibiaMagazine, type SampleBook, type SampleBookId } from "./sample-book";
import { buildCoastMagazine, buildGalleryPortraits } from "./sample-book-more";
import { buildCookbook, buildStoryBook, buildYearbook } from "./sample-book-new";

export type { SampleBookId };
/** The sample books that exist, in the order the review page lists them. The Namibia magazine is a website sample, not a gallery template. */
export const SAMPLE_BOOK_IDS: SampleBookId[] = ["namibia-sample-magazine", "travel-magazine", "portrait-gallery", "childrens-story-book", "family-cookbook", "school-yearbook"];

export function buildSampleBook(id: SampleBookId): SampleBook {
  switch (id) {
    case "namibia-sample-magazine": return buildNamibiaMagazine();
    case "travel-magazine": return buildCoastMagazine();
    case "portrait-gallery": return buildGalleryPortraits();
    case "childrens-story-book": return buildStoryBook();
    case "family-cookbook": return buildCookbook();
    case "school-yearbook": return buildYearbook();
    default: throw new Error(`No sample book called ${id}.`);
  }
}
