import type { OccasionId } from "@/lib/occasions";
import { coveredTemplate, getDesignTemplate } from "@/lib/book/design-templates";
import { getBookTheme } from "@/lib/book/themes";
import { StudioTemplatePreview } from "./StudioTemplatePreview";

/** An occasion is shown as its theme's first design, drawn like the template library. */
export function OccasionCover({ id, className }: { id: OccasionId; className?: string }) {
  return <div aria-hidden="true" className={className}><StudioTemplatePreview template={coveredTemplate(getDesignTemplate(getBookTheme(id)!.templateIds[0]!)!)} /></div>;
}
