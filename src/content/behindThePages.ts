import type { StaticImageData } from "next/image";
import contents from "@/assets/behind-the-pages/contents.webp";
import timeline from "@/assets/behind-the-pages/timeline.webp";
import artGallery from "@/assets/behind-the-pages/art-gallery.webp";
import aiCrossword from "@/assets/behind-the-pages/ai-crossword.webp";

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
};

export const selectedPages = [
  ...behindThePages.inside,
] satisfies BehindPageImage[];
