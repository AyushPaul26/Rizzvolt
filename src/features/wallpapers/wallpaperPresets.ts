export const themes = [
  { id: "neon", name: "Neon Cyber Ring", color: "#63f9d0", bg: "#103d40" },
  { id: "wave", name: "Liquid Emerald Wave", color: "#97ff97", bg: "#084633" },
  {
    id: "black",
    name: "AMOLED Minimal Clock",
    color: "#f8faff",
    bg: "#000000",
  },
  { id: "plasma", name: "Plasma Bolt", color: "#c5a0ff", bg: "#391565" },
  {
    id: "solar",
    name: "Solar Flare Gradient",
    color: "#ffca85",
    bg: "#8c3829",
  },
  {
    id: "matrix",
    name: "Retro Matrix Digits",
    color: "#79ff62",
    bg: "#0c291e",
  },
];
export type Theme = (typeof themes)[number];
