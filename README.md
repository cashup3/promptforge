# PromptForge — 3D Course Landing Page

A Shopify-style product landing page for selling an online course package on **how to write AI prompts**, featuring real interactive **3D objects** built with [Three.js](https://threejs.org/).

## ✨ Features

- **Immersive 3D background** — a drifting particle field + a slowly rotating wireframe "neural" icosahedron, with pointer parallax and scroll-reactive camera.
- **Hero 3D cluster** — floating prompt-themed shapes (icosahedron, torus, cube, octahedron, dodecahedron, torus knot) that react to your mouse.
- **Interactive 3D "package"** — a glossy gift-box product that you can **drag to rotate**, with a glowing `>_` prompt symbol and orbiting spheres.
- **Shopify-style storefront sections** — sticky nav, hero, trust marquee, feature grid, product showcase, full curriculum, stats, testimonials, 3-tier pricing, FAQ accordion, final CTA, footer, and a buy modal.
- **Polished UX** — scroll reveal animations, count-up stats, animated gradients, glassmorphism, mobile menu, and a fully responsive layout.
- **Accessibility** — respects `prefers-reduced-motion`, semantic HTML, and keyboard-dismissible modal.

## 🧱 Tech

- Plain **HTML + CSS + JavaScript** — no build step required.
- **Three.js 0.160** loaded via an ES module import map from a CDN (`unpkg`).
- Google Fonts: *Sora* + *Inter*.

## 🚀 Run it

Because the page uses ES modules and a CDN import map, open it through a local web server (not by double-clicking the file).

### Option A — Python

```bash
cd promptforge
python -m http.server 5173
```

Then open <http://localhost:5173>.

### Option B — Node (if you have it)

```bash
cd promptforge
npx serve .
```

> An internet connection is required on first load so the browser can fetch Three.js and the fonts from their CDNs.

## 📁 Structure

```
promptforge/
├── index.html   # markup + import map for Three.js
├── styles.css   # all styling, animations, responsive rules
├── main.js      # 3D scenes (background, hero, package) + interactions
└── README.md
```

## 🎨 Customizing

- **Brand colors** live as CSS variables at the top of `styles.css` (`--brand`, `--brand-2`, `--accent`, `--grad`).
- **Copy, pricing, and curriculum** are plain HTML in `index.html` — edit the text directly.
- **3D shapes** are defined in the `shapes` array in `initHero3D()` and the package geometry in `initPackage3D()` inside `main.js`.
- **Hook up real checkout**: replace the demo buy modal in `initInteractions()` with your Shopify Buy Button or Stripe Checkout link.

---

Built as a demo storefront — connect your Shopify/Stripe checkout to start taking real payments.
