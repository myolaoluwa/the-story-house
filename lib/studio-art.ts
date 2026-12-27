export type StudioPiece = {
  id: string;
  title: string;
  genre: string;
  craft: string;
  service: string;
  alt: string;
  detail: string;
};

export const pieces: StudioPiece[] = [
  {
    id: "mango-season",
    title: "The Mango Season",
    genre: "Literary fiction",
    craft: "Cover design",
    service: "book-cover-design",
    alt: "An ochre and ivory jacket with a painted profile framed by tropical leaves.",
    detail:
      "The portrait faces into the title. A break in the foliage gives the lettering space to hold its own at thumbnail size.",
  },
  {
    id: "table-in-sicily",
    title: "A Table in Sicily",
    genre: "Food & travel",
    craft: "Interior design",
    service: "book-formatting",
    alt: "A spread pairing a full page of blood oranges with a spare illustrated title page.",
    detail:
      "The orange branch carries the colour of the photograph across the gutter. Generous margins leave room for the reader to pause before the recipes begin.",
  },
  {
    id: "night-cartographer",
    title: "The Night Cartographer",
    genre: "Fantasy",
    craft: "Audiobook production",
    service: "audiobook-production",
    alt: "A navy and gold mountain jacket beside a recording microphone and headphones.",
    detail:
      "For a fantasy recording, start with a pronunciation sheet for place names. A short listening sample can establish how the narrator moves between the mapmaker’s voice and the world beyond the mountains.",
  },
  {
    id: "no-witness",
    title: "No Witness",
    genre: "Crime thriller",
    craft: "Cover typography",
    service: "book-cover-design",
    alt: "Headlights cutting through a dark forest below condensed yellow lettering.",
    detail:
      "The large yellow title draws the eye first. A second, much smaller light at the bend in the road gives the reader a reason to look again.",
  },
  {
    id: "pocket-moon",
    title: "Pip and the Pocket Moon",
    genre: "Children’s fiction",
    craft: "Illustration",
    service: "graphic-design",
    alt: "A little orange fox leaping towards a golden crescent against a painted blue sky.",
    detail:
      "Pip’s leap carries the eye from the bottom of the page to the moon. The curve of the lettering follows the same path.",
  },
  {
    id: "love-unfolded",
    title: "Love, Unfolded",
    genre: "Romance",
    craft: "Launch campaign",
    service: "book-marketing",
    alt: "Tulips on an ivory romance cover, a matching postcard and a bookmark.",
    detail:
      "The tulip works as a single stem on a narrow bookmark and as a cluster on the postcard. Both pieces recall the jacket without repeating its entire design.",
  },
  {
    id: "quiet-inheritance",
    title: "The Quiet Inheritance",
    genre: "Memoir",
    craft: "Manuscript editing",
    service: "editing-proofreading",
    alt: "A pencil and editorial marks on the opening page of a memoir.",
    detail:
      "In a memoir, the distance between the narrator today and the person they remember can change from paragraph to paragraph. A line edit can clarify those shifts while keeping the writer’s cadence.",
  },
  {
    id: "useful-constraint",
    title: "The Useful Constraint",
    genre: "Business",
    craft: "Visual identity",
    service: "author-branding",
    alt: "A yellow business book with a red circle pressed between two black rules.",
    detail:
      "Two black rules and a red disc give a visual form to the idea of constraint. The same three shapes can identify a talk, newsletter or workshop.",
  },
  {
    id: "small-weather",
    title: "A Small Weather",
    genre: "Poetry",
    craft: "Ebook publishing",
    service: "amazon-kdp",
    alt: "A cloud engraving on a monochrome e-reader beside linen and tea.",
    detail:
      "The cloud relies on line weight and negative space to stay legible on an e-ink screen. Inside a poetry collection, test line breaks at several font sizes before release.",
  },
  {
    id: "orbital-winter",
    title: "Orbital Winter",
    genre: "Science fiction",
    craft: "Book trailer",
    service: "book-trailers",
    alt: "A spacecraft on a rose-coloured planet above a video editing timeline.",
    detail:
      "A single wide shot establishes the scale of the landscape. Hold on the empty horizon before revealing the title to suggest the isolation at the heart of the story.",
  },
  {
    id: "slow-roads",
    title: "Slow Roads",
    genre: "Travel writing",
    craft: "Social video",
    service: "social-media-marketing",
    alt: "An illustrated lakeside cover paired with a vertical lake scene on a phone.",
    detail:
      "The familiar tree line connects the illustrated cover to the opening frame of a vertical video. The lake stays in view even when the frame narrows.",
  },
  {
    id: "hidden-orchard",
    title: "The Hidden Orchard",
    genre: "Natural history",
    craft: "Author website",
    service: "author-websites",
    alt: "A laptop showing botanical illustrations and a serif title on an ivory book website.",
    detail:
      "The botanical plate gives the page a field-guide feel. The open space beside it lets the book title lead on desktop and leaves a natural break for a phone layout.",
  },
];

export function artFor(slug: string) {
  const related: Record<string, string> = {
    "book-writing": "quiet-inheritance",
    ingramspark: "mango-season",
    lulu: "table-in-sicily",
    "ugc-video": "slow-roads",
    "ai-video": "orbital-winter",
    "author-support": "small-weather",
  };
  return (
    pieces.find((piece) => piece.id === related[slug]) ??
    pieces.find((piece) => piece.service === slug)
  );
}
