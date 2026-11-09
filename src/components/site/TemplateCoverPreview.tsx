import { BookCover } from "@/components/book/BookPage";
import type { BookTemplate } from "@/lib/book/types";
import { DEFAULT_CROP } from "@/lib/book/design";

/** Renders a template's cover with a sample photo — used on storefront pages. */
export function TemplateCoverPreview({
  template,
  image,
  coverType = "hardcover",
  aspect = 1,
  className,
}: {
  template: BookTemplate;
  image: string;
  coverType?: string;
  aspect?: number;
  className?: string;
}) {
  return (
    <BookCover
      cover={{
        title: template.coverTitle,
        subtitle: template.coverSubtitle,
        imageId: "sample",
        crop: DEFAULT_CROP,
      }}
      template={template}
      coverType={coverType}
      aspect={aspect}
      images={{ sample: { id: "sample", url: image, width: 1024, height: 1280 } }}
      className={className}
    />
  );
}
