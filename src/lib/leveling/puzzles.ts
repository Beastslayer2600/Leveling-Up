/* The Curiosity Block puzzle bank. Every puzzle has a known, defensible answer, so the reveal can show it.
   To add one: append an object below with a unique id. Keep the lesson about the idea around the puzzle,
   never the answer itself. `tags` draw the lines on the map between puzzles that share an idea. */

export type Topic = "philosophy" | "physics" | "logic" | "mind" | "language" | "maths";

export const TOPICS: Record<Topic, string> = {
  philosophy: "Philosophy",
  physics: "Physics",
  logic: "Logic and reasoning",
  mind: "Mind and memory",
  language: "Language",
  maths: "Maths",
};

export interface Puzzle {
  id: string;
  topic: Topic;
  /** 1 (warm-up) to 3 (hard). */
  level: 1 | 2 | 3;
  title: string;
  /** What the player is asked. */
  prompt: string;
  /** Optional nudge, hidden until asked for. */
  hint?: string;
  /** The answer, in a sentence or two. */
  answer: string;
  /** The reasoning behind it. Paragraphs are separated by a blank line. */
  why: string;
  /** "solved" has a proof or a clear result; "settled" is the answer most experts in the field hold. */
  status: "solved" | "settled";
  lesson: { hook: string; core: string; remember: string };
  tags: string[];
  /** Maths-heavy. Rare by design: it only comes up on the top rung, and seldom. */
  mathy?: boolean;
}

export const PUZZLES: Puzzle[] = [
  {
    id: "meno-guide",
    topic: "philosophy",
    level: 1,
    title: "The road to Larissa",
    prompt:
      "Two guides can lead you to Larissa. One has walked the road and knows the way. The other has never been, but guesses right every time. For getting you there, they are equally good. So why would Plato say the first guide has something the second lacks?",
    hint: "Think about what happens when someone challenges each guide halfway along the road.",
    answer: "A true belief is unstable. Knowledge is a true belief that has been tied down by an account of why it is true.",
    why:
      "In the Meno, Socrates grants that true opinion guides action as well as knowledge does. His point is about staying power. True beliefs are like the statues of Daedalus, which were said to run off unless fastened. A guess that happens to be right has nothing holding it in place: one confident objection and the guide drops it.\n\nKnowledge is the same belief fastened by working out the reason, what Plato calls reasoning out the cause. That is why knowledge is worth more than true belief even when both get you to Larissa today.",
    status: "settled",
    lesson: {
      hook: "Plato noticed something odd: a lucky guess and a hard-won fact can produce exactly the same behaviour.",
      core:
        "The Meno asks what makes knowledge better than a true belief that works just as well. Plato's later divided line separates belief (doxa) from knowledge (episteme), and the cave shows the climb from one to the other.",
      remember: "Being right is not the same as knowing. The difference is what holds the belief in place.",
    },
    tags: ["knowledge", "belief", "justification"],
  },
  {
    id: "gettier",
    topic: "philosophy",
    level: 2,
    title: "Ten coins",
    prompt:
      "Smith has strong evidence that Jones will get the job, and he has just counted ten coins in Jones's pocket. So Smith believes: \"The man who gets the job has ten coins in his pocket.\" In the end Smith himself gets the job, and by chance he also has ten coins in his pocket. Smith's belief was justified and it was true. Did he know it?",
    hint: "Ask what made the belief true. Was it the same thing that justified it?",
    answer: "Almost everyone says no. A justified true belief can be true by luck, so it is not enough for knowledge.",
    why:
      "Smith's evidence was all about Jones. What made his belief true was something he knew nothing about: his own coins and his own job. The justification and the truth came apart, and the match between them was an accident.\n\nEdmund Gettier published cases like this in 1963 and they ended the long-held view that knowledge is justified true belief. Later philosophers tried adding a fourth condition, such as no false assumptions in the reasoning, a causal link to the fact, or a reliable method. None has won universal agreement, but the original point is settled: three conditions are not enough.",
    status: "settled",
    lesson: {
      hook: "For about 2,000 years, \"justified true belief\" was the standard definition of knowledge. A three-page paper broke it.",
      core:
        "The definition traces back to Plato. It says you know something when you believe it, it is true, and you have good grounds. The puzzle is whether having all three can still be luck.",
      remember: "Truth and justification have to be connected, not just both present.",
    },
    tags: ["knowledge", "justification", "luck"],
  },
  {
    id: "zeno-achilles",
    topic: "philosophy",
    level: 2,
    title: "Achilles never arrives",
    prompt:
      "Achilles runs at 10 m/s and a tortoise crawls at 1 m/s, starting 90 m ahead. Zeno argues Achilles can never catch it: first he must reach where the tortoise was, but by then it has moved on, then he must reach that spot, and so on forever. Infinitely many steps can't be completed. Where does the argument go wrong, and when does Achilles actually catch up?",
    hint: "Add up how far he runs in each step. Does an endless list of positive numbers always add to infinity?",
    answer: "Infinitely many steps can add up to a finite total. Achilles catches the tortoise after 10 seconds, at the 100 m mark.",
    why:
      "The steps are 90 m, then 9 m, then 0.9 m, and so on. That series sums to exactly 100 m, and the times (9 s, 0.9 s, 0.09 s...) sum to exactly 10 s. Check it directly: 10 t = 90 + t gives t = 10.\n\nZeno's hidden assumption is that an infinite number of tasks must take infinite time. Modern mathematics showed that a convergent series has a finite sum. The steps get smaller as fast as they get more numerous.",
    status: "solved",
    lesson: {
      hook: "Zeno made some of the oldest arguments in philosophy, and the answer took mathematics another 2,000 years to give.",
      core:
        "A series like 1/2 + 1/4 + 1/8 + ... never ends, but the total stays below 1 and gets arbitrarily close to it. That idea, a limit, is what makes infinite sums meaningful.",
      remember: "Infinite does not mean unbounded. Count the steps, then count what they add up to.",
    },
    tags: ["infinity", "motion"],
  },
  {
    id: "two-guards",
    topic: "logic",
    level: 1,
    title: "Two guards, one door",
    prompt:
      "Two doors: one leads to safety, one to a trap. Two guards stand in front of them. One always tells the truth and the other always lies, and you don't know which is which. You may ask one yes-or-no-style question to one guard. What do you ask, and why does it work?",
    hint: "Make the question refer to the other guard, so that one lie and one truth are both inside the same answer.",
    answer: "Ask either guard: \"What would the other guard say is the safe door?\" Then take the door he did not point to.",
    why:
      "If you ask the truthful guard, he reports honestly what the liar would say, which is the trap door. If you ask the liar, he lies about what the truthful guard would say, so he also points to the trap door.\n\nEither way the answer points at the trap, so you choose the opposite. The trick is to nest one lie inside another question so the two cancel out. You never need to know who is who.",
    status: "solved",
    lesson: {
      hook: "Some problems can't be solved by finding out the hidden fact. They are solved by building a question that works whichever way the fact falls.",
      core:
        "Knights-and-knaves puzzles, popularised by Raymond Smullyan, are about composing statements. A lie about a lie gives you the truth back.",
      remember: "When you can't identify the source, design the question so the source doesn't matter.",
    },
    tags: ["logic", "negation"],
  },
  {
    id: "wason",
    topic: "logic",
    level: 2,
    title: "Four cards",
    prompt:
      "Four cards lie on a table, each with a letter on one side and a number on the other. You see: E, K, 4, 7. The rule is: \"If a card has a vowel on one side, it has an even number on the other.\" Which cards must you turn over to test whether the rule is broken, and which would be a waste?",
    hint: "A rule of the form \"if P then Q\" is broken in exactly one way. What does a broken card look like?",
    answer: "Turn E and 7. Turning 4 is a waste, and K can't matter.",
    why:
      "The rule fails only for a card with a vowel and an odd number. E might hide an odd number, so check it. 7 might hide a vowel, so check it. K is not a vowel, so the rule says nothing about it.\n\nThe tempting extra choice is 4, but whatever is behind it, the rule can't be broken: a vowel behind it fits, and so does a consonant. Most people choose E and 4, because they look for confirming cases instead of cases that could prove the rule false.",
    status: "solved",
    lesson: {
      hook: "In 1966, Peter Wason found that most educated people fail this test, even though the logic behind it is simple.",
      core:
        "Testing an idea means looking for the evidence that could break it, not just the evidence that fits. Karl Popper built a whole philosophy of science on that asymmetry.",
      remember: "A rule is tested by trying to break it.",
    },
    tags: ["logic", "testing ideas", "confirmation bias"],
  },
  {
    id: "wald-bombers",
    topic: "logic",
    level: 2,
    title: "Where to put the armour",
    prompt:
      "In World War II, analysts studied bombers that returned from missions. Bullet holes were mostly in the wings and fuselage, and rarely in the engines. The military wanted to add armour where the planes were being hit most. Statistician Abraham Wald said that was backwards. Where should the armour go, and why?",
    hint: "Ask which planes you are not looking at.",
    answer: "Armour the places with few holes, like the engines, because planes hit there did not come back.",
    why:
      "The data only covered survivors. Holes in the wings and fuselage showed where a plane could be hit and still return. The scarcity of engine holes didn't mean engines were rarely hit. It meant planes hit in the engines were mostly lost, so they were missing from the sample.\n\nThis is survivorship bias: the sample was filtered by the very outcome being studied. The fix is to ask what process decided which cases you get to see.",
    status: "solved",
    lesson: {
      hook: "The most useful number in a dataset is sometimes the one that isn't there.",
      core:
        "Any sample is the result of a selection process. If that process is linked to what you're measuring, the sample can mislead you in a predictable direction.",
      remember: "Before trusting a pattern, ask who or what never made it into the data.",
    },
    tags: ["bias", "evidence", "statistics"],
  },
  {
    id: "base-rate",
    topic: "logic",
    level: 2,
    title: "The positive test",
    prompt:
      "A disease affects 1 person in 1,000. A test correctly flags 99% of people who have it and correctly clears 99% of people who don't. You test positive. Roughly how likely is it that you have the disease? Work it out with a crowd of 1,000 people instead of with formulas.",
    hint: "Of 1,000 people, how many have it? How many of the healthy ones will the test wrongly flag?",
    answer: "About 9%, not 99%.",
    why:
      "In 1,000 people, 1 has the disease and the test almost certainly catches that case. Of the 999 healthy people, 1% are wrongly flagged: about 10 people.\n\nSo roughly 11 people test positive and only 1 of them is actually sick, which is about 9%. The test is accurate, but the disease is rare, so the false positives outnumber the true ones. This is base-rate neglect, and it catches doctors as well as everyone else. Counting people instead of using probabilities makes the answer visible.",
    status: "solved",
    lesson: {
      hook: "A 99% accurate test can still be wrong most of the time when it says yes.",
      core:
        "How believable a result is depends on two things: how good the test is, and how common the thing being tested for is. Natural frequencies, meaning counts of people, make that easy to see.",
      remember: "Accuracy is not the same as the chance a positive is right. Start from how common the thing is.",
    },
    tags: ["statistics", "evidence", "risk"],
  },
  {
    id: "ice-cube",
    topic: "physics",
    level: 1,
    title: "The full glass",
    prompt:
      "A glass is filled to the very brim with water, with an ice cube floating in it and part of the cube sticking out above the rim. When the ice melts, does the glass overflow, stay exactly full, or end up below the brim? Explain it without any equations.",
    hint: "Compare the weight of the ice with the weight of the water it pushes aside.",
    answer: "It stays exactly full. Nothing spills.",
    why:
      "A floating object pushes aside water that weighs exactly as much as the object. So the ice cube displaces its own weight in water. When it melts it turns into exactly that weight of water, which takes up exactly the volume it was displacing. The melted cube fills its own dent.\n\nThe same reasoning explains a real-world twist: melting sea ice barely changes sea level, but ice resting on land, like the Greenland ice sheet, adds water that wasn't displacing anything.",
    status: "solved",
    lesson: {
      hook: "Archimedes is said to have shouted about this principle in the bath, and it still decides how ships float.",
      core:
        "Any floating object pushes aside a weight of fluid equal to its own weight. Ice is less dense than liquid water, so it floats with only part of its volume underwater.",
      remember: "A floating object weighs the same as the fluid it displaces.",
    },
    tags: ["conservation", "buoyancy"],
  },
  {
    id: "coin-shake",
    topic: "physics",
    level: 2,
    title: "A hundred coins",
    prompt:
      "You shake 100 fair coins in a tray, ten thousand times. You see about 50 heads almost every time and never all heads. Is all heads forbidden by the laws of physics, or is any exact sequence of heads and tails less likely than any other? What is actually going on?",
    hint: "Count the number of different sequences that give 'all heads', and the number that give 'about 50 heads'.",
    answer: "Nothing is forbidden. Every exact sequence is equally likely, but about 50 heads can happen in roughly 10²⁹ ways and all heads in only one.",
    why:
      "Each exact sequence has probability 2⁻¹⁰⁰, whether it looks ordered or random. What differs is how many sequences fit a description. \"All heads\" fits exactly 1. \"Exactly 50 heads\" fits about 1.0 × 10²⁹ sequences.\n\nThe coin tray is a small version of what Boltzmann saw in gases. A macrostate (the overall description) can be produced by many microstates (the exact details), and the macrostate with the most microstates is the one you see. His formula S = k ln W says exactly this: entropy measures the logarithm of the number of microstates.",
    status: "solved",
    lesson: {
      hook: "The second law of thermodynamics was first stated as a rule about heat. Boltzmann showed it is really a rule about counting.",
      core:
        "A macrostate is what you can measure, such as temperature or the number of heads. A microstate is the full detail behind it. Entropy grows because there are far more ways to be disordered than ordered.",
      remember: "Disorder wins because of numbers, not because of a force.",
    },
    tags: ["entropy", "probability", "arrow of time"],
  },
  {
    id: "egg-film",
    topic: "physics",
    level: 3,
    title: "The egg that unscrambles",
    prompt:
      "A film shows a broken egg gathering itself back into a whole egg on a table. You know instantly it is running backwards, yet every collision inside that egg obeys laws that work equally well forwards and in reverse. If the microscopic laws don't tell time's direction, what does? And is the reversed film actually impossible?",
    hint: "Compare 'impossible' with 'overwhelmingly improbable', and ask what state the universe started in.",
    answer: "The reverse film is not impossible, just astronomically improbable. The arrow of time comes from the universe starting in a very low-entropy state.",
    why:
      "The microscopic laws allow the reverse event: some precise arrangement of molecules would send the pieces back together. But such arrangements are a vanishingly small fraction of all possibilities, so it essentially never happens. Loschmidt raised this reversibility objection against Boltzmann in the 1870s.\n\nThe remaining question is why entropy was low in the past. Most physicists answer that the early universe began in a very ordered state, often called the Past Hypothesis. The time direction we feel, remembering the past but not the future, follows from that starting condition rather than from the basic laws.",
    status: "settled",
    lesson: {
      hook: "The laws of mechanics don't care which way the clock runs. Yet an egg never unbreaks.",
      core:
        "The second law is statistical. Boltzmann's reply to Loschmidt was that entropy increases because disordered states are overwhelmingly more numerous than ordered ones, so a system wandering through states almost always ends up in a disordered one.",
      remember: "The arrow of time is a fact about the starting conditions, not about the laws.",
    },
    tags: ["entropy", "arrow of time", "time"],
  },
  {
    id: "olbers",
    topic: "physics",
    level: 3,
    title: "Why is the night sky dark?",
    prompt:
      "Suppose the universe were infinite, unchanging and eternal, filled evenly with stars like the Sun. Then every line of sight from Earth would eventually end on a star's surface, and the whole night sky should blaze as bright as the Sun's disc. It doesn't. What does the darkness of the night sky tell us about the universe?",
    hint: "Which of the three assumptions (infinite, unchanging, eternal) can you drop? Think about how long light has had to travel.",
    answer: "The universe has a finite age, so light from beyond a certain distance has not reached us yet. Expansion makes it dimmer too, but the finite age is the main reason.",
    why:
      "If the universe began about 13.8 billion years ago, we can only see stars (and galaxies) whose light has had time to arrive. Past that distance, the lines of sight end in darkness instead of in starlight. There simply aren't enough stars within that distance to fill the sky.\n\nExpansion adds a second effect: light from distant galaxies is stretched to longer wavelengths and loses energy. But calculations show the finite age matters most. This is called Olbers' paradox, and its resolution is one of the simplest pieces of evidence that the universe had a beginning.",
    status: "settled",
    lesson: {
      hook: "Looking up at a dark sky is a measurement. It rules out a universe that has always existed and never changed.",
      core:
        "Light travels at a finite speed, so looking far away means looking into the past. The farthest we can see is limited by how long the universe has existed.",
      remember: "A simple observation can rule out a whole picture of the universe.",
    },
    tags: ["time", "cosmology", "evidence"],
  },
  {
    id: "loftus-design",
    topic: "mind",
    level: 2,
    title: "Design the experiment",
    prompt:
      "Suppose memory isn't a recording but is rebuilt each time we recall it, so the wording of a question might change what people remember. Design a simple experiment to test that claim using a film of a car accident. What would you vary, what would you measure, and what result would support the idea?",
    hint: "Ask the same question about the same event, but change a single word. Then check what people report afterwards.",
    answer: "Show everyone the same film, then ask how fast the cars were going when they \"smashed\" or \"hit\" each other. Compare speed estimates, and ask a week later about details that weren't in the film.",
    why:
      "This is the 1974 study by Elizabeth Loftus and John Palmer. Groups watched the same footage. The group asked about cars that \"smashed\" gave higher speed estimates than the group asked about cars that \"hit\". A week later, the \"smashed\" group was also more likely to report seeing broken glass, which was never in the film.\n\nThe design works because only one word differs between groups. A difference in outcome can then be pinned on the wording. The result supports reconstructive memory: recall mixes the original trace with later information, and the mix feels like a clear memory.",
    status: "solved",
    lesson: {
      hook: "Your most vivid memories are not stored copies. They are rebuilt every time you recall them.",
      core:
        "Frederic Bartlett showed in 1932 that people reshape stories to fit what they already believe. Elizabeth Loftus then showed that later information, such as a leading question, can enter a memory and be reported as if it were original.",
      remember: "Confidence is not accuracy. A memory can feel vivid and still have been edited.",
    },
    tags: ["memory", "reconstruction", "testing ideas"],
  },
  {
    id: "grimm",
    topic: "language",
    level: 2,
    title: "Borrowed or inherited?",
    prompt:
      "Compare these Latin and English words: pater / father, pes / foot, piscis / fish, tres / three, tu / thou, decem / ten, dens / tooth, duo / two. The sounds line up in a regular pattern. Describe the pattern. Then say what it proves about whether English borrowed these words from Latin.",
    hint: "Look only at the first consonant of each pair. Then compare with words we know English took from Latin, like paternal or pedal.",
    answer: "Latin p, t, d match English f, th, t every time. A regular shift like that means both languages inherited the words from a common ancestor. Borrowed words keep the original sounds.",
    why:
      "The pattern is p to f, t to th, d to t. Borrowings do not behave this way: English took paternal, pedal and dental straight from Latin with the original sounds intact. A regular sound change applying across the whole vocabulary can only come from a shift that happened within one branch of a shared family tree.\n\nThis is Grimm's law, formulated by Jacob Grimm in 1822. It is the clearest example of the comparative method: when sounds correspond systematically, the words descend from a common source, which linguists call Proto-Indo-European. Chance resemblance or borrowing can't produce a pattern this regular.",
    status: "solved",
    lesson: {
      hook: "In the 1780s, William Jones noticed that Sanskrit, Greek and Latin were too alike to be a coincidence.",
      core:
        "Historical linguists don't judge relatedness by how similar words look. They look for regular sound correspondences, then reconstruct the ancestor that would explain them.",
      remember: "Regularity is the evidence. Resemblance alone proves nothing.",
    },
    tags: ["language families", "comparative method", "testing ideas"],
  },
  {
    id: "centum-satem",
    topic: "language",
    level: 3,
    title: "A misleading likeness",
    prompt:
      "The word for 'hundred': Latin centum, Greek (he)katón, Sanskrit śatám, Avestan satəm, Lithuanian šimtas, Old Church Slavonic sŭto. A student notes that Latin and Greek look more alike than either does to Sanskrit, and concludes Greek and Latin are closer relatives. What is wrong with that reasoning?",
    hint: "Ask whether the shared sound is something new that both languages did, or something old that both simply kept.",
    answer: "The shared k-sound is the old PIE sound, kept by both. Only shared innovations show close kinship. The s-sound in Sanskrit, Avestan, Baltic and Slavic is the innovation.",
    why:
      "The original Proto-Indo-European word began with a k-like sound. Latin and Greek both kept it, which is a shared retention. Keeping an ancestor's feature says nothing about two languages being closer to each other, because every branch could have kept it.\n\nSanskrit, Avestan, Baltic and Slavic changed that sound into s or sh. A shared change is a much stronger clue to kinship, and that is the idea behind the centum and satem groups, named after the Latin and Avestan words. Linguists add a caution: the satem change looks more like one spreading across neighbouring dialects than a clean family branch.",
    status: "settled",
    lesson: {
      hook: "Two siblings can look alike because both look like their grandmother, and that proves nothing about the two of them.",
      core:
        "In reconstructing family trees, features inherited from the ancestor are uninformative. Shared innovations, new changes that two languages made together, are the evidence for close relationship.",
      remember: "Group by shared changes, not by shared old features.",
    },
    tags: ["language families", "comparative method", "evidence"],
  },
  {
    id: "birthday",
    topic: "maths",
    level: 2,
    title: "The birthday room",
    prompt:
      "How many people must be in a room before it's more likely than not that two of them share a birthday? Guess first, then think about how many pairs of people there are.",
    hint: "Count the pairs, not the people. It is easier to work out the chance that no two match.",
    answer: "23 people. Beyond that the chance is above 50%.",
    why:
      "Each new person can match anyone already in the room, so the number of pairs grows much faster than the number of people: 23 people make 253 pairs.\n\nThe cleanest way is the complement. The chance nobody matches is 1 × (364/365) × (363/365) × ... for 23 people, which comes to about 49.3%. So the chance of at least one match is about 50.7%. It feels too small because we compare each other person with ourselves, instead of counting every pair.",
    status: "solved",
    mathy: true,
    lesson: {
      hook: "Most people guess about 180. The real number is much smaller, and the reason is a counting trick.",
      core:
        "When you ask whether any match exists, you are counting pairs, and pairs multiply quickly. A useful move for 'at least one' questions is to compute the chance of none and subtract from 1.",
      remember: "For 'at least one', work out the chance of none.",
    },
    tags: ["probability", "counting"],
  },
  {
    id: "twelve-coins",
    topic: "maths",
    level: 3,
    title: "Twelve coins, three weighings",
    prompt:
      "Twelve coins look identical. Eleven weigh the same and one is either heavier or lighter, and you don't know which. Using a balance scale only three times, how do you find the odd coin and say whether it is heavy or light?",
    hint: "Start with 4 against 4. Treat the balanced and unbalanced outcomes as two separate problems.",
    answer: "Weigh 4 against 4. If they balance, the odd coin is among the 4 left out; if not, you know which coins are suspects and which way. Two more weighings finish it, using known good coins as helpers.",
    why:
      "If the first weighing balances, all 8 coins on the scale are good. Weigh three of the remaining four against three good coins. If that balances, the fourth coin is odd, and weighing it against a good coin tells you if it is heavy or light. If it doesn't balance, you know whether the odd coin is heavy or light from the direction, and one more weighing of two of the three suspects (one against the other) finds it.\n\nIf the first weighing doesn't balance, say the left side is heavier, then each left coin might be heavy and each right coin might be light. Weigh L1, L2 and R1 against L3, R2 and one good coin. Balanced: the odd coin is L4 (heavy) or R3 or R4 (light), and R3 against R4 finishes it. Left side heavier: it is L1 or L2 (heavy) or R2 (light), and L1 against L2 decides it. Left side lighter: it is R1 (light) or L3 (heavy), and weighing R1 against a good coin decides it.\n\nThe key idea is information: 24 possible answers (12 coins, heavy or light) and 27 possible outcomes from three weighings, so almost nothing can be wasted.",
    status: "solved",
    mathy: true,
    lesson: {
      hook: "This puzzle is a lesson in information. Each weighing has only three outcomes, so the plan must make every one of them useful.",
      core:
        "Counting the possible answers and the possible outcomes tells you whether a plan can work at all. Here that count is 24 against 27, which leaves almost no slack.",
      remember: "Count the possibilities first. If a test can't separate them, it can't solve the problem.",
    },
    tags: ["information", "counting"],
  },
];

export const PUZZLE_BY: Record<string, Puzzle> = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));
