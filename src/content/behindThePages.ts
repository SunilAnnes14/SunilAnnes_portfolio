import type { StaticImageData } from "next/image";
import cover from "@/assets/behind-the-pages/cover.webp";
import contents from "@/assets/behind-the-pages/contents.webp";
import timeline from "@/assets/behind-the-pages/timeline.webp";
import artGallery from "@/assets/behind-the-pages/art-gallery.webp";
import aiCrossword from "@/assets/behind-the-pages/ai-crossword.webp";
import teamLumora from "@/assets/behind-the-pages/team-lumora.webp";

export interface BehindPageImage {
  src: StaticImageData;
  alt: string;
  caption: string;
}

export const behindThePages = {
  id: "behind-pages",
  label: "Editorial",
  title: "Behind the Pages",
  selectedTitle: "Selected pages",
  role: "Editorial Head, NEXUS",
  department: "Department of Artificial Intelligence and Data Science, LICET",
  description:
    "As Editorial Head of the department association, I worked on Lumora, a 68-page magazine released with STRATA'26. It records the department's year: events, research, student and faculty achievements, writing, art and puzzles.",
  cover: {
    src: cover,
    alt: "Cover of Lumora, the second edition of the NEXUS department magazine",
    caption: "Lumora, second edition: cover",
  } satisfies BehindPageImage,
  insideTitle: "Inside the issue",
  inside: [
    {
      src: contents,
      alt: "Contents page of Lumora magazine",
      caption: "Contents",
    },
    {
      src: timeline,
      alt: "Department timeline spread from Lumora magazine",
      caption: "Department timeline",
    },
    {
      src: artGallery,
      alt: "Art gallery page from Lumora magazine",
      caption: "Art gallery",
    },
    {
      src: aiCrossword,
      alt: "AI crossword page from Lumora magazine",
      caption: "AI crossword",
    },
  ] satisfies BehindPageImage[],
  scenesTitle: "Behind the scenes",
  team: {
    src: teamLumora,
    alt: "Team Lumora photograph",
    caption: "Team Lumora",
  } satisfies BehindPageImage,
};

export const selectedPages = [
  behindThePages.cover,
  ...behindThePages.inside,
  behindThePages.team,
] satisfies BehindPageImage[];

