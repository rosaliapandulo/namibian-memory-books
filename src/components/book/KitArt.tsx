import { NamibiaClipart } from "./NamibiaClipart";
import { kitArtFor, type KitRole, type LookKit } from "@/lib/book/look-kit";

/**
 * The corner art of a look kit for one role (cover, start page or accent page). It sits inside its own clipped box, so a piece
 * that starts past the page edge is cut by the edge, as a printed bleed would be. It never takes clicks and is hidden from screen readers.
 */
export function KitArt({ kit, role }: { kit: LookKit; role: KitRole }) {
  const pieces = kitArtFor(kit, role);
  if (!pieces.length) return null;
  return <div data-kit-art={role} aria-hidden="true" className="nmb-kit-art absolute inset-0 z-[5] overflow-hidden">
    {pieces.map((a, i) => <NamibiaClipart key={i} id={a.clip} className="absolute" style={{ left: `${a.x}%`, top: `${a.y}%`, width: `${a.w}%`, height: `${a.h}%`, opacity: a.opacity, transform: a.rotation ? `rotate(${a.rotation}deg)` : undefined }} />)}
  </div>;
}
