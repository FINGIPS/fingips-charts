# FINGIPS charts

Interactive charts for the Data Explorer on the FINGIPS website, served with GitHub Pages at
<https://fingips.github.io/fingips-charts/>. The WordPress pages show them in iframes, for example
`https://fingips.github.io/fingips-charts/explorer.html`.

This repository is the **published copy** of the `site/` folder in the project's `website/` folder.
Make changes there first, then copy them here (see [Publishing](#publishing-a-change)).

## How the charts work

```
survey data (clean_data.rds)
   │  R/01_process.R          (in website/, not in this repository)
   ▼
json/*.json                   country-level aggregates, no microdata
   │  loaded in the browser
   ▼
*.html + assets/*.js          charts drawn with D3 (lib/d3.min.js, v7.9.0)
   │  GitHub Pages
   ▼
WordPress page                iframe pointing to explorer.html
```

There is no build step: the files in this repository are exactly what the browser loads.

### Files

| File | What it is | Data |
|---|---|---|
| `explorer.html` | Tabbed wrapper used on the Data Explorer page; loads the charts below in frames | – |
| `countries.html` | World map with a profile for each country | `overview`, `ownership`, `finlit`, `ai`, `eaf_*` |
| `map.html` | Map alone (home page) | `overview` |
| `ownership.html` | Asset holdings by country | `ownership` |
| `finlit.html` | Financial literacy by country | `finlit` |
| `eaf_top.html` | Most and least important equity allocation factors | `eaf_summary`, `eaf_labels` |
| `eaf_corr.html` | Similarity of factor rankings across countries | `eaf_corr` |
| `ai.html` | AI use in investment decisions | `ai` |
| `assets/fingips.css` | Shared styles: fonts, colours (`--series-1` is the FINGIPS blue `#4a6fa5`), tooltips, buttons | |
| `assets/fingips.js` | Shared helpers: data loading, blue colour ramp, number formats, tooltip, buttons | |
| `assets/ranked.js` | Reusable chart type: one bar per country, sorted, with an "All countries" reference line | |
| `assets/map.js` | World map | `world.json` |
| `json/` | Chart data. All files except `world.json` and `eaf_labels.json` are written by `R/01_process.R` | |
| `downloads/` | PDFs linked from the Downloads page | |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. Do not delete | |

## Common tasks

### Update the numbers

1. In the `website/` folder, run

   ```
   Rscript R/01_process.R
   ```

   The script reads the documentation's final sample and writes `site/json/*.json`. It stops with an
   error if the sample sizes or the AI paper's headline numbers do not match; fix the input, not the check.
2. Preview (below), then [publish](#publishing-a-change) the changed `json/` files.

Every number on the website must reproduce a table or figure in the documentation article, the
household finance paper, or the AI paper. Statistics are unweighted, use the main sample
(population and investor samples), and group respondents by the country of their survey link.

### Change titles, notes or labels

Each chart's title, subtitle and footnote are plain HTML at the top of its `.html` file. For the bar
charts (`finlit.html`, `ownership.html`), the buttons and axis settings are the `measures` list at the
bottom of the file:

```js
{ group: 'Overall', key: 'big3', label: 'All three basic questions correct', unit: '%', max: 100,
  note: 'Shown under the buttons.' }
```

`key` must match a column in the JSON file; `max` is the end of the axis.

### Change colours or fonts everywhere

Edit the variables at the top of `assets/fingips.css`. The sequential blue scale used on the map is
`blues` in `assets/fingips.js`.

### Add, remove or reorder tabs

Edit the `SECTIONS` list near the top of the script in `explorer.html`. Each section has a tab
label, an optional intro sentence, and one or more chart pages. With several charts, the section shows
buttons to switch between them.

### Add a new bar chart

1. Add a block to `R/01_process.R` that writes one row per country plus an `All countries` row to a
   new JSON file.
2. Copy `finlit.html`, change the title, the `dataFile` and the `measures`.
3. Add it to `SECTIONS` in `explorer.html`.

## Preview locally

The charts load JSON files, so they need a local web server (opening the file directly does not work):

```
cd site
py -3 -m http.server
```

Then open <http://localhost:8000/explorer.html> (or any other chart). Stop the server with Ctrl+C.

## Publishing a change

GitHub Pages publishes whatever is on the `main` branch, usually within a minute or two.

1. Get a local copy of this repository once:

   ```
   git clone https://github.com/FINGIPS/fingips-charts.git
   ```

   Later, update it before you start: `git pull`.
2. Copy the changed files from `website/site/` into the same place in the repository folder.
   Keep the two folders identical; `.nojekyll` exists only in the repository.
3. Check what changed, then commit and push:

   ```
   git status
   git add -A
   git commit -m "Short description of the change"
   git push
   ```

4. Check the live page, for example <https://fingips.github.io/fingips-charts/explorer.html>. If you
   still see the old version, reload without the cache (Ctrl+F5).

The WordPress pages need no change when only the charts change. They need one only when a chart
becomes much taller or shorter: the iframe height is set in `pages/build_wordpress.py` (`HEIGHTS`);
rebuild the page text and paste it into WordPress (see `pages/HOW_TO_EDIT_WORDPRESS.md`). Inside the
Data Explorer, the frames resize themselves.

## If something breaks

- **"The chart could not be loaded":** a JSON file is missing or has a different name, or the
  page was opened without a web server. Check the browser console (F12).
- **A bar chart shows nothing for one button:** the measure's `key` is not a column in the JSON file.
- **Changes not visible online:** wait two minutes and reload with Ctrl+F5; check that the push went to
  `main`.
- **Undo a change:** `git revert <commit>` and push. GitHub Pages then serves the previous version.
