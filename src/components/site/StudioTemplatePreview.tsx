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
import hero from "@/assets/hero-photobook.jpg";

export const DESIGN_SAMPLES: Record<DesignTemplate["sample"], string> = { wedding, family, baby, travel, birthday, graduation, covers };
export const sampleImages = (template: DesignTemplate): Record<string, RenderImage> => ({
  s1: { id: "s1", url: DESIGN_SAMPLES[template.sample], width: 1024, height: 1024 },
  s2: { id: "s2", url: hero, width: 1024, height: 1024 },
  s3: { id: "s3", url: covers, width: 1024, height: 1024 },
  s4: { id: "s4", url: family, width: 1024, height: 1024 },
});
export const sampleCover = (template: DesignTemplate, back = false): StudioCover => ({
  ...template.cover, colour: "template", textColour: "template", date: back ? "" : "2026", dedication: "",
  title: back ? template.backTitle : template.name, subtitle: back ? "" : template.cover.subtitle, imageId: back ? null : "s1",
  ...(back ? { style: "minimal" as const, placement: "center" as const } : {}),
});

export function StudioTemplatePreview({ template }: { template: DesignTemplate }) {
  return <StudioCoverDisplay cover={sampleCover(template)} images={sampleImages(template)} binding="hardcover" palette={template.palette} />;
}