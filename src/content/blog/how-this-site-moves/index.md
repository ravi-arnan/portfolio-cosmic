---
title: How this site moves without a framework
summary: One painting, one small shader, and CSS that the browser already knows how to run.
date: 2026-12-29
draft: true
---

Every blue surface on this site is a crop of the same painting. The banner, the covers and the contact section all load one 71 kB image, and everything else is type on white.

![The blue painting every cover is cropped from](../../../assets/canvas.webp)

## The painting drifts

A small WebGL2 script redraws the painting with a slow wave and lets the pointer push it around. It is an extra, never a requirement:

- No real GPU, no script. Rendering this on the CPU stalls the page.
- If the first frames are slow, the script removes itself and the still image stays.
- If you ask your system for less motion, it never starts.

> The page has to be complete before anything moves.

## Pages turn into each other

Click a cover and it grows into the project page. That is a cross-document view transition, and the opt-in is three lines of CSS:

```css
@view-transition {
  navigation: auto;
}
```

After that, both pages only need to agree on a `view-transition-name`.
