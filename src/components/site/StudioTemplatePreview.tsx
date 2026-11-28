import { StudioCoverDisplay } from "@/components/book/StudioBook";
import type { DesignTemplate } from "@/lib/book/design-templates";
import type { StudioCover } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { templateImages, templateToDesign } from "@/lib/book/template-data";
import wedding from "@/assets/occasion-wedding.jpg";
import family from "@/assets/occasion-family.jpg";
import baby from "@/assets/occasion-baby.jpg";
import travel from "@/assets/occasion-travel.jpg";
import birthday from "@/assets/occasion-birthday.jpg";
import graduation from "@/assets/occasion-graduation.jpg";
import covers from "@/assets/covers-stack.jpg";

export const DESIGN_SAMPLES: Record<DesignTemplate["sample"], string> = { wedding, family, baby, travel, birthday, graduation, covers };
/**
 * Neutral placeholder "photo" for theme and cover previews: a soft scene drawn as SVG, tinted per slot and,
 * when a palette is given, in that theme's own colours (each tone is a different scene: hills, sea, peaks, bloom).
 * Previews used to show photographs of finished books, which looked fake inside a cover.
 */
export function placeholderPhoto(tone: number, palette?: DesignTemplate["palette"], tintFrom?: string): string {
  const i = tone % 4;
  let sky: string, hill: string, front: string, sun = "#fff";
  if (palette) {
    const base = tintFrom ?? palette.accent;
    sky = `color-mix(in oklab, ${palette.paper} 62%, ${base} 38%)`;
    hill = `color-mix(in oklab, ${base} 78%, ${palette.paper} 22%)`;
    front = `color-mix(in oklab, ${palette.ink} 45%, ${base} 55%)`;
    sun = `color-mix(in oklab, ${palette.paper} 80%, white 20%)`;
  } else {
    sky = ["#e9dccb", "#dfe6e2", "#efe1d6", "#e3e1ea"][i]!; hill = ["#c9a98a", "#a9b8ad", "#d0a993", "#b3adc4"][i]!; front = ["#a8835f", "#7f9386", "#b08068", "#8d86a3"][i]!;
  }
  const scenes = [
    `<circle cx="300" cy="110" r="38" fill="${sun}" opacity=".75"/><path d="M0 280 Q90 190 180 250 T400 230 V400 H0Z" fill="${hill}"/><path d="M0 330 Q120 270 230 320 T400 310 V400 H0Z" fill="${front}"/>`,
    `<circle cx="120" cy="150" r="46" fill="${sun}" opacity=".8"/><rect y="230" width="400" height="170" fill="${hill}"/><path d="M0 270h400M0 310h400M0 350h400" stroke="${sun}" stroke-width="6" opacity=".45"/><path d="M0 330 Q100 300 200 330 T400 330 V400 H0Z" fill="${front}"/>`,
    `<path d="M0 300 L110 130 L190 250 L270 110 L400 300 V400 H0Z" fill="${hill}"/><path d="M110 130 L140 185 L120 178 L100 190Z M270 110 L300 165 L282 158 L262 170Z" fill="${sun}" opacity=".8"/><path d="M0 340 Q140 290 260 335 T400 320 V400 H0Z" fill="${front}"/>`,
    `<g fill="${sun}" opacity=".7"><circle cx="200" cy="105" r="26"/><circle cx="200" cy="235" r="26"/><circle cx="135" cy="170" r="26"/><circle cx="265" cy="170" r="26"/></g><circle cx="200" cy="170" r="22" fill="${front}"/><path d="M0 330 Q120 290 240 330 T400 320 V400 H0Z" fill="${hill}"/>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${sky}"/>${scenes[i]}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
/** The colour a theme's placeholder pictures are tinted with: destination covers use their own cover colour, other themes their accent. */
export const sampleTint = (template: DesignTemplate): string => template.id.startsWith("cover-") ? template.palette.cover : template.palette.accent;
/** Real sample photographs (free-licence, credits in public/samples/CREDITS.md) so a template looks like a finished book. */
const SAMPLE_PHOTOS = {
  dunes: [1400, 933], deadvlei: [1400, 933], "etosha-elephants": [1400, 935], "zebra-waterhole": [1400, 837], "dune-hikers": [1400, 933],
  "wedding-sunset": [1400, 933], "wedding-field": [1400, 933], "baby-foot": [1400, 934], "baby-feet-held": [1400, 933], "graduation-caps": [1400, 933],
  // AI-generated place pictures (WebP, in public/samples/places/, credited in public/samples/CREDITS.md).
  spitzkoppe: [1264, 848], "fish-river-canyon": [1264, 848], kolmanskop: [1264, 848], "skeleton-coast": [1264, 848], swakopmund: [1264, 848],
} as const;
const PLACE_PHOTOS: readonly string[] = ["spitzkoppe", "fish-river-canyon", "kolmanskop", "skeleton-coast", "swakopmund"];
const photoUrl = (key: string) => PLACE_PHOTOS.includes(key) ? `/samples/places/${key}.webp` : `/samples/${key}.jpg`;
type SamplePhoto = keyof typeof SAMPLE_PHOTOS;
/** The four photographs a template's cover and pages use (s1 is the cover). Destination covers lead with their own place. */
const PHOTOS_BY_SAMPLE: Record<DesignTemplate["sample"], readonly SamplePhoto[]> = {
  wedding: ["wedding-field", "wedding-sunset", "dunes", "dune-hikers"],
  baby: ["baby-feet-held", "baby-foot", "etosha-elephants", "dunes"],
  graduation: ["graduation-caps", "dune-hikers", "deadvlei", "dunes"],
  birthday: ["graduation-caps", "zebra-waterhole", "dune-hikers", "deadvlei"],
  family: ["etosha-elephants", "dune-hikers", "zebra-waterhole", "dunes"],
  travel: ["deadvlei", "dunes", "dune-hikers", "zebra-waterhole"],
  covers: ["deadvlei", "dunes", "dune-hikers", "etosha-elephants"],
};
const LEAD_BY_TEMPLATE: Record<string, SamplePhoto> = {
  "photo-deadvlei": "deadvlei", "photo-dune-walk": "dune-hikers", "photo-etosha": "etosha-elephants", "photo-golden-hour": "wedding-sunset", "photo-tiny-beginnings": "baby-feet-held", "photo-big-day": "graduation-caps",
  "cover-sossusvlei": "dunes", "cover-deadvlei": "deadvlei", "cover-etosha": "etosha-elephants", "cover-fish-river": "fish-river-canyon",
  "cover-skeleton-coast": "skeleton-coast", "cover-swakopmund": "swakopmund", "cover-spitzkoppe": "spitzkoppe", "cover-kolmanskop": "kolmanskop",
  "cover-damaraland": "etosha-elephants", "cover-zambezi": "zebra-waterhole",
};
export const samplePhotoKeys = (template: DesignTemplate): SamplePhoto[] => {
  const set = [...PHOTOS_BY_SAMPLE[template.sample]];
  const lead = LEAD_BY_TEMPLATE[template.id];
  if (lead) set[0] = lead;
  return set;
};
export const sampleImages = (template: DesignTemplate): Record<string, RenderImage> => template.interior ? templateImages(template.interior) : Object.fromEntries(
  samplePhotoKeys(template).map((key, n) => [`s${n + 1}`, { id: `s${n + 1}`, url: photoUrl(key), width: SAMPLE_PHOTOS[key][0], height: SAMPLE_PHOTOS[key][1] } as RenderImage]),
);
export const sampleCover = (template: DesignTemplate, back = false): StudioCover => template.interior ? { ...(back ? templateToDesign(template.interior).back : templateToDesign(template.interior).front) } : ({
  ...template.cover, colour: "template", textColour: "template", date: back ? "" : "2026", dedication: "",
  title: back ? template.backTitle : template.name, subtitle: back ? "" : template.cover.subtitle, imageId: back ? null : "s1",
  ...(back ? { style: "minimal" as const, placement: "center" as const } : {}),
});

export function StudioTemplatePreview({ template }: { template: DesignTemplate }) {
  return <StudioCoverDisplay cover={sampleCover(template)} images={sampleImages(template)} binding="hardcover" palette={template.palette} />;
}