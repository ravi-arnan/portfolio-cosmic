# raviarnan.dev

Personal portfolio of Ravi Arnan Irianto, laid out like his Instagram feed: one
blue banner, then a grid of white posts with a blue cover and one
white glyph each.

**Live:** https://raviarnan.dev and https://raviarnan.my.id

## Stack

[Astro](https://astro.build) static output, plain CSS, no UI framework. Motion is
CSS scroll-driven animation and cross-document view transitions, plus one small
WebGL2 script that makes the blue painting drift. Brand marks come
from [simple-icons](https://simpleicons.org), type is HK Grotesk (OFL).

## Structure

```text
src/
├── data/                # Everything the site says. Edit here first.
│   ├── site.ts          #   name, tagline, bio, socials, CV link
│   ├── projects.ts      #   the grid, in display order
│   ├── upstream.json    #   merged pull requests in other people's repos
│   └── experience, education, achievements, skills, certifications
├── content/blog/        # Blog posts in Markdown
├── components/          # Tile, Glyph (the cover drawings), Logos,
│                        #   Contributions, ContactForm
├── layouts/Base.astro   # head, header, footer
├── pages/               # index, work/[slug], blog, 404
├── scripts/             # flow.ts (living painting), page.ts (nav marker)
├── fonts/               # HK Grotesk and its license
└── styles/              # global.css, motion.css, blog.css
```

To add a project, add an entry to `projects.ts` and draw its glyph in
`Glyph.astro` on a 100 unit square. The page at `/work/<slug>/` is generated.
Then run `node scripts/art.mjs covers` for its share card.

## Writing a post

Create `src/content/blog/my-post/index.md` and put its photos in the same folder.
The folder name becomes the address, `/blog/my-post/`.

```md
---
title: My post
summary: One sentence for the list and for link previews.
date: 2026-12-29
cover: ./photo.jpg        # optional
coverAlt: What it shows   # required with a cover
lang: id                  # optional, en by default
draft: true               # optional, remove to publish
---

Text in Markdown. ![What the photo shows](./another.jpg)
```

Drafts show up in `npm run dev` only, but this repository is public, so anyone can
read them on GitHub once pushed. Phone photos can carry the place they were taken:
strip it before committing with
`nix run nixpkgs#exiftool -- -overwrite_original -gps:all= photo.jpg`. Use JPG, PNG or
WebP, not HEIC. The Blog link in the header appears with the first published post.

## Commands

| Command                   | Action                                              |
| :------------------------ | :-------------------------------------------------- |
| `npm run dev`             | Dev server at `localhost:4321`                      |
| `npm run build`           | Build to `./dist/`                                  |
| `npx astro check`         | Typecheck                                           |
| `node scripts/art.mjs`    | Repaint the blue canvas, `src/assets/canvas.webp`   |
| `node scripts/art.mjs og` | Regenerate the share card and icons (see the script)  |
| `node scripts/art.mjs covers` | Regenerate the share card of every project      |

Requires Node `>=22.12.0`.

## Deployment

- `raviarnan.dev`: Vercel (`vercel.json`, headers also mirrored in `public/_headers`).
- `raviarnan.my.id`: Cloudflare Pages project `raviarnan` (`wrangler.jsonc`,
  headers in `public/_headers`).

Canonical URLs always point at `raviarnan.dev`. The contact form posts to
[Web3Forms](https://web3forms.com) with a honeypot field; its access key is public
by design.
