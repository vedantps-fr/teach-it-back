import type { Topic } from "../types";

/**
 * Curated study topics.
 *
 * Every concept has:
 *  - ideal/alt: reference explanations the student's sentences are compared to;
 *  - anchors: ingredient groups. Every group must appear in the explanation for
 *    full credit, which stops a vaguely on-topic sentence from covering an idea
 *    it never actually mentioned (e.g. "turns CO2 and water into sugar" does not
 *    cover "oxygen comes from water").
 *
 * Every misconception pairs wrong phrasings with a correct statement (so saying
 * the right thing is never flagged) plus required ingredient groups and, where
 * unambiguous, explicit regex patterns.
 */
export const TOPICS: Topic[] = [
  {
    id: "photosynthesis",
    subject: "Biology",
    title: "Photosynthesis",
    tagline: "How a leaf turns sunlight into food.",
    lesson: [
      "Photosynthesis is how plants, algae and some bacteria turn light energy into chemical energy stored in glucose.",
      "It happens in chloroplasts, mostly inside leaf cells. The green pigment chlorophyll absorbs the light.",
      "Inputs: carbon dioxide from the air and water from the soil, with light supplying the energy.",
      "Outputs: glucose (sugar the plant uses for energy and growth) and oxygen, which is released into the air.",
      "The released oxygen actually comes from splitting water molecules, not from carbon dioxide.",
    ],
    concepts: [
      {
        id: "where",
        label: "Where it happens",
        hint: "Which parts of the plant do the work?",
        ideal:
          "Photosynthesis happens in the chloroplasts of plant cells, mainly in the leaves, where the green pigment chlorophyll absorbs light.",
        alt: ["Leaves contain chloroplasts filled with chlorophyll, which captures sunlight for photosynthesis."],
        keywords: ["chloroplast", "chlorophyll", "leaf", "leaves"],
        anchors: [["chloroplast*", "chlorophyll*", "leaf", "leaves"]],
      },
      {
        id: "inputs",
        label: "Inputs",
        hint: "What does the plant take in?",
        ideal:
          "The plant takes in carbon dioxide from the air and water from the soil, and uses light energy to power the reaction.",
        alt: ["Carbon dioxide and water are the raw materials for photosynthesis, and sunlight provides the energy."],
        keywords: ["carbon dioxide", "water", "sunlight", "light energy", "co2"],
        anchors: [["carbon dioxide", "co2"], ["water"]],
      },
      {
        id: "outputs",
        label: "Outputs",
        hint: "What comes out of the reaction?",
        ideal:
          "Photosynthesis produces glucose, a sugar that stores chemical energy, and releases oxygen as a by-product.",
        alt: ["The process makes sugar for the plant and gives off oxygen."],
        keywords: ["glucose", "sugar", "oxygen"],
        anchors: [["glucose", "sugar", "sugars"], ["oxygen"]],
      },
      {
        id: "purpose",
        label: "Why it matters",
        hint: "What does this process do for the plant — and for us?",
        ideal:
          "It converts light energy into chemical energy stored in glucose, which fuels the plant's growth and becomes food for animals and people.",
        alt: ["Photosynthesis captures the sun's energy and stores it as food that almost all life depends on."],
        keywords: ["energy", "food", "chemical energy", "animals", "life"],
        anchors: [
          ["energy", "fuel"],
          ["food", "feed*", "eat*", "animals", "life", "grow*", "growth", "chain"],
        ],
      },
      {
        id: "oxygen-source",
        label: "Where the oxygen comes from",
        hint: "Which input is split to release the oxygen?",
        ideal:
          "The oxygen released during photosynthesis comes from splitting water molecules, not from carbon dioxide.",
        alt: ["Light splits water, and the oxygen from that water is what leaves the plant."],
        keywords: ["splits water", "split water", "water molecules"],
        anchors: [
          ["oxygen", "o2"],
          ["water", "water molecules"],
          ["comes from", "come from", "came from", "split", "splits", "splitting", "released from", "breaks", "breaking", "separates", "separated"],
        ],
      },
    ],
    misconceptions: [
      {
        id: "food-from-soil",
        label: "Plants get their food from the soil",
        wrong: [
          "Plants get their food from the soil.",
          "Plants eat food from the soil through their roots.",
          "Soil is the plant's food.",
        ],
        anchors: [["food"], ["soil"]],
        patterns: [
          "plants? (get|gets|take|takes|absorb|absorbs|eat|eats|obtain|obtains) (their |its )?food from (the )?soil",
          "soil (is|provides?) (their |the )?(plant's )?food",
        ],
        right:
          "Plants make their own food (glucose) from carbon dioxide and water using light energy; soil mainly supplies water and minerals.",
        correction:
          "Soil supplies water and minerals, not food. A plant makes its own food (glucose) from carbon dioxide and water using light energy.",
      },
      {
        id: "oxygen-from-co2",
        label: "Oxygen comes from carbon dioxide",
        wrong: [
          "The oxygen released by photosynthesis comes from carbon dioxide.",
          "Plants turn carbon dioxide into oxygen.",
        ],
        anchors: [["oxygen"], ["carbon dioxide", "co2"]],
        patterns: [
          "(turn|turns|change|changes|convert|converts) (carbon dioxide|co2) into oxygen",
          "oxygen (comes?|is made) from (carbon dioxide|co2)",
        ],
        right:
          "The oxygen released in photosynthesis comes from splitting water molecules; carbon dioxide is used to make glucose.",
        correction:
          "The oxygen comes from splitting water, not from carbon dioxide. Carbon dioxide's atoms end up in the sugar.",
      },
    ],
  },
  {
    id: "newtons-third-law",
    subject: "Physics",
    title: "Newton's Third Law",
    tagline: "Why every push comes with a push back.",
    lesson: [
      "Forces come from interactions between two objects.",
      "If A pushes on B, then B pushes on A with a force equal in size and opposite in direction.",
      "The two forces act on different objects, so they never cancel each other out.",
      "They are always the same type of force: gravity pairs with gravity, friction with friction.",
      "It explains how rockets move in space and why you move forward when you push off a wall.",
    ],
    concepts: [
      {
        id: "equal-opposite",
        label: "Equal and opposite",
        hint: "How strong is the push back, and which way does it point?",
        ideal:
          "When one object pushes on another, the second object pushes back with a force of the same size in the opposite direction.",
        alt: ["Forces always come in pairs that are equal in size and opposite in direction."],
        keywords: ["equal", "opposite", "same size", "push back"],
        anchors: [
          ["equal", "same size", "same amount", "same strength", "same force"],
          ["opposite", "opposite direction", "other direction", "back"],
        ],
      },
      {
        id: "two-objects",
        label: "Two different objects",
        hint: "Which object does each force act on?",
        ideal: "The action and reaction forces act on two different objects, never on the same object.",
        alt: ["Each force in the pair pushes on the other object, so they don't act on the same thing."],
        keywords: ["different objects", "two objects", "other object"],
        anchors: [
          ["two", "different", "other", "both", "each other", "pair"],
          ["object*", "thing*", "bod*", "wall", "ground", "ball"],
        ],
      },
      {
        id: "no-cancel",
        label: "Why they don't cancel",
        hint: "If the forces are equal and opposite, why doesn't everything stop?",
        ideal:
          "Because the two forces act on different objects, they do not cancel out; each object feels only the force the other exerts on it.",
        alt: ["The forces can't cancel because they are acting on different things."],
        keywords: ["different objects", "cancel", "same object"],
        anchors: [
          ["cancel*"],
          ["different object*", "different thing*", "different bod*", "not on the same", "two different", "two objects", "other object"],
        ],
      },
      {
        id: "same-type",
        label: "Same type of force",
        hint: "What kind of force is each half of the pair?",
        ideal:
          "The two forces in the pair are always the same type, such as two gravitational forces or two friction forces.",
        alt: ["If one force is gravity, the other one is gravity too."],
        keywords: ["same type", "same kind", "gravity", "friction"],
        anchors: [
          ["same type", "same kind", "same sort", "the same force"],
          ["gravity", "friction", "normal force", "electric", "magnetic", "force"],
        ],
      },
      {
        id: "examples",
        label: "A real example",
        hint: "Give one example where this explains real motion.",
        ideal:
          "For example, a rocket pushes hot gas backward and the gas pushes the rocket forward, which is why a rocket can move in space.",
        alt: ["When you walk, you push the ground backward and friction pushes you forward."],
        keywords: ["rocket", "walk", "wall", "swimming", "example"],
        anchors: [
          ["rocket*", "walk*", "jump*", "swim*", "wall", "ground", "ball", "balloon", "throw*", "gun", "recoil", "skate*", "push off"],
        ],
      },
    ],
    misconceptions: [
      {
        id: "forces-cancel",
        label: "The pair of forces cancel out",
        wrong: [
          "The two forces cancel each other out.",
          "The action and reaction forces cancel because they are equal and opposite.",
        ],
        anchors: [["cancel*"], ["force", "forces", "action", "reaction"]],
        patterns: ["(action and reaction|two forces|they) (forces )?cancel (each other )?out"],
        right:
          "The forces act on different objects, so they do not cancel each other; each force affects only one object.",
        correction:
          "Equal and opposite doesn't mean cancelled. The two forces act on different objects — the push on the wall affects the wall, and the push back on you affects you.",
      },
      {
        id: "bigger-pushes-harder",
        label: "A bigger or faster object pushes harder",
        wrong: [
          "A bigger or faster object pushes harder than the object it hits.",
          "The heavier object pushes with more force than the lighter one pushes back.",
        ],
        anchors: [["bigger", "big", "heavier", "larger", "faster", "big", "mass"], ["push", "pushes", "force", "harder"]],
        patterns: ["(bigger|larger|heavier|faster) object pushes? (harder|with more force)"],
        right: "The two forces are always equal in size, regardless of the objects' masses or speeds.",
        correction:
          "No matter how big or fast the objects are, the forces are equal. The lighter object just speeds up more, because the same force changes its motion more.",
      },
    ],
  },
  {
    id: "opportunity-cost",
    subject: "Economics",
    title: "Opportunity Cost",
    tagline: "What you give up to get what you choose.",
    lesson: [
      "Every choice has a cost because time, money and attention are limited.",
      "The opportunity cost is the value of the next-best alternative you gave up — just the best one, not every option.",
      "It isn't always money: it can be time, sleep, or a chance to do something else.",
      "It depends on the person and the moment: the cost of an hour of study is whatever else you'd have done with that hour.",
      "Money or time already spent (sunk costs) shouldn't affect your next decision.",
    ],
    concepts: [
      {
        id: "value-given-up",
        label: "Value of what you gave up",
        hint: "What is the cost made of?",
        ideal: "Opportunity cost is the value of the best alternative you gave up when you made a choice.",
        alt: ["It's what you miss out on when you choose one option over another."],
        keywords: ["gave up", "given up", "foregone", "alternative", "miss out"],
        anchors: [
          ["value", "worth", "benefit", "sacrific*"],
          ["gave up", "given up", "give up", "giving up", "forego*", "miss*", "sacrific*", "lose", "lost", "alternative", "option"],
        ],
      },
      {
        id: "next-best",
        label: "Next-best only",
        hint: "Do you add up every other option?",
        ideal:
          "Only the next-best alternative counts — the single best option you gave up — not the sum of everything else you didn't choose.",
        alt: ["You count just the best thing you gave up, not all the other choices."],
        keywords: ["next best", "next-best", "best alternative", "single", "not all"],
        anchors: [
          ["next-best", "next best", "best alternative", "single", "only one", "one best", "best option"],
          ["only", "just one", "not all", "not every", "not add up", "not the sum", "not sum", "rather than all"],
        ],
      },
      {
        id: "more-than-money",
        label: "More than money",
        hint: "Is the cost always about money?",
        ideal: "Opportunity cost is not always money; it can be time, energy, or experiences you gave up.",
        alt: ["The cost can be time or a missed experience, not just dollars."],
        keywords: ["time", "not just money", "not always money", "energy", "experience"],
        anchors: [
          ["time", "sleep", "energy", "experienc*", "friends", "fun", "hobbies"],
          ["more than money", "not just money", "not only money", "not always money", "not about money", "as well as money"],
        ],
      },
      {
        id: "situation",
        label: "Depends on the situation",
        hint: "Does the same choice always have the same cost for everyone?",
        ideal:
          "The opportunity cost depends on the chooser and the situation, because it is whatever best alternative that person actually gave up at that time.",
        alt: ["Different people or moments can have different opportunity costs for the same choice."],
        keywords: ["depends", "situation", "different", "context", "person"],
        anchors: [["depends", "depend", "different", "varies", "vary", "situation", "context", "circumstance*", "who", "moment"]],
      },
      {
        id: "sunk-costs",
        label: "Sunk costs don't count",
        hint: "Should money you've already spent affect your next choice?",
        ideal:
          "Money or time already spent (sunk costs) should not count as opportunity cost, because it cannot be recovered by the next decision.",
        alt: ["Only the alternatives you give up now matter — past spending is gone."],
        keywords: ["already spent", "sunk", "can't get back", "unrecoverable", "past"],
        anchors: [
          ["already spent", "already paid", "sunk", "can't get back", "cannot get back", "can't be recovered", "recover*", "gone", "past spending", "already lost"],
        ],
      },
    ],
    misconceptions: [
      {
        id: "it-is-the-price",
        label: "Opportunity cost is the money you pay",
        wrong: [
          "Opportunity cost is the money you pay for something.",
          "The opportunity cost is the price on the price tag.",
        ],
        anchors: [["price", "money", "pay", "paid", "dollars", "rupees"], ["opportunity cost"]],
        patterns: ["opportunity cost is (the )?(money|price|amount) (you|that you)? ?(pay|paid)"],
        right: "Opportunity cost is the value of the next-best alternative you gave up, not the money you spent.",
        correction:
          "The money you pay is the price, not the opportunity cost. The opportunity cost is the best thing you gave up to make the purchase.",
      },
      {
        id: "all-alternatives",
        label: "It's the sum of everything you didn't choose",
        wrong: [
          "Opportunity cost is the sum of all the other options you did not choose.",
          "You add up everything else you could have done instead.",
        ],
        anchors: [
          ["all", "every", "sum", "total", "everything"],
          ["option", "options", "alternative", "alternatives", "choose", "chose", "chosen", "instead", "could have done"],
        ],
        patterns: [
          "(sum|total|all) (of )?(all )?(the )?(other )?(options|alternatives).*(didn'?t|did not|not) choose",
          "add (up )?all (the )?other (options|alternatives)",
        ],
        right: "Only the value of the single next-best alternative you gave up counts as opportunity cost.",
        correction:
          "Don't add everything up. Only the single best alternative you gave up — the next-best one — is the opportunity cost.",
      },
    ],
  },
  {
    id: "natural-selection",
    subject: "Biology",
    title: "Natural Selection",
    tagline: "How populations adapt, one generation at a time.",
    lesson: [
      "Individuals in a population vary in many traits, and much of that variation is inherited.",
      "Some variations help individuals survive and reproduce more successfully in their environment.",
      "Parents pass their genes to offspring, so helpful traits become more common over generations.",
      "Selection acts on populations, not individuals: no animal 'tries' to adapt during its lifetime.",
      "In evolution, 'fitness' means leaving more surviving offspring — not being the strongest or fastest.",
    ],
    concepts: [
      {
        id: "variation",
        label: "Variation",
        hint: "Where does the raw material for selection come from?",
        ideal: "Individuals in a population naturally vary in their traits, and much of that variation is inherited.",
        alt: ["Within any population there are differences between individuals, and many are passed on to offspring."],
        keywords: ["variation", "differ", "differences", "diversity", "mutations"],
        anchors: [["variation", "vary", "varies", "differ*", "diverse", "diversity", "mutation*"]],
      },
      {
        id: "heritable",
        label: "Traits must be inherited",
        hint: "Can a trait gained during a lifetime be selected?",
        ideal:
          "Only traits that are inherited — coded in genes and passed from parents to offspring — can evolve by natural selection.",
        alt: [
          "A helpful trait must be inherited, which means parents pass it on to their children through their genes.",
          "The useful characteristic is passed down from parents to their offspring in their DNA.",
        ],
        keywords: ["inherit", "genes", "passed on", "offspring", "heritable"],
        anchors: [["inherit*", "genes", "genetic", "dna", "passed on", "pass on", "passes on", "passed down", "offspring", "parents", "children"]],
      },
      {
        id: "differential-reproduction",
        label: "More surviving offspring",
        hint: "Who tends to leave more offspring?",
        ideal:
          "Individuals whose inherited traits help them survive and reproduce in their environment tend to leave more offspring than others.",
        alt: ["Those with helpful variations have more young that survive, so their traits spread."],
        keywords: ["survive", "reproduce", "offspring", "more offspring"],
        anchors: [
          ["survive", "survives", "survival"],
          ["reproduce*", "reproduction", "offspring", "babies", "young"],
        ],
      },
      {
        id: "generations",
        label: "Populations change over generations",
        hint: "Does the change happen to one individual or to the whole population?",
        ideal:
          "Over many generations, helpful traits become more common in the population, so the population becomes better adapted to its environment.",
        alt: ["The population's mix of traits shifts across generations."],
        keywords: ["generations", "population", "more common", "adapt"],
        anchors: [["generation*", "over time", "across generations"]],
      },
      {
        id: "environment",
        label: "Environment picks what helps",
        hint: "Who decides which trait is helpful?",
        ideal:
          "The environment determines which traits are helpful: a trait is favored only when it improves survival or reproduction in that particular environment.",
        alt: ["What counts as useful depends on the surroundings and can change when the environment changes."],
        keywords: ["environment", "pressure", "favored", "surroundings"],
        anchors: [["environment*", "surroundings", "habitat", "nature", "birds", "predator*", "climate", "leaf colour", "leaves"]],
      },
    ],
    misconceptions: [
      {
        id: "individuals-adapt",
        label: "Individual animals adapt because they need to",
        wrong: [
          "Individual animals adapt during their lifetime because they need to.",
          "Individuals evolve so that they can survive.",
          "A giraffe stretches its neck to reach high leaves, so its neck gets longer and that change passes to its children.",
        ],
        anchors: [["animal*", "individual*", "organism*", "giraffe*", "they", "it"], ["lifetime", "need*", "stretch*", "tries", "try", "effort"]],
        patterns: [
          "(animal|individual|organism|giraffe|they|it) (adapts?|evolves?|changes?) (during|in) (its|their) (own )?lifetime",
          "need(s)? to (adapt|evolve|change).*so (it|they) (does|do|will)",
        ],
        right:
          "Natural selection acts on populations over generations; individuals do not evolve during their lifetime, and acquired changes are not inherited.",
        correction:
          "Individuals don't adapt by trying. A giraffe that already has a longer neck leaves more offspring, so longer necks become common over generations. Stretching your neck doesn't change your genes.",
      },
      {
        id: "fittest-strongest",
        label: "Survival of the fittest means the strongest survive",
        wrong: [
          "Survival of the fittest means only the strongest and fastest animals survive.",
          "Fitness means how strong or big an organism is.",
        ],
        anchors: [["fittest", "fitness", "survival of the fittest"], ["strongest", "strong", "biggest", "big", "fastest", "fast", "muscular"]],
        patterns: [
          "survival of the fittest means? (the )?(strongest|fastest|biggest|fittest)",
          "fittest (means|is) (the )?(strongest|fastest|biggest)",
        ],
        right: "In evolution, fitness means how many surviving offspring an organism produces, not physical strength.",
        correction:
          "In biology, “fit” doesn't mean muscular. It means suited to the environment — fitness is measured by how many surviving offspring you leave.",
      },
    ],
  },
  {
    id: "inflation",
    subject: "Economics",
    title: "Inflation",
    tagline: "Why your money buys a little less over time.",
    lesson: [
      "Inflation is a sustained rise in the general price level across the economy, not just one or two products getting pricier.",
      "When prices rise faster than incomes, each rupee, dollar or euro buys fewer goods — purchasing power falls.",
      "Demand-pull: people spend more than the economy can produce. Cost-push: production costs rise (energy, materials, wages).",
      "It is usually measured by the consumer price index (CPI), which tracks a fixed basket of goods over time.",
      "Expectations matter: if people expect prices to rise, they ask for higher wages and buy sooner, which can keep inflation going.",
    ],
    concepts: [
      {
        id: "general-prices",
        label: "Prices in general rise",
        hint: "Is it about one price or lots of prices?",
        ideal:
          "Inflation is a sustained increase in the general price level of goods and services across the whole economy, not just the price of one item.",
        alt: ["Prices in general keep rising over time, not only for a single product."],
        keywords: ["general price", "average price", "overall", "sustained", "all prices"],
        anchors: [
          ["general price", "prices in general", "average price", "overall price", "all prices", "across the economy", "price level"],
          ["sustained", "rise", "rising", "increase*", "keep rising", "keeps rising", "over time", "going up"],
        ],
      },
      {
        id: "purchasing-power",
        label: "Your money buys less",
        hint: "What happens to what your money can buy?",
        ideal:
          "When inflation happens, money loses purchasing power: each unit of currency buys fewer goods and services than before.",
        alt: ["Your money buys less than it used to."],
        keywords: ["purchasing power", "buys less", "fewer goods", "worth less"],
        anchors: [["purchasing power", "buys less", "buy less", "buys fewer", "buy fewer", "fewer goods", "worth less", "less than it used to"]],
      },
      {
        id: "demand-pull",
        label: "Demand-pull cause",
        hint: "How can too much spending push prices up?",
        ideal:
          "Demand-pull inflation happens when total demand grows faster than the economy's ability to produce, so buyers bid prices up.",
        alt: ["If people have more money and want more things than factories can make, prices rise."],
        keywords: ["demand-pull", "demand", "too much money", "spending"],
        anchors: [["demand-pull", "demand", "spend*", "spending", "buying", "too much money", "consumption", "want more"]],
      },
      {
        id: "cost-push",
        label: "Cost-push cause",
        hint: "How can producing things cost more?",
        ideal:
          "Cost-push inflation happens when the cost of production — such as energy, materials or wages — rises and businesses pass those costs on as higher prices.",
        alt: ["When it costs more to make things, companies charge more for them."],
        keywords: ["cost-push", "cost of production", "production costs", "wages", "energy"],
        anchors: [["cost-push", "cost of production", "production costs", "costs more", "cost more", "wages", "energy", "materials", "supply shock", "inputs cost"]],
      },
      {
        id: "measured-cpi",
        label: "Measured with a price index",
        hint: "How do economists put a number on it?",
        ideal:
          "Inflation is usually measured with the consumer price index, which tracks the price of a fixed basket of goods and services over time.",
        alt: ["The CPI compares what a typical basket of shopping costs today with what it cost before."],
        keywords: ["cpi", "consumer price index", "basket", "measured"],
        anchors: [["cpi", "consumer price index", "price index", "basket*", "measured with", "measure* inflation"]],
      },
    ],
    misconceptions: [
      {
        id: "one-price",
        label: "Inflation means one product got more expensive",
        wrong: [
          "Inflation is when the price of a specific product goes up.",
          "Inflation means one or two items became more expensive.",
        ],
        anchors: [["inflation"], ["one", "single", "specific", "one or two"], ["product", "good", "item"]],
        patterns: [
          "inflation (is|means) (just |only )?(when )?(the price of )?(one|a single|a specific) (product|good|item)",
          "inflation (is|means) (just |only )?(a |an )?(rise|increase|jump) in (the )?price of (one|a single|a specific|one or two) (product|good|item)",
        ],
        right:
          "Inflation is a sustained rise in the general price level across the economy, not a rise in one product's price.",
        correction:
          "One product getting pricier is a relative price change, not inflation. Inflation is when prices in general keep rising across the economy.",
      },
      {
        id: "money-more-valuable",
        label: "Inflation makes money more valuable",
        wrong: [
          "Inflation means your money becomes more valuable.",
          "Inflation makes each dollar worth more.",
        ],
        anchors: [["inflation", "money", "dollar", "rupee", "currency"], ["more valuable", "worth more", "valuable", "worth"]],
        patterns: [
          "inflation (makes|means) (your |each )?(money|dollar|rupee|currency) (is |becomes? |become )?(more valuable|worth more)",
        ],
        right: "Inflation erodes purchasing power: money becomes worth less because each unit buys fewer goods.",
        correction:
          "It's the opposite: with inflation your money is worth less, because the same amount buys fewer goods.",
      },
    ],
  },
  {
    id: "overfitting",
    subject: "Machine Learning",
    title: "Overfitting",
    tagline: "When a model memorizes instead of learning.",
    lesson: [
      "A model learns patterns from training data and is supposed to generalize to new, unseen data.",
      "Overfitting happens when a model learns the noise and quirks of the training set instead of the real underlying pattern.",
      "Signs: very high training accuracy but much worse performance on validation or test data.",
      "Common causes: the model is too complex for the amount of data, or it is trained too long on too little data.",
      "Remedies: more or better data, simpler models, regularization, early stopping, and cross-validation.",
    ],
    concepts: [
      {
        id: "memorizes-noise",
        label: "Memorizing noise",
        hint: "What exactly is the model learning that it shouldn't?",
        ideal:
          "Overfitting is when a model learns the noise and specific quirks of the training data instead of the general pattern.",
        alt: ["The model memorizes incidental details of the training examples rather than the real relationship."],
        keywords: ["noise", "memorize", "quirks", "specific", "memorises"],
        anchors: [
          ["memoriz*", "memoris*", "memorized", "memorised", "learns by heart", "memorization", "rote"],
          ["noise", "quirks", "specific details", "incidental", "random", "idiosyncras*", "accidental", "irrelevant"],
        ],
      },
      {
        id: "train-test-gap",
        label: "Train/test gap",
        hint: "How do you spot it in the scores?",
        ideal:
          "An overfit model performs very well on the training data but noticeably worse on new, unseen validation or test data.",
        alt: ["You see high training accuracy but low test accuracy."],
        keywords: ["training accuracy", "test accuracy", "unseen", "validation", "new data"],
        anchors: [
          ["training", "train"],
          ["test", "validation", "unseen", "new data", "holdout", "held-out", "never seen"],
        ],
      },
      {
        id: "too-complex",
        label: "Too complex for the data",
        hint: "What's wrong with the model or the dataset?",
        ideal:
          "Overfitting usually happens when the model is too complex or flexible for the amount and quality of data it is trained on.",
        alt: ["A very complicated model trained on a small dataset will fit random noise."],
        keywords: ["too complex", "complexity", "small data", "too little data", "flexible"],
        anchors: [
          ["complex", "complicated", "flexible", "many parameters", "high capacity", "powerful", "overly"],
          ["small", "little", "not enough", "limited", "too few", "insufficient", "scarce"],
        ],
      },
      {
        id: "generalization",
        label: "The goal is generalization",
        hint: "What do we actually want the model to do?",
        ideal:
          "The goal of machine learning is generalization: performing well on new examples that were not part of the training set.",
        alt: ["A useful model should work on data it has never seen before."],
        keywords: ["generalize", "generalization", "unseen", "new examples"],
        anchors: [["generaliz*", "unseen", "new examples", "never seen", "new data", "real world"]],
      },
      {
        id: "remedies",
        label: "How to fix it",
        hint: "Name at least one way to reduce overfitting.",
        ideal:
          "You can reduce overfitting with more training data, a simpler model, regularization, early stopping, or cross-validation.",
        alt: ["Getting more data or adding regularization brings training and validation performance closer together."],
        keywords: ["regularization", "more data", "early stopping", "cross-validation", "simpler"],
        anchors: [
          ["more data", "more training data", "more examples", "simpler", "regulariz*", "early stopping", "cross-validation", "cross validation", "dropout", "data augmentation", "prune", "pruning", "reduce complexity", "fewer parameters", "stop earlier"],
        ],
      },
    ],
    misconceptions: [
      {
        id: "perfect-train",
        label: "Near-perfect training accuracy means an excellent model",
        wrong: [
          "If a model gets almost 100 percent on the training data, it is an excellent model.",
          "High accuracy on the training set means the model has learned the task well.",
        ],
        anchors: [["model"], ["training", "train"], ["100", "perfect", "great", "excellent", "well", "highest"]],
        patterns: [
          "(almost |near(ly)? )?(100 ?%|perfect|high) accuracy (on|in) the training (data|set) means? (it is|the model is) (an? )?(excellent|great|good) model",
          "gets? (almost |near(ly)? )?(100 ?%|perfect|high) (percent|accuracy)? on the training (data|set).*(excellent|great|good) model",
        ],
        right:
          "High training accuracy can be a sign of overfitting; what matters is performance on unseen validation or test data.",
        correction:
          "Near-perfect training accuracy proves the model memorized the training set — not that it learned. Judge it on data it has never seen.",
      },
      {
        id: "longer-always-better",
        label: "Training longer always improves the model",
        wrong: ["Training a model for longer always makes it better.", "More epochs always improve performance on new data."],
        anchors: [["longer", "more epochs", "more training"], ["always", "better", "improve", "improves"]],
        patterns: ["training (for )?longer always (makes?|improves?)", "more (epochs|training) always (improves?|helps?)"],
        right:
          "Past a certain point, more training worsens overfitting and hurts performance on unseen data; validation performance tells you when to stop.",
        correction:
          "More training isn't always better. After a point, extra epochs fit noise and test accuracy drops — that's why early stopping exists.",
      },
    ],
  },
  {
    id: "recursion",
    subject: "Computer Science",
    title: "Recursion",
    tagline: "A function that solves a problem by calling itself on a smaller piece.",
    lesson: [
      "Recursion is when a function calls itself to solve a smaller version of the same problem.",
      "Every recursive function needs a base case: an input simple enough to answer directly, without calling itself again.",
      "The recursive case must move toward the base case (for example n → n − 1, or half the list).",
      "Each call waits on the call stack; when the base case returns, the answers unwind back up.",
      "Without a base case, or without progress toward it, recursion runs until the stack overflows.",
    ],
    concepts: [
      {
        id: "calls-itself",
        label: "A function calls itself",
        hint: "What makes a function recursive?",
        ideal: "Recursion is when a function calls itself to solve a smaller version of the same problem.",
        alt: ["A recursive function uses itself as a step in its own definition."],
        keywords: ["calls itself", "call itself", "itself", "self"],
        anchors: [["calls itself", "call itself", "calling itself", "itself", "self-referential", "recursive call"]],
      },
      {
        id: "base-case",
        label: "Base case stops it",
        hint: "How does the chain of calls ever stop?",
        ideal:
          "Every recursive function needs a base case: a simple input it can answer directly without making another recursive call.",
        alt: ["The base case is the stopping condition that returns an answer immediately."],
        keywords: ["base case", "stopping", "stop", "simplest"],
        anchors: [["base case", "base-case", "base condition", "stopping condition", "stopping rule"]],
      },
      {
        id: "smaller",
        label: "Smaller subproblem each time",
        hint: "What must each recursive call change?",
        ideal:
          "In the recursive case, each call must work on a smaller or simpler part of the problem so that it moves toward the base case.",
        alt: ["Each step shrinks the input, like n minus one or half the list."],
        keywords: ["smaller", "simpler", "toward", "progress", "reduce"],
        anchors: [["smaller", "simpler", "shrink*", "toward*", "reduce*", "closer", "n minus", "halv*", "less", "subproblem"]],
      },
      {
        id: "call-stack",
        label: "The call stack unwinds",
        hint: "What happens on the way back out?",
        ideal:
          "Each call pauses on the call stack until the inner call returns; then the results are combined and passed back up as the stack unwinds.",
        alt: ["The computer stacks up unfinished calls and completes them in reverse order once the base case returns."],
        keywords: ["call stack", "stack", "unwind", "returns", "reverse"],
        anchors: [["call stack", "stack", "unwind*", "paused", "pause", "waiting", "waits", "returns"]],
      },
      {
        id: "stack-overflow",
        label: "No base case → stack overflow",
        hint: "What goes wrong if the stopping rule is missing?",
        ideal:
          "Without a base case, or without shrinking the problem, the function keeps calling itself until it hits a stack overflow error.",
        alt: ["The calls never stop and the program crashes with a stack overflow."],
        keywords: ["stack overflow", "infinite", "crash", "never stops"],
        anchors: [["stack overflow", "overflow*", "infinite", "never stops", "forever", "crash*", "runs forever", "too many calls"]],
      },
    ],
    misconceptions: [
      {
        id: "recursion-is-loop",
        label: "Recursion is just another word for a loop",
        wrong: [
          "Recursion is just another name for a loop.",
          "A recursive function is the same thing as a for or while loop.",
        ],
        anchors: [["recursion", "recursive"], ["loop", "loops", "for", "while"]],
        patterns: [
          "recursion is (just )?(another (name|word) for )?(a |the )?loops?",
          "recursive function is (the same|just) (thing )?as a loop",
        ],
        right:
          "Recursion is a function calling itself, managed by the call stack; loops repeat a block of code without new function calls.",
        correction:
          "A loop repeats a block in one frame; recursion creates new function calls on the call stack, each with its own state. They can often replace each other, but they're not the same mechanism.",
      },
      {
        id: "calls-forever",
        label: "Recursion means calling itself forever",
        wrong: [
          "Recursion means a function keeps calling itself forever.",
          "A recursive function never stops calling itself.",
        ],
        anchors: [["recursion", "recursive", "function"], ["forever", "never stops", "endlessly", "never stop", "keeps calling"]],
        patterns: ["recursion (means|is when) .* (forever|never stops?|endlessly)"],
        right:
          "A properly written recursive function stops at the base case; only a missing or unreachable base case causes infinite recursion.",
        correction:
          "Only broken recursion runs forever. A correct recursive function has a base case that returns a direct answer, so the calls stop.",
      },
    ],
  },
  {
    id: "correlation-causation",
    subject: "Statistics",
    title: "Correlation vs. Causation",
    tagline: "When two things move together, which one is doing what?",
    lesson: [
      "Correlation is a statistical relationship: two variables change together in a pattern.",
      "Causation means changing one variable actually produces a change in the other.",
      "A correlation alone cannot prove causation: a confounding variable may affect both, or the causation may run in reverse.",
      "Example: ice cream sales and drowning deaths rise together, but hot weather drives both.",
      "Randomized controlled experiments, where researchers control the variable, are the strongest test of causation.",
    ],
    concepts: [
      {
        id: "correlation",
        label: "Correlation = association",
        hint: "What does correlation actually mean?",
        ideal:
          "Correlation is a statistical association: when one variable changes, the other tends to change in a predictable pattern.",
        alt: ["A correlation says two variables move together in some relationship."],
        keywords: ["association", "relationship", "pattern", "move together", "together"],
        anchors: [
          ["correlat*", "association", "associated", "relationship", "linked"],
          ["pattern", "together", "predictable", "tend*", "connection", "move"],
        ],
      },
      {
        id: "causation",
        label: "Causation = one produces the other",
        hint: "What extra claim does causation make?",
        ideal: "Causation means that changing one variable directly produces a change in the other.",
        alt: ["A causal link means one thing actually makes the other happen."],
        keywords: ["causes", "produces", "directly", "makes"],
        anchors: [
          ["caus*", "produces", "produce", "makes", "leads to", "results in"],
          ["directly", "actually", "one variable", "change in the other", "one thing"],
        ],
      },
      {
        id: "not-proof",
        label: "Correlation isn't proof",
        hint: "Can a strong correlation prove that one thing caused the other?",
        ideal:
          "A correlation alone does not prove causation, because the relationship might come from a third factor or run in the opposite direction.",
        alt: ["Two things moving together doesn't mean one caused the other."],
        keywords: ["does not prove", "doesn't mean", "not prove", "coincidence"],
        anchors: [
          ["not prove", "does not prove", "doesn't prove", "does not mean", "doesn't mean", "not mean", "cannot prove", "can't prove", "not necessarily", "no proof"],
          ["confound*", "third factor", "reverse", "coincidence", "other explanation", "hidden", "confounder*"],
        ],
      },
      {
        id: "confounding",
        label: "Confounders and reverse causation",
        hint: "Name a third explanation for a correlation.",
        ideal:
          "A confounding variable can influence both variables at once, and reverse causation can mean the effect actually causes the supposed cause.",
        alt: ["Hidden factors or a reversed arrow can create a correlation with no direct link."],
        keywords: ["confound", "confounding", "third factor", "reverse", "hidden"],
        anchors: [["confound*", "third factor", "third variable", "hidden factor", "hidden variable", "lurking", "reverse causation", "reverse causality", "common cause", "other factor", "reverse"]],
      },
      {
        id: "experiment",
        label: "Randomized experiments test cause",
        hint: "How can researchers test for causation?",
        ideal:
          "Randomized controlled experiments are the strongest test of causation because randomly assigning the treatment balances out confounding variables.",
        alt: ["Randomly splitting people into groups and controlling the variable lets researchers isolate the cause."],
        keywords: ["experiment", "randomized", "control", "trial", "assign"],
        anchors: [["experiment*", "trial*", "randomiz*", "randomis*", "randomly assign*", "controlled study", "rct", "control group"]],
      },
    ],
    misconceptions: [
      {
        id: "correlation-proves",
        label: "A correlation proves causation",
        wrong: [
          "If two things are correlated, one must have caused the other.",
          "A correlation proves that one thing causes the other.",
        ],
        anchors: [["correlation", "correlated"], ["proves", "prove", "means", "cause", "causes", "caused", "must"]],
        patterns: [
          "correlation (proves?|means?|shows?) (that )?(one|it)? ?(thing )?causes?",
          "if two things are correlated,? one (must )?(have )?cause[sd]?",
        ],
        right:
          "A correlation does not prove causation; confounding variables or reverse causation can explain the relationship.",
        correction:
          "Correlation doesn't prove cause. Before claiming causation, rule out a confounding factor and reverse causation — the gold standard is a randomized experiment.",
      },
      {
        id: "stronger-more-causal",
        label: "A stronger correlation means more causation",
        wrong: [
          "The stronger the correlation, the more likely it is that one thing causes the other.",
          "A correlation close to 1 proves causation.",
        ],
        anchors: [["correlation", "correlated"], ["stronger", "strong", "close to 1", "strongest"]],
        patterns: [
          "stronger (the )?correlation.*(more )?(likely )?(to be )?caus",
          "correlation (close to|near|of) 1 (proves?|means?) (causation|cause)",
        ],
        right: "The strength of a correlation says nothing by itself about whether the relationship is causal.",
        correction:
          "Strength isn't proof. A near-perfect correlation can still be produced by a confounder; only a well-designed experiment can support causation.",
      },
    ],
  },
];

export const SUBJECT_COLORS: Record<string, string> = {
  Biology: "sage",
  Physics: "sky",
  Economics: "gold",
  "Machine Learning": "violet",
  "Computer Science": "sky",
  Statistics: "sage",
};

export function topicById(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}
