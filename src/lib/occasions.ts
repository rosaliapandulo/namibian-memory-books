import wedding from "@/assets/occasion-wedding.jpg";
import birthday from "@/assets/occasion-birthday.jpg";
import graduation from "@/assets/occasion-graduation.jpg";
import baby from "@/assets/occasion-baby.jpg";
import travel from "@/assets/occasion-travel.jpg";
import family from "@/assets/occasion-family.jpg";
import memorial from "@/assets/covers-stack.jpg";

export type OccasionId = "wedding" | "birthday" | "graduation" | "baby" | "travel" | "family" | "memorial";

export interface Occasion {
  id: OccasionId;
  name: string;
  tagline: string;
  description: string;
  image: string;
  suggestedSize: string;
}

export const OCCASIONS: Occasion[] = [
  {
    id: "wedding",
    name: "Weddings and anniversaries",
    tagline: "Your wedding day, in print",
    description:
      "From the first look to the last dance. One album for the two of you, and a copy for each set of parents.",
    image: wedding,
    suggestedSize: "portrait-a4",
  },
  {
    id: "birthday",
    name: "Birthdays",
    tagline: "A year of birthdays in one book",
    description:
      "Milestone birthdays, surprise parties and a year in pictures. A gift they can keep on the shelf.",
    image: birthday,
    suggestedSize: "square-20",
  },
  {
    id: "graduation",
    name: "Graduations and school memories",
    tagline: "The cap, the gown and the people who cheered",
    description:
      "Campus days, capping ceremonies and the people who cheered them on, in one book.",
    image: graduation,
    suggestedSize: "square-20",
  },
  {
    id: "baby",
    name: "Babies and first-year memories",
    tagline: "The first year in photos",
    description:
      "Keep the first smile, the first steps and the first birthday cake in one book.",
    image: baby,
    suggestedSize: "square-20",
  },
  {
    id: "travel",
    name: "Travel and adventures",
    tagline: "From the Namib to the world",
    description:
      "Sossusvlei sunrises, Etosha waterholes and Swakop weekends. Your adventures, page by page.",
    image: travel,
    suggestedSize: "landscape-a4",
  },
  {
    id: "family",
    name: "Family memories and heritage",
    tagline: "Braais, reunions and grandparents",
    description:
      "Braais, reunions and grandparents' stories. A family book for the whole family to flip through.",
    image: family,
    suggestedSize: "square-30",
  },
  {
    id: "memorial",
    name: "Memorial books",
    tagline: "In memory of someone dear",
    description: "Photographs and stories of someone you miss, in one book to keep.",
    image: memorial,
    suggestedSize: "square-20",
  },
];

export function getOccasion(id: string): Occasion | undefined {
  return OCCASIONS.find((o) => o.id === id);
}
