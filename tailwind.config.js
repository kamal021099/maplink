/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Sobha apartment palette — warm ivory, champagne, oak and brass,
      // sampled from the residence photography in src/assets/flats.
      colors: {
        sobha: {
          ink: "#2B2521", // espresso — primary text, dark buttons
          bark: "#4A4038", // secondary dark
          bronze: "#8A7A66", // muted brown — secondary text
          brass: "#C6A15B", // gold accent
          champagne: "#E8D9BE", // pale gold
          sand: "#E3D6C0", // borders
          cream: "#EFE7D8",
          ivory: "#F7F2E8", // panels
          linen: "#FBF8F2", // page background
          clay: "#B4573A", // terracotta — routes, strong accent
          sage: "#AEB694", // muted green
        },
      },
    },
  },
  plugins: [],
};
