// Data-driven scene config for the Notes story (Mitti > Gulab > Khus).
// Ingredient imagery is concept art, not a verified formulation list.
export const UPGRADE_IMAGES = "images/raag-upgrade/";

// art positions: x / y / w are percentages of the (desktop) stage.
// label `at` and connector `line` are percentages of the ingredient's own box.
export const SCENTS = [
  {
    id: "mitti",
    number: "01",
    bg: "#111db5",
    tagline: "MEMORIES, IN A BOTTLE.",
    headline: ["WHAT FIRST", "RAIN FEELS LIKE."],
    foot: "Earthy. Grounded. Unmistakably Mitti.",
    facets: [
      {
        key: "earth",
        label: "EARTH",
        caption: "Rain on warm clay.",
        text: "A memory of the first monsoon rain meeting sun-warmed earth.",
      },
      {
        key: "root",
        label: "ROOT",
        caption: "Grounded in feeling.",
        text: "An earthy, rooted mood: calm, tactile and quietly distinctive.",
      },
      {
        key: "oil",
        label: "OIL",
        caption: "A closer kind of fragrance.",
        text: "A tiny dab, a personal ritual. Discover the perfume-oil format.",
      },
    ],
    art: [
      {
        id: "clay",
        src: "ingredients/wet-clay.webp",
        dim: [900, 522],
        x: 30,
        y: 54,
        w: 17,
        rot: -4,
        label: "EARTH",
        sub: "rain on warm clay",
        at: [-4, -58],
        line: [45, -26, 40, 30],
      },
      {
        id: "root",
        src: "ingredients/vetiver-roots.webp",
        dim: [760, 865],
        x: 41.5,
        y: 62,
        w: 11,
        rot: 0,
        label: "ROOT",
        sub: "green and grounding",
        at: [112, 38],
        line: [112, 48, 70, 52],
      },
      {
        id: "oil",
        src: "ingredients/amber-oil.webp",
        dim: [760, 434],
        x: 83.5,
        y: 79,
        w: 10.5,
        rot: -6,
        label: "OIL",
        sub: "close to the skin",
        at: [-18, 118],
        line: [20, 112, 45, 62],
      },
    ],
  },
  {
    id: "gulab",
    number: "02",
    bg: "#8f1b46",
    tagline: "A SOFTER KIND OF BOLD.",
    headline: ["A ROSE, WITH", "A LITTLE ATTITUDE."],
    foot: "Floral. Soft. Unmistakably Gulab.",
    facets: [
      {
        key: "petal",
        label: "PETAL",
        caption: "Expressive and soft.",
        text: "A modern rose story: full of character and made for the moments you want to keep.",
      },
      {
        key: "green",
        label: "GREEN",
        caption: "A fresh, dewy edge.",
        text: "Fresh green facets keep the rose light, bright and a little unexpected.",
      },
      {
        key: "warmth",
        label: "WARMTH",
        caption: "Soft warmth, close to the skin.",
        text: "A gentle warmth settles in underneath the petals as it wears.",
      },
    ],
    art: [
      {
        id: "petals",
        src: "ingredients/rose-petals.webp",
        dim: [1100, 782],
        x: 27,
        y: 47,
        w: 31,
        rot: 0,
        label: null, // art only: keeps the rose clear of the label and heading
      },
    ],
  },
  {
    id: "khus",
    number: "03",
    bg: "#2d4a2c",
    tagline: "FIND YOUR GROUND.",
    headline: ["FIND YOUR", "GROUND."],
    foot: "Green. Rooted. Unmistakably Khus.",
    facets: [
      {
        key: "root",
        label: "ROOT",
        caption: "Find your ground.",
        text: "Green, rooted and quietly distinctive. An ode to slowing down.",
      },
      {
        key: "green",
        label: "GREEN",
        caption: "Cool, green freshness.",
        text: "A fresh, dewy green keeps the roots light and easy to wear.",
      },
      {
        key: "woods",
        label: "WOODS",
        caption: "Earthy woods to finish.",
        text: "Earthy woods give it a calm, grounded finish.",
      },
    ],
    art: [
      {
        id: "vetiver",
        src: "ingredients/vetiver-roots.webp",
        dim: [760, 865],
        x: 35,
        y: 49,
        w: 16,
        rot: 4,
        label: "ROOT",
        sub: "green and grounding",
        at: [110, 22],
        line: [110, 34, 62, 40],
      },
    ],
  },
];

export const SCENT_IDS = SCENTS.map((s) => s.id);
export const ingredientSrc = (name) =>
  `${import.meta.env.BASE_URL}${UPGRADE_IMAGES}${name}`;
