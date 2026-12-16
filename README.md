# ধার - Bangla Loanword Atlas

[Open the atlas](https://tanzir71.github.io/bangla-loanword-atlas/) · [Phonetic English](https://tanzir71.github.io/bangla-loanword-atlas/latin/) · [A–Z index](https://tanzir71.github.io/bangla-loanword-atlas/bn/a-z/) · [Storybook](https://tanzir71.github.io/bangla-loanword-atlas/storybook/)

Explore the origins and meanings of 286 Bengali words and 85 phrases. Follow routes into Bangla on the map, browse 17 themes or search in either script with Ctrl+K or ⌘K. Try [নিলাম (nilam)](https://tanzir71.github.io/bangla-loanword-atlas/bn/word/w-nilam/) or [দম (dom)](https://tanzir71.github.io/bangla-loanword-atlas/latin/word/w-dom/).

## Data and sources

[The bank](data/bank.json) supplies entries and spellings. [Sources and method](SOURCES.md) explains the 314 sourced origins, four partly sourced origins and 53 unverified ones. The two longer stories and the language summaries are marked as drafts. Other entries show the recorded journey and shared language context. A component without its own entry appears as plain text.

Run `node scripts/build.mjs --check` to validate the bank without writing files. The app reads the bank and [historical material](content/) at build time. Tests pin the totals and the build checks citations, related entries, theme examples and inline script pairs.

## Language family network

[Explore the network](https://tanzir71.github.io/bangla-loanword-atlas/family/) or follow the [path to Shan](https://tanzir71.github.io/bangla-loanword-atlas/family/?select=shan). Compare [Chatgaiya and Rohingya](https://tanzir71.github.io/bangla-loanword-atlas/bn/family/cousins/rohingya/#comparison) across the Naf River. The sister comparisons and cousin profiles draw on [family data](content/family/) and its [source register](content/family/sources.json). A degree counts steps across documented family, borrowing and contact links. Closeness ratings are editorial.

Run `node scripts/check-family.mjs` from the repository root to check the supplied network snapshot. From `site/`, `npm run family` also validates every profile and citation with Zod and collects the pages for the static build. The app calculates the shortest paths and lender counts from the current bank. Adding a cousin to the network creates an automatic profile. A matching JSON file under `content/family/cousins/` adds sourced material.

After building, install Chromium with `npx playwright install chromium --only-shell` and run `npm run test:family`. It serves the export on a temporary loopback port and saves visual checks to `test-results/family/`. Keep `NEXT_PUBLIC_BASE_PATH` the same for the build and checks. The Family stories have a Bangla and phonetic edition selector.

## Running the site

Use Node.js 24. From `site/`, run `npm ci` and `npm run dev`, then open [localhost:3000](http://localhost:3000/). Run `npm run storybook` for the component library on port 6006.

```sh
npm run lint
npm test
npm run build
npm run check-links
npm run build-storybook -- --output-dir out/storybook
python -m http.server 8000 --directory out
```

With that server running, install the test browser with `npx playwright install chromium --only-shell` and run `npm run accessibility -- --storybook` and `npm run visual` in another terminal. Screenshots go to `site/test-results/screenshots/`.

## GitHub Pages

Pushes to main build and publish the static export under `/bangla-loanword-atlas/`. Pull requests produce downloadable previews including Storybook. Extract the seven-day Actions artifact and run `python -m http.server` in it to preview the site locally.

Every page is exported in both scripts. Neutral paths such as `/word/w-nilam/` serve Bangla HTML and honor a saved phonetic preference before paint. Direct `/bn/` and `/latin/` links select their respective editions. Choosing a script or adding `?script=latin` or `?script=bn` remembers it for a year in a cookie scoped to the project.

GitHub Pages supplies no country header to client code and cannot run Next.js middleware. Visitors with no saved preference therefore receive the unknown-country default, Bangla. The atlas makes no geolocation requests and collects no IP addresses.
