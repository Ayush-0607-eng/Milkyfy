# MILKYFY 🥛

> **Shake the boring.** An immersive, scroll-driven 3D milkshake brand website.

MILKYFY is a fictional Gen Z milkshake brand, and this project is its interactive advertising site. Instead of a normal landing page, the whole site is one continuous 3D film that you control with your scroll wheel (or finger). Milkshake bottles spin, swap and fly across the screen, ingredients orbit around them, milk splashes burst out, and a crew of cows in sunglasses sips shakes under a beach umbrella.

It is built entirely with free, open-source tools. No paid services, no API keys, no backend, and no external 3D models or images.

- Link: [Milkyfy](https://milkyfy.vercel.app/)

---

## Features

- **Scroll-scrubbed 3D storytelling**: every movement is tied to scroll position, so scrolling backwards reverses the animation.
- **Five procedural 3D bottles** with different shapes and sizes, all generated in code:
  - a bear-shaped bottle
  - a tall jar with straws and cream
  - a round bottle with a mini umbrella
  - a tapered tumbler with berries
  - a slim mint bottle
- **Realistic details**: glass shells, creamy liquid, wrapped labels and transparent water droplets that slide down the bottles.
- **Ingredient explosion**: strawberries, ice, blueberries, chocolate, mango and cream orbit the bottle in 3D with layered depth.
- **Flavour journey**: four flavours with scroll-driven background colour changes and a clickable flavour indicator.
- **3D splashes**: milk and chocolate splashes burst at key moments.
- **Chilled scene**: ice-cold mist and faster condensation.
- **3D cow crew**: cows in sunglasses sipping milkshakes through straws under a beach umbrella, with a glowing sun.
- **Playable mini-game**: a cow catches falling strawberries and avoids rotten ones. Keyboard and touch support, with score, lives and restart.
- **Smooth scrolling**: Lenis is synchronised with GSAP ScrollTrigger.
- **Responsive**: the layout and particle counts adapt on mobile.
- **Accessible**: respects `prefers-reduced-motion`.
- **Zero cost**: all assets are procedural or bundled locally, and fonts are installed from npm.

---

## Tech Stack

| Purpose | Technology |
| --- | --- |
| Build tool | [Vite](https://vitejs.dev/) |
| Language | TypeScript |
| 3D rendering | [Three.js](https://threejs.org/) (WebGL) |
| Scroll animation | [GSAP](https://gsap.com/) + ScrollTrigger |
| Smooth scrolling | [Lenis](https://lenis.darkroom.engineering/) |
| Fonts | Fredoka and Nunito via [Fontsource](https://fontsource.org/) |
| Styling | Plain CSS |
| Mini-game | HTML Canvas 2D |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- npm (comes with Node.js)
- Git

### Clone and run

```bash
git clone https://github.com/Ayush-0607-eng/milkyfy.git
cd milkyfy
npm install
npm run dev
```

Then open the local URL shown in your terminal (usually `http://localhost:5173`).

### Production build

```bash
npm run build
npm run preview
```

The optimised site is generated in the `dist/` folder.

---

## Project Structure

```
milkyfy/
├── index.html          Page structure and scene copy
├── package.json
├── tsconfig.json
└── src/
    ├── main.ts         3D scene, bottles, cows, splashes and scroll timeline
    ├── game.ts         Cow strawberry-catching mini-game
    ├── cow.ts          Cow mascot SVG (logo and game sprite)
    ├── data.ts         Flavours, colours and social links
    └── style.css       Layout, typography and overlays
```

---

## Customisation

Open `src/data.ts` to change:

- flavour names, colours and copy
- the final call-to-action link (`CTA_URL`)
- social links

---

## Browser Support

Works best in modern desktop and mobile browsers with WebGL support (Chrome, Edge, Firefox and Safari).

---

## Author

**Ayush Srivastava**

- GitHub: [Ayush-0607-eng](https://github.com/Ayush-0607-eng)
- Instagram: [@ayushsriv21](https://www.instagram.com/ayushsriv21)
- YouTube: [@MrXuPium](https://www.youtube.com/@MrXuPium)
- Link: [Milkyfy](https://milkyfy.vercel.app/)

---

© 2026 MILKYFY. All sips reserved. Created by Ayush Srivastava