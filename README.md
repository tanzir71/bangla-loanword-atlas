# ধার - Bangla Loanword Atlas

Explore the origins, meanings and journeys of 286 Bengali words and 85 phrases in Bangla script and phonetic English.

The [loanword bank](data/bank.json) supplies the entries. Read [Sources and method](SOURCES.md) for coverage and limitations. Run `node scripts/build.mjs --check` to verify the bank without regenerating files.

## Running the site

Use Node.js 24 and run the following from `site/`.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). Run `npm run storybook` for the component library on port 6006. Use `npm run lint`, `npm test`, `npm run build` and `npm run build-storybook` to reproduce the checks.

Pull requests build downloadable, seven-day previews including Storybook. Extract the Actions artifact and run `python -m http.server` inside it to preview at [localhost:8000](http://localhost:8000/).
