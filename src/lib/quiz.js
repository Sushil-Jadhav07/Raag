import { getProduct } from "../data/products.js";

// The three catalogue fragrances the finder can recommend, in catalogue order.
// Catalogue order is the FINAL tie-break (see recommend()).
export const FINDER_IDS = ["mitti", "gulab", "khus"];

const s = (mitti, gulab, khus) => ({ mitti, gulab, khus });

export const QUESTIONS = [
  {
    id: "pull",
    weight: 2, // the scent-family preference counts double
    prompt: "Which of these pulls you in?",
    options: [
      { id: "earth", label: "Rain on warm earth", scores: s(3, 0, 1) },
      { id: "floral", label: "A fresh-cut rose", scores: s(0, 3, 0) },
      { id: "green", label: "Cool green roots", scores: s(1, 0, 3) },
    ],
  },
  {
    id: "mood",
    weight: 1,
    prompt: "How do you want to feel?",
    options: [
      { id: "nostalgic", label: "Nostalgic and quiet", scores: s(3, 1, 0) },
      { id: "expressive", label: "Expressive and soft", scores: s(0, 3, 1) },
      { id: "reflective", label: "Fresh and reflective", scores: s(1, 0, 3) },
    ],
  },
  {
    id: "moment",
    weight: 1,
    prompt: "When will you wear it most?",
    options: [
      { id: "evening", label: "A slow evening at home", scores: s(3, 1, 1) },
      {
        id: "celebrate",
        label: "A day worth dressing up for",
        scores: s(0, 3, 1),
      },
      { id: "morning", label: "An unhurried morning", scores: s(1, 0, 3) },
    ],
  },
];

/** Weighted totals per fragrance id for the answers given so far. */
export function scoreAnswers(answers) {
  const totals = Object.fromEntries(FINDER_IDS.map((id) => [id, 0]));
  for (const q of QUESTIONS) {
    const option = q.options.find((o) => o.id === answers[q.id]);
    if (!option) continue;
    for (const id of FINDER_IDS)
      totals[id] += (option.scores[id] || 0) * q.weight;
  }
  return totals;
}

/**
 * Deterministic recommendation.
 * 1. Highest weighted total wins.
 * 2. Tie-break: the score from the first question (the scent family the person
 *    said pulls them in), so "floral" ties resolve towards Gulab.
 * 3. Still tied: catalogue order (Mitti, Gulab, Khus).
 * Returns the catalogue product, so name and price always come from the catalogue.
 */
export function recommend(answers) {
  const totals = scoreAnswers(answers);
  const first = QUESTIONS[0].options.find(
    (o) => o.id === answers[QUESTIONS[0].id],
  );
  const ranked = FINDER_IDS.map((id, index) => ({
    id,
    index,
    total: totals[id],
    primary: first ? first.scores[id] || 0 : 0,
  })).sort(
    (a, b) => b.total - a.total || b.primary - a.primary || a.index - b.index,
  );
  return getProduct(ranked[0].id);
}

export const isComplete = (answers) => QUESTIONS.every((q) => answers[q.id]);
