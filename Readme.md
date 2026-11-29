# Components Programming

Fernando Pelliccioni's bilingual programming blog, built with Astro 7 and hosted
on GitHub Pages at https://componentsprogramming.com.

## Develop and validate

Node.js 24 is required (`.nvmrc`). Ruby, Bundler and Jekyll are no longer needed.

```sh
npm ci
npm run dev
npm run check
npm run build
npm test
npm run preview
```

`dev` and `preview` print their local URLs. Production files are generated in
`dist/`. Only the contents of `public/` and Astro's generated pages are deployed;
source Markdown, drafts, tests and historical scratch files are not copied.

## Design and source

The editorial theme uses a warm paper background, terracotta accents, Manrope
for navigation and Newsreader for long-form reading. Fonts are self-hosted.
The technical design is the default, with a dark palette and an optional light
palette saved locally. The editorial variant remains available for comparison. The blog
uses plain browser JavaScript for mobile navigation, archive search and theme
selection. There is no React runtime or third-party theme dependency.

- `src/layouts/Base.astro`: document, navigation, metadata and footer.
- `src/components/Home.astro`: front page and searchable archive.
- `src/components/Article.astro`: reading layout, contents and related articles.
- `src/styles/global.css`: responsive editorial design and code styles.
- `src/lib/site.ts`: localized copy, dates, URLs and content helpers.
- `src/content.config.ts`: validated Astro content collection schema.

## Write and translate

Articles and institutional pages live in `src/content/blog/en/` and
`src/content/blog/es/`. Frontmatter currently uses JSON (valid YAML), followed
by Markdown. Normal YAML frontmatter is also supported by Astro.

```yaml
---
title: An article title
url: /an-article-title/
lang: en
date: 2026-11-12T12:00:00+01:00
type: post
published: true
translationKey: an-article-title
description: A short summary.
topic: C++ / Algorithms
# Optional: cover: { src: /images/example.jpg, alt: A descriptive caption, caption: Photo credit }
comments: true
tags: [algorithms, cpp]
---
Article content, with standard Markdown code fences.
```

Use `type: page` for institutional pages and `type: home` for the two existing
front-page records. `url` explicitly preserves each published permalink,
independent of filename and date. Dates are displayed in the article's language
with the historical Buenos Aires publication timezone. Future-dated content is
not published. For drafts, set `published: false`.

Give actual translations the same `translationKey`. This generates reciprocal
`hreflang` links and the language switch. On an untranslated article, the
language switch goes to the other language's front page.

Local images and downloads belong in `public/images/`, referenced as
`/images/filename`. Use fenced code blocks instead of Liquid highlight tags.
Existing named anchors and technical examples were retained during migration.
MathJax 3.2.2 renders the existing TeX notation over HTTPS; inline code formulas
are supported, and fenced code blocks are excluded. Disqus loads only when a
reader presses the comments button, using the original canonical article URL.
Analytics is not enabled.

## Analyzer and archived experiments

The seven analyzer routes use standalone static HTML in
`public/algorithms*/` and `public/algoritmos/`. Their scripts and styles remain
in `public/assets/`. The English and Spanish lab entry pages use a responsive UI controller
(`public/assets/js/algorithms/lab.js`) and scoped styles (`lab.css`). The four
remaining reference pages retain their existing UI. Root-domain
asset references were made relative so the analyzer also works in local
previews. No algorithm implementation was rewritten.

`public/experiments/`, `public/chartex/`, historical images, downloadable files
and existing asset URLs are preserved. Historical unpublished source directories
outside `src/` and `public/` are kept in Git but do not become website content.

## Compatibility checks

`tests/fixtures/legacy-routes.json` records the 54 published routes and nine
drafts from the Jekyll version at commit `4553bc5`. `legacy-content.json` records
article code-block hashes, image references and fragment anchors. Tests verify:

- Published URLs, canonical metadata, languages, translation links and drafts.
- Every original article code block, image and fragment anchor.
- The four unchanged analyzer reference pages and untouched interpreter,
  vendor and chart assets.
- Complete bilingual sitemap and all six full-content Atom/RSS feeds.
- Local navigation and article media targets.

A missing book-cover image at `/images/fm2gp_portada.jpg` was restored from the
authors' book site, https://www.fm2gp.com/images/FM2GPCoverSmall.png. Its existing
URL is retained. Old links to `/about/` and Meetup URLs without a scheme were
corrected during migration.

## GitHub Pages deployment

`.github/workflows/astro.yml` runs install, Astro/TypeScript diagnostics, static
build and migration tests for pull requests. Only pushes to `master` or manual
workflow runs upload and deploy `dist/` to the `github-pages` environment.
The custom domain remains in `public/CNAME`; `astro.config.mjs` sets canonical
URLs to https://componentsprogramming.com. Existing Atom and RSS endpoints and
`/404.html` remain available.

**One-time cutover:** before merging this migration, change the repository's
Settings → Pages → Build and deployment → Source to **GitHub Actions** (or use
`gh api --method PUT repos/fpelliccioni/fpelliccioni.github.io/pages -f build_type=workflow`).
This keeps the currently published site live and prevents the former Jekyll
branch build from competing with Astro's deployment. Then merge the migration
PR and verify the `Astro checks and GitHub Pages` deployment succeeds.

The migration PR does not itself change the production Pages setting or publish
the new design. For rollback, revert the migration commit and restore the
previous Pages source (`master`, `/`).

## Attribution

Manrope and Newsreader are distributed with their bundled font licenses.
The analyzer and older repository content retain their existing licenses and
attribution. See `LICENSE` and the headers of the relevant source files.

## Comparing the editorial and technical designs

The technical design is the default (`src/lib/design.ts`). Add `?design=technical` to any blog
URL in a local preview to try the technical variant, or `?design=editorial` to
compare. The preview bar switches between them without changing the page or
content. The chosen design carries across blog navigation in that browser tab;
close the preview bar to return to the default technical site.

The technical design has its own light/dark preference, independent of the
editorial palette. Both preferences are local to the reader's browser. Preview
selection does not change the server, public default, canonical URLs, feeds,
content or the standalone analyzer. The selector is hidden on normal visits.

Technical design styles live in `src/styles/technical.css`; preview behavior is
in `src/scripts/design-preview.ts`. JetBrains Mono is self-hosted and its license
is distributed in `public/licenses/JetBrainsMono.txt`.

## Algorithm lab: UI/UX phase

The `/algorithms/` and `/algoritmos/` entry points now separate source code,
visualization, variables, operation counters, output and operation logs. The UI
provides localized labels, example selection, line numbers, keyboard hints,
copy/clear actions, loading and error feedback, and narrow-screen layouts.

The existing Start / Step / Restart / Edit workflow and interpreter are retained;
this phase does not add autoplay or change operation counting. URL `code` takes
priority over `function`, then `snippet`, with `find` as the default example.
Typing during library loading preserves the user's edits. Custom `user` and
`repo` library parameters are retained. Library files are fetched concurrently
and validated before execution is enabled. Source markup and printed HTML-like
strings are displayed as text, and parse-error locations exclude the hidden
library prelude.

`tests/lab-ui.test.mjs` verifies the engine's DOM contract, source rendering and
error locations. Historical hashes remain in the migration fixtures; the two
redesigned entry pages and display-only changes in `main.js` and alignment fixes in `test.js` are intentionally
excluded from unchanged-file checks.

## Algorithm catalog

The lab picker opens a searchable, categorized dialog in English or Spanish.
The standalone `/algorithms-catalog/` page shares the same catalog UI and uses
the same default `tao-js` library. Categories come from literal
`__catalog` metadata parsed with Acorn without executing it. Usage examples
populate the cards; custom libraries without categories use an Other group.
Choosing an example preserves custom library parameters and asks before
replacing edited code. The interpreter and operation counters are unchanged.

Lab production builds fingerprint local scripts, styles and favicons in the two
lab entry pages and standalone catalog via `scripts/version-lab-assets.mjs`.
Content-based filenames prevent cached dropdown controllers or styles from
being combined with newer HTML. Original asset URLs remain available for the
legacy reference pages. Run `npm run build` to produce the deployable output.

The lab and catalog share external library configuration in `library.js`. The
default source is `fpelliccioni/tao-js` (`master/build/`); `?user=OWNER&repo=REPO`
selects another compatible repository, including `?repo=algorithm_course`.
Catalog entries require both an implementation and a usage example, avoiding
phantom snippets from orphan usage functions. No algorithms are bundled into
the website: their definitions and examples continue to load from GitHub.

### C++ visualization pilot

[Architecture in English and Spanish](docs/CPP_LAB_ARCHITECTURE.md)

Open `/algorithms/?snippet=find_if` or `/algoritmos/?snippet=find_if` and use
the TypeScript and C++ buttons. The same buttons work in the EoP reader on
pages 94 and 95. The C++ searches, `for_each`, and the four range quantifiers
(`all`, `none`, `not_all`, and `some`) follow the
[Elements of Programming companion code](https://elementsofprogramming.com/code/eop.h)
with standard concepts and a separate `void run()` example. C++ execution
requires WebAssembly JSPI. The lab keeps the C++ preference when you open an
example whose C++ version is pending. The old `?pilot=cpp` URL opens C++
`find_if`.

The lab standard library supplies `rng`, which returns the iterator pair for
a structured binding, and `even`, which the lab counts as a predicate. The
resulting iterator or scalar values stay visible after `run()` finishes.

Run `npm run build:cpp-pilot` with a Clang that targets WebAssembly and `wasm-ld`.
The build uses C++26 when supported and C++23 otherwise. It transforms the code
and adds probes using the same Clang AST instrumentation as the browser worker.
The probes carry spans from the original source. Use `CXX` and `WASM_LD` to select the tools. The regular site build
bundles the resulting WebAssembly module without requiring a C++ toolchain.

#### Browser compilation experiment

Select C++ to edit the search or its `run()` example, in the standalone lab
or the EoP reader. **Start** compiles edited source in a Web Worker using
YoWASP Clang. The toolchain loads on demand (about 100 MB of assets). The
original examples use their prebuilt WebAssembly. Add `compile=browser` to
the lab URL to compile the original source in the browser as well. Clang
uses C++26 language mode. The debug view follows the search and its example
using probes derived from the Clang AST.

The experiment accepts pure `pre(expression)` and `post(result: expression)`
clauses on the search function declaration. The lab translates them to C++
checks before compiling. Expressions receive const bindings for the search
parameters and any named result. The lab skips stepping and operation
accounting during a check and highlights the clause on failure. Native C++26
Contracts require a different compiler build.

The toolchain is distributed with its [YoWASP](public/assets/licenses/cpp-browser/yowasp-clang.txt),
[LLVM](public/assets/licenses/cpp-browser/llvm.txt), and
[wasi-libc](public/assets/licenses/cpp-browser/wasi-libc.txt) license notices.

#### Elements of Programming companion code notice

Copyright (c) 2009 Alexander Stepanov and Paul McJones

Permission to use, copy, modify, distribute and sell this software
and its documentation for any purpose is hereby granted without
fee, provided that the above copyright notice appear in all copies
and that both that copyright notice and this permission notice
appear in supporting documentation. The authors make no
representations about the suitability of this software for any
purpose. It is provided "as is" without express or implied
warranty.
