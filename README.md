# Cato 50th Anniversary Timeline

An interactive timeline of the Cato Institute's first fifty years (1977–2027), as a static web page: plain HTML, CSS and JavaScript, with no framework and no build step.

## What's here

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `styles.css` | Styles, using the Cato Institute Design System's colors and type (Crimson Pro and Inter, loaded from Google Fonts) |
| `app.js` | Draws the timeline, filters, hover cards, the item panel and the phone list |
| `data/timeline-data.js` | The timeline items, generated from the CSV. Don't edit it by hand |
| `tools/build_data.py` | Turns the CSV export into `data/timeline-data.js` |
| `assets/cato-logo-white.svg` | Cato Institute logo (white) |

## How it behaves

- **Desktop and tablet (760px and wider):** one row per Category 2 value. Single dates are diamonds and date ranges are bars; a white center marks items with media. Hovering or tabbing to a marker shows its date and title, and clicking it shows the full item below the timeline. Category buttons turn rows on and off, and "Jump to" zooms to a decade. A rust line marks the 50th anniversary (September 24, 2027).
- **Phones (narrower than 760px):** a vertical list grouped by decade, with the same filters. Tapping an item opens it full-screen, with Previous, Next and Back.
- **Links to items:** selecting an item puts its id in the address (for example `#r146`), so a link opens the page on that item.

## Updating the data

1. Export the Google Sheet as CSV (File › Download › Comma-separated values).
2. From this folder, run:

   ```bash
   python3 tools/build_data.py "path/to/Cato 50th Timeline - Sheet1.csv"
   ```

3. In `index.html`, raise the `?v=` number on the `styles.css`, `app.js` and `timeline-data.js` links (for example `?v=2` to `?v=3`). Browsers and GitHub Pages cache these files, and the new number makes every visitor load the new versions together. Do the same after any change to `styles.css` or `app.js`.
4. Reload the page.

The script lists rows it left out because they have no Start Date in YYYY-MM-DD form.

How the columns are used:

- **Title** and **Text** appear in the item panel. Each line in Text becomes its own paragraph.
- **Start Date** and **End Date** place the item on the timeline. An End Date makes it a date range.
- **Text Date** is the date shown to readers, exactly as written.
- **Category 2** chooses the row. A blank, "NA" or "Top Level" value counts as Uncategorized, which the page currently hides (`EXCLUDED` in `app.js`).
- **Media** shows as a caption under a placeholder box. Image and video display isn't built yet.
- **Category 1**, **Category 3** and **Notes** are ignored.

Row order and colors for the categories are set in `CATEGORIES` at the top of `app.js`. A new Category 2 value still appears, after the listed ones, in a fallback color.

## Previewing locally

Opening `index.html` directly in a browser works. To serve it the way a web server would:

```bash
python3 -m http.server 8427
```

Then open http://localhost:8427.

## Hosting

Upload the folder as it is to any static host or CMS file area. Every path is relative, so it also works from a subfolder such as `/50/`. Only Google Fonts is loaded from outside the folder.
