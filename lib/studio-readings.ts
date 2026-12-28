import { layouts, projects } from "./portfolio";

import { suppliedPageImages, isSuppliedProject } from "./supplied-portfolio";
import { suppliedReading } from "./supplied-readings";

// Original studies share an opening across related editions.
const openings: Record<string, [string, string, string, string]> = {
  wonder: [
    "The fifth petal",
    "On the last day of term, I gave each person in the room a flower and asked them to draw it from memory. There was a small rebellion. The flowers were right there.",
    "We turned our chairs around. Every drawing had five petals. When we looked back at the windowsill, the poppies were wearing four.",
    "For the rest of that afternoon I kept thinking about the extra petal. When did we put it there? And what else had we brought into the room with us?",
  ],
  clockwork: [
    "A knock from below",
    "Every clock in the city struck twelve. Every clock except the one in Bea’s pocket. That one sneezed.",
    "A little brass door swung open beneath the six. Out came a bubble, and inside the bubble was a voice. “Please wind the whale. We’re sinking.”",
    "Bea ran to the window. A great golden eye looked back at her through the glass. The whale was wearing her grandfather’s spectacles.",
  ],
  silence: [
    "The interval",
    "The piano tuner waited long after the note had died. I was sitting on the stairs with my coat on, impatient for the lesson to begin.",
    "“What can you hear now?” he asked. A bus going past. My sleeve against the banister. The small complaint of a spring beneath his stool.",
    "He played the note again. This time I could hear the room taking it in, each surface giving back a slightly different answer.",
  ],
  june: [
    "The wrong pier",
    "At a quarter past six I had two tickets to Capri, a paper bag of lemons and a very good view of my ferry leaving from the opposite pier.",
    "“You always did like a dramatic entrance.” I knew that voice. I had spent three summers trying to forget it and one winter hoping it would call.",
    "Leo held out a motorcycle helmet. “We can catch it at the next stop.” I gave him the lemons. We were halfway up the hill before I thought to ask why he was there.",
  ],
  cinders: [
    "The ashes of kings",
    "On the morning of the coronation, the crown was still too hot to touch. The goldsmiths brought it to the chapel on a bed of black sand.",
    "My sister slipped her hand into mine. Beneath the bells I heard the soft scrape of a beak against a shell. A hairline crack ran down the largest ruby.",
    "“Do you hear it too?” she whispered. The court went to its knees. A single feather, bright as a coal, floated down between us.",
  ],
  grace: [
    "Before the kettle sings",
    "My grandmother said her first prayer of the day with the kitchen door open. In winter she stood in her slippers on the cold tiles and let the wind in.",
    "I asked her once why she did it. She pointed to the narrow strip of light between the houses. “If I get busy,” she said, “I can miss the whole thing.”",
    "This morning I left my phone on the table and stepped outside. For the length of a kettle’s song, I had nowhere else to be.",
  ],
  "last-train": [
    "Platform six",
    "The last train north arrived with every light on and nobody aboard. I walked the length of the platform twice before I called it in.",
    "Control asked me to check the cab. The driver’s coat hung on its hook, still dripping from the rain. A phone vibrated on the dash.",
    "The screen lit up with a photograph of my daughter. She was standing on this very platform, in the red boots I had bought her yesterday.",
  ],
  silk: [
    "The imperial inventory",
    "The clerk counted bolts of silk by the light of a single lamp. I entered each length in the ledger, leaving a finger’s width for the seal.",
    "When we reached the green brocade, he turned away. In the fold of a crane’s wing, someone had stitched nine small characters in gold.",
    "I dipped my brush in the ink. The first three characters spelled my family name, forbidden in the capital since the year of the flood.",
  ],
  "market-day": [
    "A basket for Auntie",
    "Ama had a red bicycle, a yellow dress and a very important job. She had to get twelve oranges to Auntie before the first boat came in.",
    "At the pepper stall, Kofi barked. An orange bounced past his nose. Then another. Then another! There was a hole in the bottom of the basket.",
    "Ama took off her sun hat and tied it under the basket. Kofi brought back the last orange, very gently, between his teeth.",
  ],
  "field-mouse": [
    "The smallest light",
    "Moss lit the first lantern when the sun touched the hill. He lit the next beneath a spotted mushroom. By the seventh, his paws were cold.",
    "Somewhere in the dark a beetle called, “Wait for me!” Moss held his lantern high. He could see two feelers waving above a fallen leaf.",
    "All the way home, the beetle walked beside him. At the gate she opened her wings. Under each one shone a tiny green light.",
  ],
  "pip-moon": [
    "A hole in the sky",
    "Pip found the moon in a puddle at the bottom of the garden. He scooped it up with his fishing net and tucked it into his pocket.",
    "On the walk home the owls bumped into branches. The moths flew in circles. Even the stars seemed to be looking for something.",
    "Pip climbed the tallest tree. He turned his pocket inside out and shook it hard. Out fell a button, three crumbs and a long silver ladder.",
  ],
  "mango-season": [
    "The first fruit",
    "The mangoes fell all night. In the morning my mother sent me into the yard with a blue enamel bowl and strict instructions to leave the bruised ones for the birds.",
    "Auntie Esi was already there, sitting on a suitcase in the shade of the tree. She wore the same green shoes she had worn the day she left.",
    "“You’ve grown,” she said. I was thirty-four. I put the bowl down between us and went back inside to tell my mother.",
  ],
  "table-in-sicily": [
    "Oranges with fennel",
    "At the market in Catania the fruit seller cut an orange across its middle. The flesh was dark as wine. He handed me half and pointed to the stall where his sister sold fennel.",
    "For two people, peel three blood oranges over a shallow dish to catch the juice. Slice them into rounds. Shave a small fennel bulb as thinly as you can.",
    "Layer the fennel and oranges on a plate. Whisk olive oil and a pinch of salt into the reserved juice. Spoon it over the fruit and finish with torn mint and black olives.",
  ],
  "night-cartographer": [
    "The moving mountain",
    "Every night I climbed the observatory stairs with a roll of blank paper. By dawn I would have a map of the pass, good until the next sunset.",
    "My apprentice thought the mountains moved when we slept. I had watched them long enough to know they moved whenever we looked away.",
    "Tonight a line of lanterns was climbing the eastern slope. I told the boy to fetch my charcoal and, whatever happened, to keep his eyes on the ridge.",
  ],
  "no-witness": [
    "The bend",
    "At the bend in the road the headlights picked out an empty chair. Four wooden legs stood squarely on the white line. There was a folded coat across the back.",
    "I stopped the car. In the sudden quiet I could hear a radio playing somewhere in the trees. The announcer was reading out the registration of a missing vehicle.",
    "I knew the last three letters before he said them. I had been looking at them in my rear-view mirror for the past ten miles.",
  ],
  "love-unfolded": [
    "The paper florist",
    "Every Friday a paper tulip appeared in the letterbox of flat six. I had collected eleven by the time I noticed the writing on the inside of a petal.",
    "I eased the first flower apart on the kitchen table. It was a map of the neighbourhood, drawn in blue ink. A tiny cross marked the bakery where we had met.",
    "The twelfth flower arrived a day early. This time there were two crosses and a pencilled question in the margin. “Still take your coffee black?”",
  ],
  "quiet-inheritance": [
    "The sewing tin",
    "My father left me a biscuit tin full of buttons. My brothers had spent the afternoon dividing the tools and I had been too tired to argue.",
    "At home I tipped the buttons out on a towel. Among the grey and brown discs was a small wooden boat with two holes through its sail.",
    "I knew it from a photograph of my first day at school. He had saved the buttons from every coat I ever grew out of.",
  ],
  "useful-constraint": [
    "One sheet of paper",
    "Our first catalogue had room for eight products. We had thirty-one to sell. By lunchtime every department had made a persuasive case for taking the entire page.",
    "Then the printer called. We had an hour. Someone suggested we choose the eight products a new customer could use together on the first day.",
    "That question gave us a catalogue and, by accident, a starter kit. Try the same exercise with your offer. What belongs in the first box?",
  ],
  "small-weather": [
    "Laundry",
    "A cloud comes down\nto try the sleeves\nof my father’s shirt.\n\nThe line dips low\nunder the weight\nof so much sky.",
    "By noon the wind\nhas buttoned it wrong,\none cuff caught\nin the neighbour’s pear tree.\n\nI leave it there.",
    "At dusk I bring in\na little of the weather,\nfold it twice\nand put it away\nin the bottom drawer.",
  ],
  "orbital-winter": [
    "The long eclipse",
    "We lost the sun at breakfast. The station lights came up a fraction too late and for three seconds the only thing I could see was the red curve of the planet.",
    "The eclipse was scheduled to last eleven months. We had spent two years growing enough wheat under lamps to keep six people alive until spring.",
    "At noon the docking alarm sounded. A seventh name appeared on the crew manifest, followed by a request for permission to come aboard.",
  ],
  "slow-roads": [
    "The lake bus",
    "The bus to the lake left when the driver had finished his chess game. I bought a newspaper and settled on the low wall beside the square.",
    "By the third morning I knew enough to sit beside his opponent. From there I could see the road we would take, a pale thread through the olive groves.",
    "We reached the water at four. The driver handed me the board and a cloth bag of pieces. “Tomorrow,” he said, “you play.”",
  ],
  "hidden-orchard": [
    "The hollow tree",
    "In February the oldest apple tree in the orchard looks empty. Stand quietly beside it for ten minutes and the bark begins to move.",
    "A treecreeper works its way up the trunk in a loose spiral. Its tail braces against the bark as it probes each narrow crack with a curved bill.",
    "At the first fork the bird drops away. I follow it to the foot of the next tree, where the whole careful ascent begins again.",
  ],
  headland: [
    "The Last Light",
    "The tide had taken the lower steps. From the house above the harbour, Mara watched the fishing boats turn for home.\n\nOne by one their lamps came on. Across the bay the headland stayed dark.",
    "She counted the boats again. The smallest was still outside the breakwater, its bow turned towards the rocks. Someone on deck was waving a white cloth.",
    "Mara ran down to the quay. In her pocket the key to the lighthouse struck against the coins she had been saving for the morning ferry.",
  ],
  lighthouse: [
    "The missed night",
    "My father lit the lamp at dusk. Three months after we buried him, he missed a night.",
    "I was washing up when the call came from the harbour. The voice at the other end was careful, as if we had both agreed to leave one particular question alone.",
    "I dried my hands. On the hook by the door hung his oilskin, its pockets full of the matches I had put there that morning.",
  ],
};
for (const [id, heading, a, b, c] of layouts) openings[id] = [heading, a, b, c];
export function studioReading(id: string) {
  if (isSuppliedProject(id)) {
    const original = suppliedReading(id);
    return {
      heading: original?.heading ?? "Selected pages",
      pages: original?.pages ?? [],
      pageImages: suppliedPageImages(id),
      sampleKind: original ? ("original" as const) : ("source" as const),
    };
  }
  const key = id.startsWith("headland-")
    ? "headland"
    : id === "lighthouse-line-edit"
      ? "lighthouse"
      : id === "whale-city"
        ? "clockwork"
        : id === "pocket-moon"
          ? "pip-moon"
          : id.replace(/-pages$/, "");
  const [heading, ...pages] = openings[key];
  const art = projects.find(
    (p) =>
      p.craft === "Illustration" &&
      (p.id === key || (key === "clockwork" && p.id === "whale-city")),
  );
  return {
    heading,
    pages,
    illustration: art ? { id: art.id, alt: art.alt } : undefined,
  };
}
