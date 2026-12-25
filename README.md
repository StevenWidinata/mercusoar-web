# Mercusoar website

Live at **https://mercusoar-web.vercel.app**

The download page for [Mercusoar](https://github.com/Jonathanjeheskiel/Mercusoar), a Windows app for anonymous help requests in university computer labs. Built for STACK 2026 by GDGoC ITB, where it took 2nd place.

The page is one 3D night sea. You start above the water at the lighthouse, and scrolling dives the camera under the surface and through a school of fish. Click or tap the water, or press the Send a Flare button (it works from the keyboard too), to send a Flare. The nearest fish lights up amber, the others swim to it, and the lighthouse beam turns to find it, the same loop as the app.

## Run it

Needs Node.js 20.19 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run lint
```

## How it's built

- Vite, React 19 and TypeScript
- three.js through `@react-three/fiber`. Everything in the scene is made in code, with no model files: the lighthouse, the faceted sea, about 150 instanced fish with flocking and a tail wiggle in the vertex shader, the Flares and the marine snow
- `lenis` for smooth scrolling. Each `[data-scene]` section has a camera shot in `src/scene/SeaScene.tsx`, and the camera moves between shots as you scroll
- English and Bahasa Indonesia, in `src/strings.ts`. The toggle is saved in localStorage
- With `prefers-reduced-motion`, there's no smooth scrolling and the camera cuts between shots instead of flying. Without WebGL, a flat night-sea background shows instead

The Download button links to `releases/latest/download/Mercusoar-Setup-x64.exe` on the app's repo. The app repo's release workflow uploads a file with that name, so the link always gets the newest version.

## Deploying

`vercel.json` sets the security headers (a strict Content-Security-Policy that allows only this site and `api.github.com`) and long caching for the hashed files in `/assets`. The Download section reads the latest release from the GitHub API and caches it for 10 minutes per visitor.

## Project structure

```
src/
├── App.tsx            Page sections and smooth scrolling
├── strings.ts         All copy, EN and ID
├── i18n.tsx           Language context
├── state.ts           Scroll position by section, Flares, pointer
├── components/        Nav, logo, Flare hint
└── scene/             The 3D sea: camera rig, lighthouse and beam, water, fish, Flares, sky
```
