# Mood Board

A Pinterest-style mood board builder — upload images or paste URLs, add captions, and they land on a corkboard-style masonry grid.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

## Project structure

```
mood-board/
├── index.html          entry HTML
├── src/
│   ├── main.jsx         React root
│   ├── App.jsx           the mood board app (state, components, styles)
│   └── index.css        base reset
├── package.json
└── vite.config.js
```

## Notes

- Images are held in memory (uploads are read as base64 via FileReader). Refreshing the page resets the board — there's no backend yet.
- To persist boards, the natural next step is wiring `addItem`/`removeItem` in `App.jsx` to a Supabase table instead of local state.
