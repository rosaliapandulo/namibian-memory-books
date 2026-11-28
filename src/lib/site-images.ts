// Site picture set: the hero and one picture per occasion, calendars and prints-and-boxes.
// All are WebP, made from the supplied JPG masters (which stay out of src and public).
// Cards come in 480 and 800 wide; the hero in 768 and 1376 wide (no upscaling).
import hero768 from "@/assets/site/hero-768.webp";
import hero1376 from "@/assets/site/hero-1376.webp";
import wedding480 from "@/assets/site/wedding-480.webp";
import wedding800 from "@/assets/site/wedding-800.webp";
import birthday480 from "@/assets/site/birthday-480.webp";
import birthday800 from "@/assets/site/birthday-800.webp";
import graduation480 from "@/assets/site/graduation-480.webp";
import graduation800 from "@/assets/site/graduation-800.webp";
import family480 from "@/assets/site/family-480.webp";
import family800 from "@/assets/site/family-800.webp";
import baby480 from "@/assets/site/baby-480.webp";
import baby800 from "@/assets/site/baby-800.webp";
import travel480 from "@/assets/site/travel-480.webp";
import travel800 from "@/assets/site/travel-800.webp";
import memorial480 from "@/assets/site/memorial-480.webp";
import memorial800 from "@/assets/site/memorial-800.webp";
import calendars480 from "@/assets/site/calendars-480.webp";
import calendars800 from "@/assets/site/calendars-800.webp";
import prints480 from "@/assets/site/prints-and-boxes-480.webp";
import prints800 from "@/assets/site/prints-and-boxes-800.webp";

/** One picture with its widths. `position` is the focal point for a crop (CSS object-position). */
export interface SiteImage {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  position?: string;
}

/** The hero: 16:9, shown full width. Its focal point is the family on the tailgate. */
export const HERO_IMAGE: SiteImage = {
  src: hero768,
  srcSet: `${hero768} 768w, ${hero1376} 1376w`,
  width: 1376,
  height: 768,
  position: "40% 55%",
};

/** A 3:2 card picture. The focal point is for the 4:5 portrait tiles, which show about the middle half. */
function card(small: string, large: string, position: string): SiteImage {
  return { src: small, srcSet: `${small} 480w, ${large} 800w`, width: 800, height: 533, position };
}

export const SITE_IMAGES = {
  wedding: card(wedding480, wedding800, "61% 50%"),
  birthday: card(birthday480, birthday800, "62% 50%"),
  graduation: card(graduation480, graduation800, "50% 50%"),
  family: card(family480, family800, "28% 50%"),
  baby: card(baby480, baby800, "71% 50%"),
  travel: card(travel480, travel800, "62% 50%"),
  memorial: card(memorial480, memorial800, "38% 50%"),
  calendars: card(calendars480, calendars800, "50% 50%"),
  "prints-and-boxes": card(prints480, prints800, "71% 50%"),
} satisfies Record<string, SiteImage>;
