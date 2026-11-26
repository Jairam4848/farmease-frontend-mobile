/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
    "./src/features/**/*.{js,jsx,ts,tsx}",
    "./src/hooks/**/*.{js,jsx,ts,tsx}",
    "./src/providers/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        farm: {
          paper: "#F5F3E9",
          surface: "#FFFDF6",
          forest: "#153C2E",
          ink: "#20382A",
          muted: "#617260",
          line: "#DFE3D3",
          lime: "#D8ED91",
          sage: "#E8EDDC",
          clay: "#AF5436",
          peach: "#F3DFCD",
        },
      },
    },
  },
  plugins: [],
};
