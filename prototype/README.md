# Mercusoar clickable prototype

Plain HTML, CSS and JavaScript, no build step. Live at https://mercusoar-prototype.vercel.app (the QR code in the pitch deck points here, so keep that address).

- `app.css` is a copy of the app's `App.css` + `screens.css` (Jonathanjeheskiel/Mercusoar, `app/src`). Copy them again when the app changes.
- `proto.js` simulates the hub in the page and mirrors the app's screens and words; only the session summary is planned.

Deploy (this folder is its own Vercel project, `mercusoar-prototype`):

```
cd prototype
vercel link --project mercusoar-prototype
vercel deploy --prod
```
