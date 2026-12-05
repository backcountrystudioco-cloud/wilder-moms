/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream:    '#FBF1E4', // warm cream
        ember:    '#A9380D', // burnt rust
        terra:    '#8E2F0B', // burnt rust, pressed
        gold:     '#EFA725', // marigold
        peach:    '#F2A58A', // wild peach
        blush:    '#F8D3C4',
        ink:      '#382414', // earthy espresso
        inkl:     '#5E4536',
        inkll:    '#64503F',
        forest:   '#393F2E', // deep forest
        olive:    '#393F2E',
        parchment:'#F6E7D6',
        slate:    '#382414',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'DM Sans', 'system-ui', 'sans-serif'],
        poster: ['Fraunces', 'Georgia', 'serif'],
      },
      borderRadius: {
        '3xl': '1.15rem',
      },
    },
  },
  plugins: [],
}
