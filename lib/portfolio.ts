import { pieces, type StudioPiece } from "./studio-art";

import { suppliedProjects, isSuppliedProject } from "./supplied-portfolio";

const jackets = [
  [
    "river-of-salt",
    "River of Salt",
    "Literary fiction",
    "A canoe crossing a teal estuary in the last light of day.",
    "The current cuts diagonally beneath the serif title. At small sizes the canoe becomes a single mark against the water.",
  ],
  [
    "wonder",
    "The Habit of Wonder",
    "Psychology",
    "A scarlet flower beneath a bold black title.",
    "A few tightly packed words give way to a single, expansive bloom. The change in scale carries the idea behind the book.",
  ],
  [
    "clockwork",
    "The Clockwork Whale",
    "Children’s fiction",
    "A brass whale with tiny glowing windows swimming through a green sea.",
    "The lantern light in the portholes sets up a question for a young reader. Who lives inside the whale?",
  ],
  [
    "silence",
    "In Praise of Silence",
    "Philosophy",
    "A solitary pine and a red sun over snow.",
    "The white space above the tree does much of the work. A thin italic line gives the reader a pause between the heavier words.",
  ],
  [
    "june",
    "Meet Me in June",
    "Romance",
    "Two figures on a jetty under an arch of lemons.",
    "The sweep of the hand lettering follows the coast. Blue water and lemon yellow give the jacket the colour of a summer postcard.",
  ],
  [
    "cinders",
    "Crown of Cinders",
    "Fantasy",
    "A gold phoenix on a wine-red background.",
    "The wings frame the title and draw the eye back to the small crown below. Gold lines against deep red recall an ornate binding.",
  ],
  [
    "game-plan",
    "The Long Game Plan",
    "Business",
    "A white staircase beneath navy lettering on orange.",
    "The rising steps give the bold type a direction. The same device can run through chapter openers and presentation graphics.",
  ],
  [
    "grace",
    "Grace at Daybreak",
    "Faith & spirituality",
    "Wildflowers in soft light at sunrise.",
    "The deep plum lettering keeps its contrast against the clouds. Open space over the hills gives the title a quiet rhythm.",
  ],
  [
    "last-train",
    "Last Train North",
    "Crime thriller",
    "A solitary figure beside a train under a vivid yellow title.",
    "The figure stands still while the train rushes past. Close-set capitals make the title feel as urgent as the scene.",
  ],
  [
    "borrowed-rooms",
    "Borrowed Rooms",
    "Memoir",
    "Sunlight passing through several empty rooms.",
    "Repeated door frames turn an empty interior into a sequence of memories. The title sits above the first threshold.",
  ],
  [
    "silk",
    "The Silk Archivist",
    "Historical fiction",
    "A crane and blossoms embroidered on emerald silk.",
    "A line of gold thread links the crane to the lettering. The fabric makes the subject of the archive tangible.",
  ],
  [
    "wild-atlantic",
    "Wild Atlantic",
    "Nature writing",
    "A woodcut lighthouse surrounded by waves.",
    "A limited palette makes the waves legible from a distance. The red horizon separates the title from the breaking surf.",
  ],
] as const;
export const covers: StudioPiece[] = jackets.map(
  ([id, title, genre, alt, detail]) => ({
    id,
    title,
    genre,
    alt,
    detail,
    craft: "Cover design",
    service: "book-cover-design",
  }),
);
const art: StudioPiece[] = [
  [
    "whale-city",
    "The Clockwork Whale",
    "A brass whale over a city under the sea.",
    "The curve of the shoal guides the reader across the spread, from the little houses to the whale’s illuminated windows.",
  ],
  [
    "pip-moon",
    "Pip and the Pocket Moon",
    "A fox chasing the moon with a net.",
    "Pip’s leap crosses the fold. The moon and the fox’s face sit clear of the centre so the binding won’t obscure them.",
  ],
  [
    "market-day",
    "Ama’s Market Day",
    "A girl and her dog racing through a coastal market.",
    "The red bicycle and yellow dress give the eye a path through the busy market. The dog keeps pace just behind the front wheel.",
  ],
  [
    "field-mouse",
    "The Lantern Keeper",
    "A mouse in a red scarf exploring a forest of mushrooms.",
    "The warm lanterns mark a trail for the mouse. Oversized mushrooms tell us how far a small traveller must walk.",
  ],
].map(([id, title, alt, detail]) => ({
  id,
  title,
  alt,
  detail,
  genre: "Children’s fiction",
  craft: "Illustration",
  service: "graphic-design",
}));
export const layouts = [
  [
    "river-of-salt",
    "The crossing",
    "By the time I reached the water the tide was already on its way out. An empty canoe lay on its side, half in the reeds, one end painted the colour of a ripe plum.",
    "For a long time I had remembered the river as a straight line. Now I could see the bends, the little inlets, the pools of still green water left behind by the tide.",
    "My brother’s letter had arrived on a Thursday. There was no address on the envelope and the letter itself was only a map. He had drawn a small circle around a stand of trees on the opposite bank.",
    "A chapter opening with a large drop capital and generous inner margins.",
  ],
  [
    "game-plan",
    "Time to think",
    "Every Monday the team met for an hour to discuss the week ahead. By Tuesday the plan had changed. By Friday no one could remember what the meeting had been for.",
    "One morning the chair left a blank sheet of paper on every seat. At the top of each page was a single question.",
    "Which decision will still matter in a year?",
    "A bold chapter number leads into a short exercise, with a question set apart for reflection.",
  ],
  [
    "borrowed-rooms",
    "The blue key",
    "There were seven keys on my mother’s ring. I knew the heavy one for the front door, the narrow one for the post box and the tiny brass one that opened the case of her old sewing machine.",
    "The blue key was a mystery. It had been painted by hand and the paint had worn away at the edges where her thumb rested.",
    "I took it with me when I went back to the house. It was the first time in years I had walked up that path without hearing her call from the kitchen window.",
    "A quiet memoir spread pairs an italic chapter title with an opening passage.",
  ],
  [
    "wild-atlantic",
    "At the edge of the map",
    "On the western side of the island the houses turn their backs to the sea. Their windows face the shelter of the hill. A line of low stone walls runs all the way to the headland.",
    "Beyond the walls the path narrows. The grass is short and silvered with salt. I stop where the ground falls away and watch the birds ride the air rising off the cliff.",
    "For a moment a gannet hangs perfectly still. Then its wings fold back and it drops like a stone into the blue.",
    "A coastal field note uses a running title and colour to guide the reader through the section.",
  ],
];
const spreads = layouts.map(([key, , , , , detail]) => ({
  ...covers.find((c) => c.id === key)!,
  id: key + "-pages",
  craft: "Book formatting",
  service: "book-formatting",
  alt: detail,
  detail,
}));
const [a, b, c, d, e, f, g, h, i, j, k, l] = covers;
const originalProjects = [
  a,
  b,
  spreads[0],
  art[0],
  c,
  d,
  art[2],
  e,
  f,
  spreads[1],
  g,
  h,
  art[1],
  i,
  j,
  spreads[2],
  k,
  l,
  spreads[3],
  art[3],
  ...pieces,
];
export const projects: StudioPiece[] = [
  ...suppliedProjects,
  ...originalProjects.slice(0, 13),
];
export const groups = [
  "All work",
  "Covers",
  "Formatting",
  "Illustrations",
  "Production",
  "Marketing",
];
export function groupOf(piece: StudioPiece) {
  if (covers.includes(piece) || piece.service === "book-cover-design")
    return "Covers";
  if (piece.service === "book-formatting") return "Formatting";
  if (piece.service === "graphic-design") return "Illustrations";
  return [
    "amazon-kdp",
    "audiobook-production",
    "editing-proofreading",
  ].includes(piece.service)
    ? "Production"
    : "Marketing";
}
export function isJacket(piece: StudioPiece) {
  return isSuppliedProject(piece.id) || covers.some((c) => c.id === piece.id);
}
