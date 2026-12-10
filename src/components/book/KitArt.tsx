import { NamibiaClipart } from "./NamibiaClipart";
import { kitArtEntries, type KitRole, type LookKit } from "@/lib/book/look-kit";

/**
 * The corner art of a look kit for one role (cover, start page or accent page). It sits inside its own clipped box, so a piece
 * that starts past the page edge is cut by the edge, as a printed bleed would be. It never takes clicks and is hidden from screen readers.
 */
export function KitArt({ kit, role, edited }: { kit: LookKit; role: KitRole; edited?: readonly string[] | undefined }) {
  const pieces = kitArtEntries(kit, role, edited);
  if (!pieces.length) return null;
  return <div data-kit-art={role} aria-hidden="true" className="nmb-kit-art absolute inset-0 z-[5] overflow-hidden">
    {pieces.map(({ art: a, key }) => <NamibiaClipart key={key} id={a.clip} className="absolute" style={{ left: `${a.x}%`, top: `${a.y}%`, width: `${a.w}%`, height: `${a.h}%`, opacity: a.opacity, transform: a.rotation ? `rotate(${a.rotation}deg)` : undefined }} />)}
  </div>;
}
