import type { StudioPiece } from "./studio-art";

const books = [
  ["the-man-i-was-never-supposed-to-love", "The Man I Was Never Supposed to Love", "Romance", true, true],
  ["mis-organos-guardan-memorias", "Mis órganos guardan memorias", "Health & memoir", true, true],
  ["a-stroke-of-faith-virginia-216", "A Stroke of Faith Virginia 216", "Faith & memoir", true, true],
  ["raices-de-esperanza", "Raíces de Esperanza", "Memoir", true, false],
  ["three-chicago-love-stories", "Three Chicago Love Stories", "Romance", true, true],
  ["becoming-strong", "Becoming Strong", "Children’s devotional", true, false],
  ["computers-scientific-weapon-of-control", "Computers: Scientific Weapon of Control", "Technology & history", true, false],
  ["grown-woman-feng-shui", "Grown Woman Feng Shui", "Wellness", true, false],
  ["la-mujer-de-los-22-mundiales", "La mujer de los 22 mundiales", "Sports history", true, false],
  ["master-the-martini", "Master the Martini", "Food & drink", true, false],
  ["olivia", "Olivia", "Fiction", true, false],
  ["overcoming-procrastination", "Overcoming Procrastination", "Personal development", true, false],
  ["rompi-mis-cadenas", "Rompí mis cadenas", "Memoir", true, false],
  ["unbroken", "Unbroken", "Memoir", true, false],
  ["the-strange-sound", "The Strange Sound", "Thriller", false, true],
  ["lessons-for-the-little-me", "Lessons for the Little Me", "Illustrated book", false, true],
  ["31-days-of-becoming-a-stronger-man", "31 Days of Becoming a Stronger Man", "Personal development", false, true],
  ["the-thankful-life", "The Thankful Life", "Faith & reflection", false, true],
  ["the-journey-within", "The Journey Within", "Personal development", false, true],
] as const;

export const suppliedProjects: StudioPiece[] = books.map(
  ([id, title, genre, hasManuscript, hasCover]) => ({
    id,
    title,
    genre,
    craft: hasManuscript ? "Book formatting" : "Cover design",
    service: hasManuscript ? "book-formatting" : "book-cover-design",
    alt: hasCover
      ? `Supplied cover for ${title}.`
      : `Original typographic cover study for ${title}.`,
    detail: hasManuscript
      ? `Explore ten selected interior pages from ${title}.`
      : `Explore the cover and an original Story House sample written for this visual study.`,
  }),
);
const manuscriptIds = new Set<string>(
  books.filter((entry) => entry[3]).map((entry) => entry[0]),
);
export function suppliedPageImages(id: string) {
  return manuscriptIds.has(id)
    ? Array.from(
        { length: 10 },
        (_, i) => `/reading/${id}-${String(i + 1).padStart(2, "0")}.webp`,
      )
    : undefined;
}
export function isSuppliedProject(id: string) {
  return books.some((entry) => entry[0] === id);
}
