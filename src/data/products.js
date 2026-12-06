// Concept catalogue. Replace sample prices, sizes and copy before a commercial launch.
export const products = [
  {
    id: "mitti",
    number: "01",
    name: "Mitti",
    tagline: "The feeling of first rain.",
    family: "Earthy",
    price: 1490,
    size: "12 ml",
    color: "#cc613b",
    bg: "#e8b48c",
    image: "mitti.webp",
    notes: ["Warm clay", "Rain-soaked earth", "Soft woods"],
    description:
      "That first breath after the rain. A warm, earthy fragrance concept that brings an everyday moment a little closer.",
    mood: "Grounded · nostalgic · quiet",
    detail:
      "An interpretation of rain meeting warm earth. The note descriptions are creative direction, not a verified ingredient list.",
  },
  {
    id: "gulab",
    number: "02",
    name: "Gulab",
    tagline: "A rose, with a little attitude.",
    family: "Floral",
    price: 1690,
    size: "12 ml",
    color: "#a82950",
    bg: "#f3bfd0",
    image: "gulab.webp",
    notes: ["Rose petals", "Fresh green facets", "Soft warmth"],
    description:
      "A modern rose story: expressive, soft and full of character. Made for the moments you want to keep.",
    mood: "Expressive · romantic · soft",
    detail:
      "A floral creative direction inspired by Indian roses. Final formula and ingredients are to be confirmed.",
  },
  {
    id: "khus",
    number: "03",
    name: "Khus",
    tagline: "Find your ground.",
    family: "Green",
    price: 1590,
    size: "12 ml",
    color: "#496943",
    bg: "#c8d4a4",
    image: "khus.webp",
    notes: ["Vetiver roots", "Green freshness", "Earthy woods"],
    description:
      "Green, rooted and quietly distinctive. An ode to slowing down and finding your own rhythm.",
    mood: "Fresh · rooted · reflective",
    detail:
      "A vetiver-inspired creative direction. Final formula and ingredients are to be confirmed.",
  },
  {
    id: "discovery",
    number: "SET",
    name: "The Discovery Set",
    tagline: "Three moods. Your first RAAG.",
    family: "Discovery",
    price: 790,
    size: "3 × 2 ml",
    color: "#121eb4",
    bg: "#ff5b08",
    notes: ["Mitti", "Gulab", "Khus"],
    description:
      "Meet all three fragrance concepts in one small introduction. Explore, wear, repeat — and find the note that feels like you.",
    mood: "A little bit of everything",
    detail:
      "Concept set containing three 2 ml perfume-oil samples. Packaging and availability are illustrative.",
  },
];
export const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
export const getProduct = (id) => products.find((p) => p.id === id);
export const faq = [
  [
    "What is an attar?",
    "Attar is a fragrance traditionally worn as an oil. This RAAG concept explores that personal, close-to-the-skin ritual through three contemporary fragrance directions.",
  ],
  [
    "How do I apply perfume oil?",
    "Dab a small amount onto your wrist or another pulse point using the applicator. Start lightly. Follow the final product label and avoid eyes, broken skin and irritated areas.",
  ],
  [
    "Which fragrance should I choose?",
    "Start with Mitti for an earthy direction, Gulab for floral, or Khus for green and rooted. The Discovery Set is designed to let you explore all three.",
  ],
  [
    "What sizes are shown?",
    "The concept catalogue shows 12 ml bottles and a discovery set with three 2 ml samples. These are sample specifications for this demonstration.",
  ],
  [
    "Can I place a real order here?",
    "This is a working storefront demonstration. You can build a bag and explore checkout, but no payment is collected and no order is submitted.",
  ],
  [
    "Where are shipping and ingredient details?",
    "Shipping, returns and the final ingredient list will be published once the products and business policies are confirmed. No delivery times, formulation or longevity claims are being made in this demo.",
  ],
];
