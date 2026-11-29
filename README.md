# xenonsu.cn

The official site for [XenonSU](https://github.com/MineACEx/XenonSU), the KernelSU
manager rebuilt on the ColorOS 17 component library.

React 19 + Vite + TypeScript. No CSS framework: the design tokens in
`src/styles/tokens.css` are the whole system, and every component reads from them.

## What is here

```
src/
  components/    nav, hero, section blocks, the scroll stage, the docs layout
  content/docs/  the documentation, as markdown, in en / zh / ja
  i18n/          every user-facing string, typed
  lib/           release lookup, doc loader, theme, scroll helpers
  styles/        tokens, global rules
scripts/
  postbuild.mjs  writes 404.html for Pages and verifies CNAME
  shoot.mjs      screenshots at desktop and phone viewports
```

## The scroll behaviour

The background is a fixed stage driven by one number — the document's scroll
progress — through a stiff spring. It is not a scroll-jacking script: the page
scrolls natively and the stage reads from it, so scrolling back retraces exactly
the same mapping and nothing needs re-triggering. See `src/components/ScrollStage.tsx`.

## Documents

Markdown in `src/content/docs/<lang>/` is bundled at build time and rendered by
`src/lib/docs.ts`. A missing translation falls back to English rather than
404-ing. Adding a language is: add the strings to `src/i18n/`, add the folder,
add the code to `LANGS`.

## Commands

```bash
npm install
npm run dev        # local development
npm run typecheck
npm run build      # tsc + vite build + postbuild
npm run preview    # serve dist/
npm run screenshot # desktop + mobile captures into .shots/
```

## Deployment

Pushed to `main` → GitHub Actions builds and publishes to Pages.
`public/CNAME` pins the custom domain; `public/.nojekyll` stops Pages from
running Jekyll over the asset directory.

DNS at the registrar:

| Type | Host | Value |
| :--- | :--- | :--- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | mineacex.github.io |

Then enable **Enforce HTTPS** in the repository's Pages settings once the
certificate is issued.

## Licence

GPL-3.0, same as XenonSU.
