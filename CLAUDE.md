# carat.money: notes for Claude

- Blog articles live in `src/articles.json` (shared by `src/App.jsx` and the build in `vite.config.js`).
- Each article has `datePublished` (original publish date, never change it) and `dateModified`.
  **Whenever an article's content is edited, set its `dateModified` to that day (YYYY-MM-DD).**
  The site shows only "Updated <dateModified>"; both dates go into the Article JSON-LD.
- Push to `main` only when the owner says "go". Commits are authored as Carat Money; keep that author.
