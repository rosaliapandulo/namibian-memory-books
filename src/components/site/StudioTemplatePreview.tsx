import { StudioCoverDisplay } from "@/components/book/StudioBook";
import { coverEditionsFor, type DesignTemplate } from "@/lib/book/design-templates";
import type { StudioCover } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { templateImages, templateToDesign } from "@/lib/book/template-data";
import {
  COVER_FOCUS_X,
  photoUrl,
  previewUrlFor,
  SAMPLE_PHOTOS,
  samplePhotosFor,
  thumbSize,
  thumbUrl,
  type SamplePhoto,
} from "@/lib/book/sample-photos";

/** How large the sample pictures are: gallery cards use the light 640 px copies, the flip-through dialog and the home page the full files. */
export type SampleQuality = "preview" | "full";

/** Used only for a template that has no row of its own in PHOTOS_BY_TEMPLATE. */
const FALLBACK_BY_SAMPLE: Record<DesignTemplate["sample"], readonly SamplePhoto[]> = {
  wedding: [
    "wedding",
    "wedding-field",
    "wedding-sunset",
    "prints-and-boxes",
    "older-couple",
    "family",
  ],
  baby: [
    "baby-foot",
    "baby-feet-held",
    "baby",
    "toddler-first-steps",
    "family",
    "prints-and-boxes",
  ],
  graduation: [
    "graduation-cap-toss",
    "graduation",
    "family",
    "hero-album",
    "prints-and-boxes",
    "calendars",
  ],
  birthday: [
    "birthday",
    "adult-birthday-friends",
    "family",
    "hero-album",
    "travel",
    "prints-and-boxes",
  ],
  family: ["family", "hero-album", "birthday", "calendars", "older-couple", "prints-and-boxes"],
  travel: [
    "red-dune-crest-sunrise",
    "dune-hikers",
    "deadvlei",
    "travel",
    "hero-album",
    "kolmanskop",
  ],
  covers: ["calendars", "prints-and-boxes", "older-couple", "baby", "family"],
};

const activeEditionFor = (template: DesignTemplate) =>
  template.coverEdition
    ? coverEditionsFor(template).find((e) => e.id === template.coverEdition)
    : undefined;

const leadFor = (template: DesignTemplate): SamplePhoto | undefined =>
  activeEditionFor(template)?.lead ??
  template.coverArt?.find((a) => a.id === template.activeArt)?.lead;
/** The six pictures a template's cover and pages use (s1 is the cover). A cover art choice leads with its own picture. */
export const samplePhotoKeys = (template: DesignTemplate): SamplePhoto[] =>
  samplePhotosFor(template.id, FALLBACK_BY_SAMPLE[template.sample], leadFor(template));

const GENERATED_PREVIEWS: Readonly<Record<string, string>> = {
  wedding: "wedding",
  birthday: "birthday",
  "adult-birthday-friends": "friends",
  graduation: "graduation",
  "graduation-cap-toss": "graduation",
  family: "family",
  "hero-album": "family",
  "older-couple": "anniversary",
  travel: "friends",
  "prints-and-boxes": "keepsakes",
  calendars: "keepsakes",
};

const LICENSED_PREVIEWS: Readonly<Record<string, SamplePhoto>> = {
  baby: "baby-foot",
  "toddler-first-steps": "baby-feet-held",
  "red-dune-crest-sunrise": "dunes",
};

function previewImage(image: RenderImage, quality: SampleQuality): RenderImage {
  // Only the rendered sample changes. Keep the stored image ID and template source.
  const key =
    image.url
      .split("/")
      .pop()
      ?.replace(/\.(jpe?g|webp)$/i, "") ?? "";
  const generated = GENERATED_PREVIEWS[key];
  if (generated) {
    return {
      ...image,
      url: `/samples/themes/${generated}${quality === "preview" ? "-640" : ""}.webp`,
      width: quality === "preview" ? 640 : 1536,
      height: quality === "preview" ? 427 : 1024,
    };
  }
  const licensed = LICENSED_PREVIEWS[key];
  if (licensed) {
    const [width, height] = quality === "full" ? SAMPLE_PHOTOS[licensed] : thumbSize(licensed);
    return {
      ...image,
      url: quality === "full" ? photoUrl(licensed) : thumbUrl(licensed),
      width,
      height,
    };
  }
  if (quality === "full") return image;
  const url = previewUrlFor(image.url);
  const [width, height] =
    key in SAMPLE_PHOTOS ? thumbSize(key as SamplePhoto) : [image.width, image.height];
  return { ...image, url, width, height };
}

export const sampleImages = (
  template: DesignTemplate,
  quality: SampleQuality = "preview",
): Record<string, RenderImage> => {
  const images = template.interior
    ? Object.values(templateImages(template.interior))
    : samplePhotoKeys(template).map((key, n): RenderImage => {
        const [width, height] = SAMPLE_PHOTOS[key];
        return { id: `s${n + 1}`, url: photoUrl(key), width, height };
      });
  const editionLead = template.interior ? activeEditionFor(template)?.lead : undefined;
  if (editionLead) {
    const [width, height] = SAMPLE_PHOTOS[editionLead];
    images.push({ id: "cover-edition", url: photoUrl(editionLead), width, height });
  }
  return Object.fromEntries(images.map((image) => [image.id, previewImage(image, quality)]));
};

export const sampleCover = (template: DesignTemplate, back = false): StudioCover => {
  if (template.interior) {
    const d = templateToDesign(template.interior);
    if (back) return { ...d.back, dedication: "" };
    if (template.coverEdition) {
      const edition = activeEditionFor(template);
      return {
        ...d.front,
        dedication: "",
        style: template.cover.style,
        placement: template.cover.placement,
        colour: "template",
        textColour: "template",
        imageId: edition?.lead ? "cover-edition" : d.front.imageId,
        ...(edition?.lead
          ? { crop: { x: COVER_FOCUS_X[edition.lead] ?? 50, y: 50, zoom: 1 } }
          : {}),
      };
    }
    return template.activeArt
      ? {
          ...d.front,
          dedication: "",
          style: template.cover.style,
          items: template.cover.items ?? [],
          ...(template.cover.style === "minimal" ? { imageId: null } : {}),
        }
      : { ...d.front, dedication: "" };
  }
  const lead = samplePhotoKeys(template)[0]!;
  return {
    ...template.cover,
    colour: "template",
    textColour: "template",
    date: "",
    dedication: "",
    title: back ? template.backTitle : template.coverTitle,
    subtitle: back ? "" : template.cover.subtitle,
    imageId: back ? null : "s1",
    ...(back
      ? { style: "minimal" as const, placement: "center" as const }
      : { crop: { x: COVER_FOCUS_X[lead] ?? 50, y: 50, zoom: 1 } }),
  };
};

export function StudioTemplatePreview({ template }: { template: DesignTemplate }) {
  return (
    <StudioCoverDisplay
      cover={sampleCover(template)}
      images={sampleImages(template)}
      binding="hardcover"
      palette={template.palette}
    />
  );
}
