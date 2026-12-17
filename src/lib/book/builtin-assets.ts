import { CLIPART_CATEGORIES, CLIPART_LIBRARY, type ClipartId } from "./studio";
import { photoUrl, SAMPLE_PHOTOS, thumbUrl } from "./sample-photos";
import type { LibraryAsset } from "./asset-library";

export type Tile = {
  id: string;
  title: string;
  group: "uploads" | "photos" | "clipart" | "retired";
  detail: string;
  preview?: string;
  original?: string;
  artwork?: ClipartId | undefined;
  upload?: LibraryAsset;
  removed?: boolean;
  archived?: boolean;
};
export const builtIn: Tile[] = [
  ...Object.keys(SAMPLE_PHOTOS).map((id): Tile => ({
    id: "photo-" + id, title: id.replaceAll("-", " "), group: "photos",
    detail: photoUrl(id).endsWith(".jpg") ? "Sample photograph" : "Generated sample image", preview: thumbUrl(id), original: photoUrl(id),
  })),
  ...["anniversary", "birthday", "family", "friends", "graduation", "keepsakes", "wedding"].map((name): Tile => ({
    id: "theme-" + name, title: name + " theme", group: "photos", detail: "Generated theme preview",
    preview: "/samples/themes/" + name + "-640.webp", original: "/samples/themes/" + name + ".webp",
  })),
  ...CLIPART_LIBRARY.map((art): Tile => ({
    id: "art-" + art.id, title: art.name, group: (art.category === "kids" || /^(st-|wc-|open-)/.test(art.id)) ? "clipart" : "retired",
    detail: CLIPART_CATEGORIES.find((category) => category.id === art.category)?.name ?? "Clip art", artwork: art.id,
  })),
];
export const builtInById = new Map(builtIn.map(item => [item.id, item]));
