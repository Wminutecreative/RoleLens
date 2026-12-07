# RoleLens

The RoleLens homepage, built with [Astro](https://astro.build).

Routes:

- `/` → the **coming soon** page (the only route published right now)

Temporarily hidden (files kept, routes not built):

- **version A** and **version D** homepages — moved to `src/pages/_hidden/`
  (`_`-prefixed folders are ignored by Astro). Move them back into `src/pages/`
  to republish `/a` and `/b`.
- **Privacy Notice** — `src/content/privacy-{head,body}.html` are kept; recreate
  `src/pages/privacy.astro` to republish `/privacy`.
- **Contact form** — the in-page form is hidden; "Contact us" opens an email to
  `inquiries@rolelens.in`. Set `FORM_DISABLED = false` in
  `src/content/interim-body.html` to bring the form back.

## Getting started

```bash
npm install      # install dependencies
npm run dev      # dev server (http://localhost:4321)
npm run build    # static build -> ./dist
npm run preview  # preview the production build
npm run check    # type-check .astro files
```

## How it's wired

The original site was one 3.2 MB HTML file containing several homepage variants
(A/B/C/D) toggled by a hash (`#d` = version D) plus a comparison switcher. This
project keeps version D exactly, split into real, editable files:

```
src/
  layouts/BaseLayout.astro     <html>/<head>/<body> shell; sets data-v + body class
  pages/index.astro            the coming soon page (/), from the interim-* parts
  pages/b.astro                composes version D (markup + css + js) at /b
  pages/a.astro                composes version A at /a
  content/homepage-d.html      the exact version-D markup (10 sections, SVG symbols)
  content/homepage-a.html      the exact version-A markup
  content/interim-head.html    coming soon page <head> (fonts, styles, meta)
  content/interim-body.html    coming soon page <body> (markup + inline scripts)
  scripts/site.js              the original page interactions (animations, FAQ, modal)
public/
  site.css                     the full production stylesheet (fonts inlined)
  favicon.svg
reference/
  original-homepage.html       the original multi-variant file, kept for reference
```

`index.astro` imports `homepage-d.html` and `site.js` as raw text and injects
them, so the output is byte-for-byte the original markup. `site.css` is served
as a static asset (not run through PostCSS) because the original stylesheet
contains a few browser-tolerated rules that stricter build parsers reject.

## Notes

- Only versions **A** and **D** are present in the original file; the live site
  uses D, so that's what this project builds.
- `reference/original-homepage.html` can be deleted once you're happy the Astro
  build matches.

### Version A bug fix

The original stylesheet had two malformed rules in the version-A (`.va`) scope —
an unclosed `:is(` before the `{`:

```css
#mm22a :is(.mm-ats li>svg{ ... }     /* missing ) */
#mm22a .mm-tag :is(b{ ... }          /* missing ) */
```

Because the `:is(` never closed, the CSS parser swallowed every rule after it
into one broken rule and discarded the lot — so version A lost a large run of
its styles and rendered broken. Both rules are now closed (`:is(...)`), in
`public/site.css` and in the archived `reference/original-homepage.html`.
