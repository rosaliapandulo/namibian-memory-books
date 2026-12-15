import { cn } from "@/lib/utils";

import type { OccasionId } from "@/lib/occasions";

export const OCCASION_COVERS = {
  wedding: { title: "Our wedding", tone: "linen", photo: "/samples/thumb/wedding-field.webp" },
  birthday: { title: "Happy birthday", tone: "rose" },
  graduation: { title: "Graduation", tone: "ink" },
  baby: { title: "The first year", tone: "rose", photo: "/samples/thumb/baby-feet-held.webp" },
  travel: { title: "Our travels", tone: "ink", photo: "/samples/thumb/dunes.webp" },
  family: { title: "Our family", tone: "linen" },
} as const satisfies Record<
  OccasionId,
  {
    title: string;
    tone: "ink" | "linen" | "rose";
    photo?: string;
  }
>;

export function BookCoverArtwork({
  title,
  photo,
  tone,
  className,
}: {
  title: string;
  photo?: string | undefined;
  tone: "ink" | "linen" | "rose";
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex aspect-square flex-col justify-center gap-[8%] overflow-hidden rounded-[3px] px-[12%] text-center shadow-[0_15px_19px_-10px_#2e1d1066]",
        tone === "ink" && "bg-[#202b49] text-[#fff6e7]",
        tone === "linen" && "bg-[#eee5d1] text-[#2e1d10]",
        tone === "rose" && "bg-[#ecdbd7] text-[#2e1d10]",
        className,
      )}
    >
      <div className="absolute inset-y-0 left-0 w-[5%] bg-black/15" />
      {photo && (
        <img
          src={photo}
          alt=""
          width={640}
          height={426}
          decoding="async"
          className="aspect-[4/3] w-full border-4 border-[#fffdf9] object-cover"
        />
      )}
      <span className="font-display text-[clamp(1rem,2vw,1.55rem)] leading-tight">{title}</span>
    </div>
  );
}
