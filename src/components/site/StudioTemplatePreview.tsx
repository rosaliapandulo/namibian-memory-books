import { StudioCoverDisplay } from "@/components/book/StudioBook";
import type { DesignTemplate } from "@/lib/book/design-templates";
import type { StudioCover } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { templateImages, templateToDesign } from "@/lib/book/template-data";
import { COVER_FOCUS_X, photoUrl, previewUrlFor, SAMPLE_PHOTOS, samplePhotosFor, thumbSize, thumbUrl, type SamplePhoto } from "@/lib/book/sample-photos";

/** How large the sample pictures are: gallery cards use the light 640 px copies, the flip-through dialog and the home page the full files. */
export type SampleQuality = "preview" | "full";

/** Used only for a template that has no row of its own in PHOTOS_BY_TEMPLATE. */
const FALLBACK_BY_SAMPLE: Record<DesignTemplate["sample"], readonly SamplePhoto[]> = {
  wedding: ["wedding", "wedding-field", "wedding-sunset", "prints-and-boxes", "older-couple", "family"],
  baby: ["baby-foot", "baby-feet-held", "baby", "toddler-first-steps", "family", "prints-and-boxes"],
  graduation: ["graduation-cap-toss", "graduation", "family", "hero-album", "prints-and-boxes", "calendars"],
  birthday: ["birthday", "adult-birthday-friends", "family", "hero-album", "travel", "prints-and-boxes"],
  family: ["family", "hero-album", "birthday", "calendars", "older-couple", "prints-and-boxes"],
  travel: ["red-dune-crest-sunrise", "dune-hikers", "deadvlei", "travel", "hero-album", "kolmanskop"],
  covers: ["memorial", "calendars", "prints-and-boxes", "older-couple", "baby", "family"],
};

const leadFor = (template: DesignTemplate): SamplePhoto | undefined => template.coverArt?.find((a) => a.id === template.activeArt)?.lead;
/** The six pictures a template's cover and pages use (s1 is the cover). A cover art choice leads with its own picture. */
export const samplePhotoKeys = (template: DesignTemplate): SamplePhoto[] => samplePhotosFor(template.id, FALLBACK_BY_SAMPLE[template.sample], leadFor(template));

export const sampleImages = (template: DesignTemplate, quality: SampleQuality = "preview"): Record<string, RenderImage> => {
  if (template.interior) {
    const images = templateImages(template.interior);
    return quality === "full" ? images : Object.fromEntries(Object.entries(images).map(([id, img]) => [id, { ...img, url: previewUrlFor(img.url) }]));
  }
  return Object.fromEntries(samplePhotoKeys(template).map((key, n) => {
    const [width, height] = quality === "full" ? SAMPLE_PHOTOS[key] : thumbSize(key);
    return [`s${n + 1}`, { id: `s${n + 1}`, url: quality === "full" ? photoUrl(key) : thumbUrl(key), width, height } as RenderImage];
  }));
};

export const sampleCover = (template: DesignTemplate, back = false): StudioCover => {
  if (template.interior) { const d = templateToDesign(template.interior); return { ...(back ? d.back : d.front) }; }
  const lead = samplePhotoKeys(template)[0]!;
  return {
    ...template.cover, colour: "template", textColour: "template", date: "", dedication: "",
    title: back ? template.backTitle : template.coverTitle, subtitle: back ? "" : template.cover.subtitle, imageId: back ? null : "s1",
    ...(back ? { style: "minimal" as const, placement: "center" as const } : { crop: { x: COVER_FOCUS_X[lead] ?? 50, y: 50, zoom: 1 } }),
  };
};

export function StudioTemplatePreview({ template }: { template: DesignTemplate }) {
  return <StudioCoverDisplay cover={sampleCover(template)} images={sampleImages(template)} binding="hardcover" palette={template.palette} />;
}
