import wedding from "@/assets/occasion-wedding.jpg";
import birthday from "@/assets/occasion-birthday.jpg";
import graduation from "@/assets/occasion-graduation.jpg";
import baby from "@/assets/occasion-baby.jpg";
import travel from "@/assets/occasion-travel.jpg";
import family from "@/assets/occasion-family.jpg";

export type OccasionId = "wedding" | "birthday" | "graduation" | "baby" | "travel" | "family";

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
    name: "Weddings",
    tagline: "Your vows, bound forever",
    description:
      "From the first look to the last dance — an heirloom album for the two of you, and copies for the parents.",
    image: wedding,
    suggestedSize: "portrait-a4",
  },
  {
    id: "birthday",
    name: "Birthdays",
    tagline: "Another year, beautifully kept",
    description:
      "Milestone birthdays, surprise parties and a year in pictures — a gift they'll actually keep.",
    image: birthday,
    suggestedSize: "square-20",
  },
  {
    id: "graduation",
    name: "Graduations",
    tagline: "Celebrate the achievement",
    description:
      "Campus days, capping ceremonies and the people who cheered them on, in one proud keepsake.",
    image: graduation,
    suggestedSize: "square-20",
  },
  {
    id: "baby",
    name: "Babies",
    tagline: "Tiny hands, first moments",
    description:
      "The first year goes by in a blink. Keep the first smile, first steps and first everything.",
    image: baby,
    suggestedSize: "square-20",
  },
  {
    id: "travel",
    name: "Travel",
    tagline: "From the Namib to the world",
    description:
      "Sossusvlei sunrises, Etosha waterholes and Swakop weekends — your adventures, page by page.",
    image: travel,
    suggestedSize: "landscape-a4",
  },
  {
    id: "family",
    name: "Family memories",
    tagline: "The stories we pass on",
    description:
      "Braais, reunions and grandparents' stories — a family book to share across generations.",
    image: family,
    suggestedSize: "square-30",
  },
];

export function getOccasion(id: string): Occasion | undefined {
  return OCCASIONS.find((o) => o.id === id);
}
