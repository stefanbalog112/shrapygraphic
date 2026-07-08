# Sharpy Graphix — Creative Studio Website

A premium, interactive single-page site built with **pure HTML5, CSS3 and modern
ES6 JavaScript**. No frameworks, no build step — just open `index.html`.

> _Creative visuals that make brands unforgettable._

## ✨ Features
- Cinematic **loading screen** with progress + reveal
- **Custom cursor** with hover / view states
- **Mouse-reactive background**: Three.js floating objects + 2D particle/line field + cursor glow
- **Lenis** smooth scrolling + **GSAP ScrollTrigger** reveals (fade / slide / scale / mask / word-by-word)
- **Scroll progress bar**, parallax, animated process timeline
- Tilt cards, magnetic buttons, infinite marquee, rotating job titles
- Sections: Hero · About · Services · Process · Portfolio (lightbox) · Pricing · Testimonials (carousel) · FAQ (accordion) · Contact · Footer
- Fully **responsive** (desktop → mobile), **accessible** (semantic + ARIA), **SEO-ready** (OG, Twitter, sitemap, robots)
- Respects `prefers-reduced-motion`

## 🗂 Structure
```
/
├── index.html
├── css/
│   ├── reset.css         # baseline reset
│   ├── variables.css     # design tokens (colors, type, spacing, motion)
│   ├── layout.css        # structure, nav, sections
│   ├── components.css    # buttons, cards, loader, cursor, form, lightbox
│   ├── animations.css    # keyframes + reveal states
│   └── responsive.css    # breakpoints
├── js/
│   ├── cursor.js         # custom cursor
│   ├── particles.js      # 2D mouse-reactive particles
│   ├── three.js          # 3D floating objects
│   ├── scroll.js         # Lenis + progress + ScrollTrigger bridge
│   ├── animations.js     # GSAP reveals, text split, parallax, tilt
│   └── main.js           # orchestration + UI components
├── images/  ├── icons/  ├── fonts/
├── robots.txt  ├── sitemap.xml
```

## 🎨 Brand
| Token | Value |
|-------|-------|
| Primary (black) | `#000000` |
| Dark blue | `#233D4D` |
| Accent (orange) | `#FE7F2D` |
| Light | `#EAECF0` |
| Font | Space Grotesk |

## ▶️ Run locally
Any static server works, e.g.:
```bash
npx serve .
# or
python3 -m http.server 4321
```

## 🔭 Next.js migration notes
The project is intentionally modular and migration-friendly:
- **Tokens** in `css/variables.css` → drop into `globals.css` `:root`.
- Each section maps cleanly to a React component (`<Hero/>`, `<Services/>`, …).
- JS modules are framework-agnostic; move logic into `useEffect` hooks and
  guard browser globals with `typeof window !== "undefined"`.
- Swap CDN libs for npm packages: `gsap`, `lenis`, `three`.
- The contact form `submit` handler is the seam for a future API route.
- Replace gradient gallery placeholders + portrait with real assets / `next/image`.
