# Dream League Hub

Independent knowledge and community platform for Dream League Soccer fans.

**Current stage: homepage and design system only.** The Player Database, Player Comparison, Tactics Lab, Career Guide, Gameplay Academy and Community Hub pages are not built yet. Their links show a "still in development" toast.

## Run it

**Quick view:** double-click `index.html`. It is a self-contained build (scripts, styles and fonts inlined), so it opens straight from disk with no server.

**Developing:** edit files in `src/`, then run `npm run build` to regenerate `index.html`. The Vite entry file is `dev.html`, which `npm run dev` opens automatically.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # rebuilds dist/ and the standalone index.html
npm run preview  # serve the production build locally
```

## Troubleshooting

- **`ERR_DLOPEN_FAILED`:** a native binary could not load. This project already uses Rollup's pure-JavaScript build to avoid that. If you still see it, delete `node_modules` and `package-lock.json`, run `npm install` again, and make sure you are on a current Node.js LTS (18.18 or newer). On Windows, install the latest Microsoft Visual C++ Redistributable.
- **Blank white page:** make sure you are opening the root `index.html` (the built file), not `dev.html`. `dev.html` only works through `npm run dev`.

## Stack

React 18, Vite, Framer Motion (reduced motion respected through `MotionConfig`), plain CSS with design tokens, self-hosted fonts (Archivo and Newsreader via Fontsource).

## Structure

```
src/
  styles/      tokens.css (colour, type, spacing, radius, shadow, motion), base.css, components.css, home.css
  components/
    ui/        Button, Modal, Toast (provider + useToast), motion.jsx (easing, spring, Reveal)
    layout/    Header (with mobile menu), Footer
    home/      Hero, Explore, Compare, Journal, Join
  data/home.js Homepage copy and sample data
```

## Notes

- Comparison numbers and article headlines are sample content.
- The join form is front-end only. Connect `onDone` in `src/components/home/Join.jsx` to your mailing list or API.
- Dream League Hub is an independent fan project, not affiliated with First Touch Games.
