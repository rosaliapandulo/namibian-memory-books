import { getOccasion, type OccasionId } from "@/lib/occasions";

/** An occasion is shown using its dedicated text-free 3D book mockup image. */
export function OccasionCover({ id, className }: { id: OccasionId; className?: string }) {
  const occasion = getOccasion(id);
  if (!occasion) return null;
  const { image } = occasion;
  return (
    <div aria-hidden="true" className={className}>
      <img
        src={image.src}
        srcSet={image.srcSet}
        width={image.width}
        height={image.height}
        alt=""
        loading="lazy"
        decoding="async"
        style={image.position ? { objectPosition: image.position } : undefined}
        className="size-full object-cover"
      />
    </div>
  );
}
