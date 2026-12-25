export type SampleKind = "strong" | "partial" | "misconception";

export interface EvalSample {
  topicId: string;
  kind: SampleKind;
  text: string;
  /** Concept ids expected to be covered (others may vary unless expectMissing is set). */
  expectCovered?: string[];
  /** Concept ids that must not be covered. */
  expectMissing?: string[];
  /** Misconception ids expected to be flagged. */
  expectMisconceptions?: string[];
}

export const OFFTOPIC_SAMPLE =
  "My grandmother bakes bread on Sundays. She mixes flour, yeast and warm water, then waits for the dough to rise before putting it in the oven. The whole house smells amazing by noon.";

/**
 * Hand-labelled explanations used by scripts/eval-real.mjs (and the gated
 * real.eval.test.ts) to calibrate thresholds and report accuracy. These are
 * written in a student's voice, including typical wrong ideas.
 */
export const EVAL_SAMPLES: EvalSample[] = [
  {
    topicId: "photosynthesis",
    kind: "strong",
    text: "Photosynthesis is how a plant makes its own food. Inside the chloroplasts of leaf cells, a green pigment called chlorophyll absorbs sunlight. The plant takes carbon dioxide from the air and water from the soil, and the light energy splits the water. The oxygen that gets released comes from that water, not from the carbon dioxide. The plant uses the carbon dioxide and the leftover hydrogen to build glucose, a sugar that stores chemical energy. That sugar feeds the plant and becomes food for animals, so photosynthesis is where almost all food chains get their energy.",
  },
  {
    topicId: "photosynthesis",
    kind: "partial",
    text: "Photosynthesis is how plants use sunlight to turn carbon dioxide and water into sugar. It happens in the leaves.",
    expectCovered: ["inputs"],
    expectMissing: ["oxygen-source"],
  },
  {
    topicId: "photosynthesis",
    kind: "misconception",
    text: "Plants get their food from the soil. Their roots soak up water and nutrients, and the leaves turn carbon dioxide into oxygen so we can breathe.",
    expectMisconceptions: ["food-from-soil", "oxygen-from-co2"],
  },
  {
    topicId: "newtons-third-law",
    kind: "strong",
    text: "Newton's third law says that forces always come in pairs. If object A pushes on object B, then B pushes back on A with a force that is equal in size and opposite in direction. Those two forces act on two different objects, so they never cancel each other out. They are also the same type of force: if one is gravity, the other is gravity too. A good example is a rocket, which pushes hot gas backward and the gas pushes the rocket forward, which is why it works in space.",
  },
  {
    topicId: "newtons-third-law",
    kind: "partial",
    text: "Newton's third law says every action has an equal and opposite reaction. For example, when you jump, you push down on the ground and it pushes you up.",
    expectCovered: ["equal-opposite", "examples"],
    expectMissing: ["same-type"],
  },
  {
    topicId: "newtons-third-law",
    kind: "misconception",
    text: "When you push a wall, the wall pushes back on you equally and in the opposite direction. Because the two forces cancel each other out, nothing happens. A bigger or faster object pushes harder than the thing it hits.",
    expectMisconceptions: ["forces-cancel", "bigger-pushes-harder"],
  },
  {
    topicId: "opportunity-cost",
    kind: "strong",
    text: "Opportunity cost is the value of the next-best alternative that you give up when you make a choice. It is not the money you pay, and you do not add up every option you did not choose — only the single best alternative counts. It can be more than money: choosing to study for an hour costs you the hour of sleep or the time with friends that you gave up. It also depends on the situation, because what you give up depends on what else you could have done at that moment. Money already spent or time already lost is a sunk cost and should not affect your next decision.",
  },
  {
    topicId: "opportunity-cost",
    kind: "partial",
    text: "Opportunity cost is what you give up when you choose one thing over another. For example, if you go to a movie, you give up the time you could have spent studying.",
    expectCovered: ["value-given-up"],
    expectMissing: ["sunk-costs"],
  },
  {
    topicId: "opportunity-cost",
    kind: "misconception",
    text: "Opportunity cost is the money you pay for something. It is the sum of all the other options you did not choose.",
    expectMisconceptions: ["it-is-the-price", "all-alternatives"],
  },
  {
    topicId: "natural-selection",
    kind: "strong",
    text: "A population of beetles has natural variation: some are green and some are brown. The brown ones are easier for birds to spot on green leaves, so they survive and reproduce less. The green beetles survive and reproduce more, and because colour is inherited, they pass their genes to their offspring. Over many generations, the green trait becomes more common in the population. The environment — here, the birds and the leaf colour — decides which trait is helpful. Individual beetles do not change during their lifetime.",
  },
  {
    topicId: "natural-selection",
    kind: "partial",
    text: "In any population, individuals differ from each other. Some of these differences help them survive and have more babies, so those traits become more common over generations.",
    expectCovered: ["variation", "differential-reproduction", "generations"],
    expectMissing: ["environment"],
  },
  {
    topicId: "natural-selection",
    kind: "misconception",
    text: "Giraffes stretch their necks to reach higher leaves, so their necks get longer during their lifetime and they pass that longer neck on to their children. That is how individuals evolve. Survival of the fittest means the strongest animals survive.",
    expectMisconceptions: ["individuals-adapt", "fittest-strongest"],
  },
  {
    topicId: "inflation",
    kind: "strong",
    text: "Inflation is a sustained rise in the general price level across the economy, not just one product getting more expensive. When inflation happens, your money loses purchasing power, because each rupee buys fewer goods than before. One cause is demand-pull inflation: people spend more than the economy can produce, so prices get bid up. Another is cost-push inflation: when energy or wages cost more, businesses pass those higher production costs on to customers. Economists measure inflation with the consumer price index, which tracks the price of a fixed basket of goods over time.",
  },
  {
    topicId: "inflation",
    kind: "partial",
    text: "Inflation is when prices in general keep rising across the economy. That means your money buys less than it used to. It happens when people spend too much money.",
    expectCovered: ["general-prices", "purchasing-power"],
    expectMissing: ["measured-cpi"],
  },
  {
    topicId: "inflation",
    kind: "misconception",
    text: "Inflation is just a rise in the price of one product, like when petrol gets expensive. And it makes each dollar worth more.",
    expectMisconceptions: ["one-price", "money-more-valuable"],
  },
  {
    topicId: "overfitting",
    kind: "strong",
    text: "Overfitting happens when a model memorizes the noise and quirks of the training data instead of learning the real pattern. You can spot it because training accuracy is very high but accuracy on new, unseen validation data is much worse. It usually happens when a model is too complex for the small amount of data it was trained on. The goal is generalization: doing well on examples the model has never seen. To fix it, you can get more data, simplify the model, add regularization, use early stopping, or cross-validate.",
  },
  {
    topicId: "overfitting",
    kind: "partial",
    text: "Overfitting is when a model memorises the training data, including its noise. It does great on the training set but badly on new data.",
    expectCovered: ["memorizes-noise", "train-test-gap"],
    expectMissing: ["remedies"],
  },
  {
    topicId: "overfitting",
    kind: "misconception",
    text: "If a model gets almost 100 percent on the training data, it is an excellent model. Training a model for longer always makes it better, so more epochs always improve performance on new data.",
    expectMisconceptions: ["perfect-train", "longer-always-better"],
  },
  {
    topicId: "recursion",
    kind: "strong",
    text: "Recursion is when a function calls itself to solve a smaller version of the same problem. Every recursive function needs a base case — a simple input it can answer directly without calling itself again. Each recursive call must move toward the base case, for example by shrinking n to n minus one or halving the list. Every paused call waits on the call stack, and when the base case returns, the results pass back up as the stack unwinds. If there is no base case, the function calls itself forever and crashes with a stack overflow.",
  },
  {
    topicId: "recursion",
    kind: "partial",
    text: "Recursion is when a function calls itself. It needs a base case so it knows when to stop.",
    expectCovered: ["calls-itself", "base-case"],
    expectMissing: ["call-stack"],
  },
  {
    topicId: "recursion",
    kind: "misconception",
    text: "Recursion is just another name for a loop. The function keeps calling itself and never stops on its own.",
    expectMisconceptions: ["recursion-is-loop", "calls-forever"],
  },
  {
    topicId: "correlation-causation",
    kind: "strong",
    text: "Correlation means two variables are associated: when one changes, the other tends to change in a predictable pattern. Causation is stronger: changing one variable directly produces a change in the other. A correlation alone does not prove causation, because a confounding variable can affect both, or the causation could run in reverse. For example, ice cream sales and drowning deaths rise together, but hot weather is a hidden factor that drives both. The strongest way to test causation is a randomized controlled experiment, where researchers randomly assign the treatment so confounders balance out.",
  },
  {
    topicId: "correlation-causation",
    kind: "partial",
    text: "Correlation means two things tend to move together in a pattern. But correlation does not prove causation, because a hidden third factor might be causing both.",
    expectCovered: ["correlation", "not-proof"],
    expectMissing: ["experiment"],
  },
  {
    topicId: "correlation-causation",
    kind: "misconception",
    text: "If two things are correlated, one must have caused the other. The stronger the correlation, the more likely it is that one thing causes the other, and a correlation close to 1 proves causation.",
    expectMisconceptions: ["correlation-proves", "stronger-more-causal"],
  },
];
