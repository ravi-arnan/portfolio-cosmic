# CLAUDE.md

Astro 6 static portfolio styled after the owner's Instagram feed. See `README.md` for structure and commands. This file only captures the invariants worth not re-deriving.

## Invariants

- **Content is data, not markup.** `src/data/*` is the source of truth. To change what the site says, edit the data files, not the components.
- **One painting.** Every blue surface is a crop of `src/assets/canvas.webp` (`.canvas` and `.art` in `global.css`). Do not add other gradients. The painting is light on the right, so keep small white text on the left or middle.
- **Three columns everywhere**, phones included. About, the pull request list and the project pages line up with the grid's columns through `--gutter`.
- **Tile to project page is a cross-document view transition.** `Tile.astro` and `work/[slug].astro` must use the same `view-transition-name` (the slug), so slugs have to be valid CSS identifiers.
- **Motion is optional.** All of it lives in `styles/motion.css` (CSS, inside `prefers-reduced-motion: no-preference`) and `scripts/flow.ts` (the drifting painting, WebGL2). The page must stay complete without either. `flow.ts` refuses CPU rendering and removes itself when frames are slow; that guard is what keeps Lighthouse and weak devices fast.
- **White text sits on moving colour.** After changing the painting, the wave strength in `flow.ts` or the hero layout, re-measure contrast on the live canvas at phone, tablet and desktop widths.
- **Posts are Markdown in `src/content/blog/`**, validated by `src/content.config.ts` and read only through `src/data/posts.ts`, which hides drafts from builds. Never set `draft: false` for the owner.
- **Glyphs are flat, heavy and white**, drawn on a 100 unit square in `Glyph.astro`. Each has its own hover move in `motion.css`.
- **Two hosts, one build.** Netlify serves raviarnan.dev and deploys on push to `master`. Cloudflare Pages serves raviarnan.my.id. Security headers live in both `netlify.toml` and `public/_headers`; change them together.

## Checks

- Typecheck: `npx astro check`. Build: `npm run build`.
