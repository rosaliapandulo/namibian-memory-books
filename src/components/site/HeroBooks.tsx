import { StudioCoverDisplay } from "@/components/book/StudioBook";
import { getDesignTemplate, type DesignTemplate } from "@/lib/book/design-templates";
import { photoUrl } from "@/lib/book/sample-photos";
import { sampleCover, sampleImages, samplePhotoKeys } from "./StudioTemplatePreview";

const FRONT = getDesignTemplate("cream-gold-wedding")!;
const BEHIND = getDesignTemplate("navy-gold-graduation")!;

/** The front book's cover photograph, so the page head can fetch it first. */
export const HERO_COVER_PHOTO = photoUrl(samplePhotoKeys(FRONT)[0]!);

function Book({ template }: { template: DesignTemplate }) {
  return <StudioCoverDisplay cover={sampleCover(template)} images={sampleImages(template, "full")} binding="hardcover" palette={template.palette} />;
}

/** Two hardcovers drawn by the same renderer as the editor, so the home page shows covers a customer can really make. */
export function HeroBooks() {
  return (
    <figure data-hero-books className="m-0">
      <div
        role="img"
        aria-label="Two sample hardcover photo books, a cream wedding book in front of a navy graduation book"
        className="relative mx-auto aspect-[5/4] w-full max-w-[34rem]"
      >
        {/* The showcase covers are shown plain: the template corner art is left for the editor. */}
        <div aria-hidden="true" className="pointer-events-none select-none [&_[data-kit-art]]:hidden">
          <div className="absolute left-[3%] top-[3%] w-[45%] -rotate-[5deg]">
            <Book template={BEHIND} />
          </div>
          <div className="absolute bottom-0 right-[5%] w-[56%] rotate-[2deg] drop-shadow-[0_28px_28px_rgb(46_29_16/0.22)]">
            <Book template={FRONT} />
          </div>
        </div>
      </div>
      <figcaption className="mt-5 text-center text-xs leading-[1.5] text-muted-foreground">
        Sample covers from our templates, shown with demonstration photographs.
      </figcaption>
    </figure>
  );
}
