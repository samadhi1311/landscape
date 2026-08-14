---
name: Landscape
description: Documentation and marketing surface for an embedded, framework-agnostic analytics library
colors:
  paper: "#faf9f6"
  ink: "#121212"
  ink-soft: "#4a4a46"
  line: "#121212"
  hairline: "rgba(18, 18, 18, 0.16)"
  grid: "rgba(18, 18, 18, 0.06)"
typography:
  display:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 7vw, 5.5rem)"
    fontWeight: 300
    lineHeight: 0.98
    letterSpacing: "-0.08em"
  title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(1.4rem, 2.2vw, 1.9rem)"
    fontWeight: 300
    lineHeight: 1.2
    letterSpacing: "-0.05em"
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "IBM Plex Mono, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0.06em"
  tick:
    fontFamily: "IBM Plex Mono, SFMono-Regular, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    letterSpacing: "0.02em"
spacing:
  xs: "0.5rem"
  sm: "1rem"
  md: "1.5rem"
  lg: "3rem"
  xl: "6.5rem"
components:
  cta-primary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "0"
    padding: "0.75rem 1.1rem"
    height: "2.75rem"
  cta-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  nav-cell:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    padding: "0 1.5rem"
    height: "2.75rem"
  nav-cell-hover:
    textColor: "{colors.paper}"
    backgroundColor: "{colors.ink}"
  emphasis-row:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
---

# Design System: Landscape

## Overview

**Creative North Star: "The Survey Plate"**

Landscape's marketing surface reads like a field survey plate pinned to drafting paper: warm white ground, near-black hairlines, square corners, IBM Plex Mono stamps, and one full-bleed landscape photograph that carries the only natural chroma on the page. The system argues "analytics you own" by looking like a measured sheet, not a SaaS hero, a neon-glow developer tool, or a bare README.

Density is generous in the first viewport (100vh photo hero, centered claim, notes strip at the foot) and tightens below the fold into ruled cells: pipeline boundary, positioning table, revision-stamp footer. Interaction never introduces a second color; every emphasis and hover is an ink↔paper inversion. Scrollbars are intentionally suppressed so the plate stays uninterrupted.

**Key Characteristics:**
- Monochrome drafting palette (paper, ink, soft ink); hills in the hero photo are the only non-neutral chroma
- IBM Plex Sans for display/body; IBM Plex Mono for labels, ticks, stamps, and data cells
- Square corners and `1px` ink hairlines everywhere; zero box-shadow
- Fixed title-block bar at the top; general-notes strip paper-filled at the hero foot
- One authored load sequence (field settle, plate stagger, strip seat, registration marks) plus pipeline draft-on-scroll; respects `prefers-reduced-motion`

## Colors

A near-monochrome drafting palette. No accent hue remains in the system; chroma belongs only to the hero photograph.

### Neutral
- **Drafting Paper** (`#faf9f6`, token `paper`): page ground, title bar, notes strip, CTA resting fill, paper punch behind pipeline labels.
- **Near-Black Ink** (`#121212`, tokens `ink` / `line`): primary text, all solid borders, hover fills, emphasis table row, selection background, focus outline.
- **Soft Ink** (`#4a4a46`, token `ink-soft`): secondary body, nav labels at rest, tick captions, note copy, Phosphor icons in the notes strip.
- **Hairline** (`rgba(18, 18, 18, 0.16)`, token `hairline`): dashed pipeline boundary stroke.
- **Grid** (`rgba(18, 18, 18, 0.06)`, token `grid`): 24px two-axis grid inside the pipeline boundary only.

### Named Rules
**The No-Accent Rule.** There is no resting or interactive blue (or any other hue token). Emphasis and interaction are always a solid ink fill with paper text, or the inverse.

**The Photo Chroma Rule.** The hero landscape photograph may carry natural color; UI chrome must stay paper/ink.

## Typography

**Display/Body Font:** IBM Plex Sans (system-ui, sans-serif fallback), self-hosted via `@fontsource`, weights 300/400/500/600/700.
**Label/Mono Font:** IBM Plex Mono (SFMono-Regular, monospace fallback), weights 400/500.

**Character:** Technical and measured. Display is light-weight and large; mono stamps carry authority without costume.

### Hierarchy
- **Display** (300, `clamp(2.75rem, 7vw, 5.5rem)`, line-height 0.98, tracking `-0.08em`): every `h1`, including the hero claim.
- **Title** (300, `clamp(1.4rem, 2.2vw, 1.9rem)`, tracking `-0.05em`): `h2` section headings below the fold.
- **Body** (400, `1rem`, line-height 1.55): supporting prose; measure capped near `--measure` (68ch) / hero plate ~44ch.
- **Label** (500, `0.75rem`–`0.8125rem`, tracking `0.06em`, uppercase): CTA, nav cells, table headers, wordmark adjacent stamps.
- **Tick** (400, `0.6875rem`, tracking `0.02em`, uppercase): figure captions, dimension labels, boundary stamps.

### Named Rules
**The Tracking Floor Rule.** `h1` / display tracking is `-0.08em`. Title (`h2`) stays at `-0.05em`. Never tighter than `-0.08em`.

**The Mono Discipline Rule.** IBM Plex Mono is for labels, ticks, data cells, and stamps — never for headings or long prose.

## Layout

Full-bleed vertical sheet. Horizontal inset uses `clamp(1.5rem, 6vw, 5rem)`. Section vertical padding is generous (`clamp(3rem, 8vw, 6.5rem)`). First viewport is `min-height: 100vh`: fixed title bar overlays the top; hero plate is vertically centered in the remaining field; notes strip is absolutely pinned to the hero foot, full width, overlaying the photograph.

Below the fold: pipeline diagram, then positioning table, then revision-stamp footer. Breakpoints in use: `640px` (notes stack, title meta, table cell wrap), `720px` (footer meta), `800px` (pipeline stacks vertically).

## Elevation & Depth

Flat by default. Depth comes from hairline borders, tonal contrast (ink on paper / paper on ink), and the photographic plane — never from `box-shadow`.

### Named Rules
**The Flat-By-Default Rule.** No shadows. Separation is a `1px solid` ink border or a dashed hairline for conceptual boundaries.

## Shapes

Every corner is square (`border-radius: 0`). Borders are `1px solid var(--ink)` via `--border`, except the pipeline application boundary (dashed hairline). Recurring geometry: circle+crosshair registration marks (hero corners), dimension end-ticks, chevron arrows, Phosphor regular-weight icons in the notes strip.

## Components

### Buttons
- **Shape:** square; `1px` ink border; min-height `2.75rem`.
- **Primary (CTA):** paper fill, ink text, mono uppercase label, padding `0.75rem 1.1rem`; chevron shifts `2px` on hover.
- **Hover:** ink fill, paper text (full invert).
- **Focus:** `2px solid ink` outline, `3px` offset (global).

### Navigation (Title Bar / Footer)
- **Style:** fixed top title-block bar; flush mono cells separated by vertical hairlines; wordmark `LANDSCAPE` at `0.9375rem` / tracking `0.14em`.
- **Hover:** ink fill, paper text.
- **Mobile:** revision meta hides below `640px`; footer meta hides below `720px`.

### Table (Positioning / Spec Sheet)
- **Corner Style:** square; `border-collapse: collapse`; every cell bordered.
- **Header:** mono uppercase tick-scale, soft ink.
- **Emphasis row:** Landscape's own row uses solid ink background and paper text.

### Notes Strip (signature)
Three equal columns (stack at `640px`) of Phosphor icon + soft-ink sentence. Paper fill, top and bottom hairlines, vertical cell dividers. Icons: `ph-package`, `ph-shield-check`, `ph-database` (regular weight). Icon top-aligned to the first text line.

### Registration Mark (signature)
`22×22` circle-with-crosshair SVG at the four hero corners; muted ink/paper mix; top marks clear the fixed title bar (`top: 4.5rem`); fades in on load.

### Pipeline Boundary (signature)
Dashed hairline enclosure labeled `YOUR APPLICATION`, optional 24px grid texture (scoped to this element only), dimension line with mono span caption, dashed leader to `YOUR OWN ENDPOINT`.

## Do's and Don'ts

### Do:
- **Do** keep interactive emphasis as ink↔paper inversion only.
- **Do** border sections and cells with `var(--border)` instead of shadows or radius.
- **Do** put IBM Plex Mono only on labels, ticks, data, and stamps.
- **Do** keep the hero photograph bottom-anchored, flush to the notes strip (no floating gap).
- **Do** respect `prefers-reduced-motion` on load animations.
- **Do** keep scrollbars hidden (`scrollbar-width: none` / webkit display none) while preserving scroll.

### Don't:
- **Don't** reintroduce a saturated accent (blueprint blue or otherwise) for hover, focus, or emphasis.
- **Don't** add `border-radius` or `box-shadow`.
- **Don't** extend the pipeline grid/dashed boundary treatment to other surfaces.
- **Don't** place registration marks outside the hero.
- **Don't** use kickers/eyebrows above headings.
- **Don't** replace notes/dimension conventions with stat cards or icon-feature grids.
