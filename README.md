# Dream League Hub

Independent knowledge and community platform for Dream League Soccer fans.

**Current stage: homepage, design system, navigation and account interface.** The Player Database, Player Comparison, Tactics Lab, Career Guide, Gameplay Academy and Community Hub pages (and the account pages) are not built yet. Their links show a "Coming soon" notice.

## Run it

**Quick view:** double-click `index.html`. It is a self-contained build (scripts, styles and fonts inlined), so it opens straight from disk with no server.

**Developing:** edit files in `src/`, then run `npm run build` to regenerate `index.html`. The Vite entry file is `dev.html`, which `npm run dev` opens automatically.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # rebuilds dist/ and the standalone index.html
npm run preview  # serve the production build locally
```

## Look and feel

The theme is a modern olive palette defined once in `src/styles/tokens.css` (`--olive-900` #2B3A0A, `--olive-700` #4D6B17, `--olive-500` #7A9F2A, `--olive-300` #B4D658, `--olive-100` #D9EC9A, plus derived tints). Wrap any section in `.on-dark` and text, lines and buttons flip for dark surfaces.

## Opening intro

On load, a 3D DLH football (a WebGL2 shader, no libraries; flat SVG fallback) floats on an olive pitch and turns to face your cursor. Click, tap, or press Enter: the ball drops and bounces three times, spinning in 3D without ever changing size, with liquid splashes, then the liquid spreads from where it landed and reveals the homepage. Built with `framer-motion` and an SVG goo filter, so no extra packages.

- Settings are in `src/config/intro.js`: `enabled`, `oncePerSession` (play once per tab session instead of every load), `liquid` (turn off the melting-edge filter for slow phones).
- URL overrides: `?nointro` skips it, `?intro` forces it.
- Skip intro button and Escape end it. Reduced-motion users get a simple fade. The page underneath is inert and scroll-locked while it plays.
- Files: `src/components/intro/` (`Intro.jsx` timeline and liquid, `FootballBall.jsx` artwork, `IntroGate.jsx`) and `src/styles/intro.css`. Timing constants are at the top of `Intro.jsx`.

## Navigation and routes

All destinations live in `src/config/routes.js` (`ROUTES`, `ACCOUNT_ROUTES`). Each has a `path` and a `status`: `live` or `soon`. Links to `soon` routes show a Coming soon toast instead of navigating. To launch a page, build it and flip its status to `live`. The full horizontal nav shows from 1280px; below that it becomes a hamburger menu (`NAV_BREAKPOINT`, keep it in sync with `styles/nav.css`).

## Authentication

There was no backend or auth when this stage started, so the interface is complete but **no accounts exist yet and none are ever simulated**. Until a service is connected, the login and sign-up dialogs say so, and submitting returns an honest error.

- `src/services/auth/` is the only code that talks to an account service. The UI uses it through `AuthContext`.
- To connect one, copy `.env.example` to `.env`, set `VITE_AUTH_API_URL`, and rebuild. The HTTP adapter (`httpProvider.js`) documents the REST contract at the top of the file: cookie sessions (`HttpOnly`, `Secure`, `SameSite`), no tokens or passwords stored in the browser, CSRF protection on the server.
- Using Firebase, Supabase or similar instead? Write a provider with the same five methods (`getSession`, `login`, `register`, `logout`, `requestPasswordReset`) and return it from `services/auth/index.js`.
- Cookie sessions need the site served over http(s), not opened from disk. `file://` is fine for viewing the interface only.
- Signed-in UI preview: on `npm run dev`, open `/dev.html?previewUser` to see the avatar menu. It is labelled as a preview, is not a session, and is removed from production builds.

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
    ui/        Button, Modal, Toast (stacked, provider + useToast), Field, Avatar, Spinner, motion.jsx
    auth/      AuthModal, LoginForm, SignupForm, ForgotForm, AvatarPicker, useAuthForm
    layout/    Header (desktop nav + mobile menu), UserMenu (avatar dropdown), Footer
  config/      routes.js, env.js
  services/auth/  provider interface, HTTP adapter, validation
  context/     AuthContext
  hooks/       useDismiss (click-outside + Escape), useComingSoon
    home/      Hero, Explore, Compare, Journal, Join
  data/home.js Homepage copy and sample data
```

## Notes

- Comparison numbers and article headlines are sample content.
- The "Join the community" waitlist form is front-end only: it stores nothing yet.
- The join form is front-end only. Connect `onDone` in `src/components/home/Join.jsx` to your mailing list or API.
- Dream League Hub is an independent fan project, not affiliated with First Touch Games.
