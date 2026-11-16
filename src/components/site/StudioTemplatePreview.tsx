import { StudioCoverDisplay } from "@/components/book/StudioBook";
import type { DesignTemplate } from "@/lib/book/design-templates";
import type { StudioCover } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import wedding from "@/assets/occasion-wedding.jpg";
import family from "@/assets/occasion-family.jpg";
import baby from "@/assets/occasion-baby.jpg";
import travel from "@/assets/occasion-travel.jpg";
import birthday from "@/assets/occasion-birthday.jpg";
import graduation from "@/assets/occasion-graduation.jpg";
import covers from "@/assets/covers-stack.jpg";

export const DESIGN_SAMPLES: Record<DesignTemplate["sample"], string> = { wedding, family, baby, travel, birthday, graduation, covers };
/**
 * Neutral placeholder "photo" for theme and cover previews: a soft landscape drawn as SVG, tinted per
 * slot. Previews used to show photographs of finished books, which looked fake inside a cover.
 */
export function placeholderPhoto(tone: number): string {
  const skies = ["#e9dccb", "#dfe6e2", "#efe1d6", "#e3e1ea"], hills = ["#c9a98a", "#a9b8ad", "#d0a993", "#b3adc4"], fronts = ["#a8835f", "#7f9386", "#b08068", "#8d86a3"];
  const i = tone % skies.length;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${skies[i]}"/><circle cx="300" cy="110" r="38" fill="#fff" opacity=".7"/><path d="M0 280 Q90 190 180 250 T400 230 V400 H0Z" fill="${hills[i]}"/><path d="M0 330 Q120 270 230 320 T400 310 V400 H0Z" fill="${fronts[i]}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
export const sampleImages = (_template: DesignTemplate): Record<string, RenderImage> => ({
  s1: { id: "s1", url: placeholderPhoto(0), width: 1024, height: 1024 },
  s2: { id: "s2", url: placeholderPhoto(1), width: 1024, height: 1024 },
  s3: { id: "s3", url: placeholderPhoto(2), width: 1024, height: 1024 },
  s4: { id: "s4", url: placeholderPhoto(3), width: 1024, height: 1024 },
});
export const sampleCover = (template: DesignTemplate, back = false): StudioCover => ({
  ...template.cover, colour: "template", textColour: "template", date: back ? "" : "2026", dedication: "",
  title: back ? template.backTitle : template.name, subtitle: back ? "" : template.cover.subtitle, imageId: back ? null : "s1",
  ...(back ? { style: "minimal" as const, placement: "center" as const } : {}),
});

export function StudioTemplatePreview({ template }: { template: DesignTemplate }) {
  return <StudioCoverDisplay cover={sampleCover(template)} images={sampleImages(template)} binding="hardcover" palette={template.palette} />;
}