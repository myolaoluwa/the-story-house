// Original studio writing for cover-only projects. It is not attributed to the book's author.
const coverOnly: Record<string, { heading: string; pages: string[] }> = {
  "the-strange-sound": {
    heading: "The path through the pines",
    pages: [
      "At first, Mara thought the sound came from the road. Three low notes, spaced so evenly that she stopped counting her own steps.",
      "The road was empty. Her torch picked out pine needles, a ribbon of mist, and the bright edge of a sign that had fallen face down.",
      "She heard the notes again. They seemed closer this time, although she had not moved. She turned the sign over with her boot.",
      "The painted letters read KEEP TO THE PATH. Behind the sign, a narrow track ran away between the trees. Someone had cleared it recently.",
      "Mara called her brother. The call connected, but for several seconds she could hear only the same three notes, thin and distant.",
      "Then he answered. He said he was at home. She could hear the television behind him and the clink of a spoon against a mug.",
      "She asked about the path. He did not speak at once. When he did, he told her to put the sign back and walk towards the road.",
      "The torch dimmed. Far ahead, a pale ring opened in the mist. Mara stood still until its light settled on the path at her feet.",
      "There, pressed into the wet earth, were two sets of footprints. One set pointed towards the road. The other had been following her.",
    ],
  },
  "lessons-for-the-little-me": {
    heading: "A letter across the years",
    pages: [
      "Dear little me, you were right to keep your drawings. The people in them have changed, but I can still tell who made you laugh.",
      "You will move house more than once. Each time you will pack the blue pencil last, even when it is too short to hold properly.",
      "There will be mornings when you want to be taller, louder, faster. The things you notice quietly will matter just as much.",
      "Ask Grandma to tell the story of her first bicycle again. Write down the part about the hill. She always changes the ending.",
      "Keep the note from your teacher. She knew you could finish the picture after everybody else had put their paints away.",
      "When a friend asks you to draw beside them, make room. You do not have to choose between making something and being with someone.",
      "Some lines will go where you never meant them to go. Follow one for a little while before you decide it has spoiled the page.",
      "Years from now, I will find your sketchbook at the bottom of a box. The pages will smell faintly of the kitchen we grew up in.",
      "I will turn to the last drawing. You left a wide blank space beside yourself. I think you knew there was more to come.",
    ],
  },
  "31-days-of-becoming-a-stronger-man": {
    heading: "Day one: show up",
    pages: [
      "The first morning began before the alarm. I lay still, listening to rain touch the window, waiting for a reason to stay in bed.",
      "My boots were by the door. I had set them there the night before, when getting up early had sounded like a fine idea.",
      "I did not feel ready. I put one foot on the floor anyway. Then I made the bed so I would not climb back into it.",
      "Outside, the street was almost empty. The corner shop was opening its shutters and somebody was sweeping yesterday's leaves from the pavement.",
      "I walked to the end of the block. That was the whole plan. At the crossing, I chose to walk one block more.",
      "Halfway home, my breathing steadied. The rain had stopped. I noticed how much light was already gathering under the clouds.",
      "When I reached the door, I wrote down what I had done. No distance, no time. Just the fact that I had kept my word.",
      "There are days when a large promise helps. This morning needed a smaller one, something I could carry through the rain.",
      "Tomorrow I will put the boots by the door again. I know now that the first step can be enough to begin.",
    ],
  },
  "the-thankful-life": {
    heading: "The table in November",
    pages: [
      "The first cold evening arrived while the pie was still in the oven. We brought another chair from the bedroom and found a place for it.",
      "Aunt Ruth asked everyone to name something good from the week. My nephew said the bus had come on time. Nobody laughed.",
      "He had missed it twice the week before. Getting to school before the bell had changed the shape of his whole morning.",
      "My sister chose a phone call. She had been putting it off, afraid there would be nothing left to say. They had talked for an hour.",
      "When my turn came, I looked around the table. The little chair from the bedroom was too low, and its cushion kept sliding away.",
      "I said I was glad we had found one more seat. Ruth reached over and straightened the cushion without interrupting me.",
      "After supper, we carried the plates to the sink. Rain moved across the window in small, shining lines, and the kitchen stayed warm.",
      "I wrote the three answers on a scrap of paper. The bus. The call. The chair. They looked ordinary until I read them together.",
      "The next morning I tucked the paper into the recipe book. It fell open at the pie, ready for another evening at the table.",
    ],
  },
  "the-journey-within": {
    heading: "The long way home",
    pages: [
      "I took the trail behind the house because I knew where it ended. At the fork, a new sign pointed towards the ridge.",
      "For years I had passed that sign without looking up. Today I followed it through the pines, carrying water and a folded map.",
      "The climb was gentle at first. Then the ground rose sharply and the houses disappeared behind the slope.",
      "At a clearing I sat on a flat stone. From there I could see the old path below, a pale line across the hillside.",
      "I had expected the ridge to feel like an answer. It was only a place with more sky and a stronger wind.",
      "I opened the map. Someone had drawn the trail in pencil and rubbed it out. The faint mark remained under the printed contour lines.",
      "Farther on, the path narrowed. I went slowly and watched where I put my feet. That was enough work for the afternoon.",
      "The town came into view when the sun slipped below the clouds. I could pick out the roof of my house between the trees.",
      "On the way down, I kept the map folded. The turns were familiar now. I reached the fork before I realised I had stopped looking for it.",
    ],
  },
};
export function suppliedReading(id: string) {
  return coverOnly[id];
}
