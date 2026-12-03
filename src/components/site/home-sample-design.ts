import { DESIGN_TEMPLATES, getDesignTemplate } from "@/lib/book/design-templates";
import { photoUrl, SAMPLE_PHOTOS } from "@/lib/book/sample-photos";
import { newStudioPage } from "@/lib/book/studio";
import type { BookPageData, RenderImage } from "@/lib/book/types";
import { buildSampleDesign } from "./sample-design";

const PHOTO_SEQUENCE = ["dunes", "dune-hikers", "deadvlei", "etosha-elephants", "zebra-waterhole"] as const;

/** A small editorial specimen, not an editable template or a full print product. */
export function buildHomeSample() {
  const template = getDesignTemplate("dune-red-travel") ?? DESIGN_TEMPLATES[0]!;
  const { design } = buildSampleDesign({ ...template, coverTitle: "Across the dunes" });
  const images: Record<string, RenderImage> = Object.fromEntries(PHOTO_SEQUENCE.map((photo) => {
    const [width, height] = SAMPLE_PHOTOS[photo];
    return [photo, { id: photo, url: photoUrl(photo), width, height }];
  }));
  const captioned = (photo: typeof PHOTO_SEQUENCE[number], text: string): BookPageData => {
    const [width, height] = SAMPLE_PHOTOS[photo];
    const h = 88 * height / width;
    const page = newStudioPage("full-caption", [photo]);
    return { ...page, text, slots: [{ ...page.slots[0]!, frame: { x: 6, y: 42 - h / 2, w: 88, h, rotation: 0, layer: 0 } }] };
  };
  const walk = newStudioPage("full", ["dune-hikers"]);
  walk.slots[0] = { ...walk.slots[0]!, crop: { x: 28, y: 50, zoom: 1 } };
  return {
    design: {
      ...design,
      front: { ...design.front, imageId: "dunes", items: [] },
      back: { ...design.back, imageId: null, items: [] },
      pages: [
        walk,
        captioned("deadvlei", "Morning in Deadvlei."),
        captioned("etosha-elephants", "An elephant and calf at Etosha."),
        captioned("zebra-waterhole", "The waterhole at midday."),
      ],
    },
    images,
  };
}
