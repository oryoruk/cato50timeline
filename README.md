# Cato 50th Anniversary Timeline

An interactive timeline of the Cato Institute's first fifty years (1977–2027), as a static web page: plain HTML, CSS and JavaScript, with no framework and no build step.

## What's here

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `styles.css` | Styles, following the Cato 50 style guide (Inter and Montserrat, loaded from Google Fonts) |
| `app.js` | Draws the timeline, hover cards, the item panel and the phone list |
| `data/timeline-data.js` | The timeline items, generated from the CSV. Don't edit it by hand |
| `tools/build_data.py` | Turns the CSV export into `data/timeline-data.js` |
| `tools/build_media.py` | Makes the web images in `media/` from the files named in the CSV (macOS) |
| `tools/build_explorer.py` | Makes `review/explore.html`, a searchable table of the CSV for local review (not published) |
| `media/` | The images (JPG, at most 1200px) and PDFs. Generated; don't edit by hand |
| `assets/cato-logo-white.svg` | Cato Institute logo (white; shown black on the page) |

## How it behaves

- **Look:** follows the web design team's Cato 50 style guide: Inter set thin in two inks (ink and silver foil), years and numerals in Montserrat ExtraLight silver foil, gold only for buttons and links, Cato Blue for the open decade and the selected item. The colors are at the top of `styles.css`.
- **Decades:** five sections match the home page: 1977 to 1986, 1987 to 1996, 1997 to 2006, 2007 to 2016 and 2017 to today. Their titles and text are in `SECTIONS` at the top of `app.js`: the strip shows each title with the first sentence of its text, and the full two paragraphs appear under the chart while that decade is open. Wrap a title in *asterisks* to set it in italics. The strip sits directly on the timeline, with each section lined up over its own years. Clicking one, or clicking its stretch of the year axis, zooms the timeline to it, with the items sliding apart to fill the space; clicking it again, its "× All years" control, or Esc (once the side panel is closed) zooms back out; hovering the open decade shows a "Click to show all years" hint. Hovering a decade or the axis previews the stretch it covers.
- **Milestones and In Memoriam:** the page shows the rows whose Entry type is "Milestone", "Milestone with dropdown" or "In Memoriam" (`SHOWN` at the top of `app.js`). There are no category buttons and no row labels.
- **In Memoriam:** these rows sit in the milestones' row, marked with a thin silver upright instead of a dot. Their hover card and phone-list entry show the person's name (the Title without "passes away") with an "In Memoriam" tag. Their panel is a tribute: an "In Memoriam" eyebrow, the name as the heading, the date under it in plain type, the portrait and text, and no "Item N of M" count. Previous and Next step through them with the milestones.
- **Series (dropdowns):** a "Milestone with dropdown" and the "Dropdown item" rows with the same Thread form a series, such as the Milton Friedman Prize. On the chart the parent's dot has a thin ring. Its panel lists the series as collapsed rows (date and title); clicking a row opens its text, one at a time. Hovering the parent's dot previews the series' items as faint hollow dots in a row above the milestones; while the panel is open, they stay, joined to the parent by a dashed line; hovering a dot or a row lights the other, and clicking a dot opens its row. The dots go away when the panel closes. Zoomed to a decade, the row shows the same way; items outside the decade are counted at the end of the line ("5 later →", "← 2 earlier"). With the series open, clicking a count zooms to the decade of the nearest such item and opens it. Previous and Next move between milestones only. Dropdown items whose title still says "TKTK" are left off (`SUB_HIDE` in `app.js`).
- **Desktop and tablet (760px and wider):** the milestones sit in one row under the year axis, using the full width. Single dates are circles and date ranges are bars; a white center marks items with a picture. Hovering or tabbing to a marker shows its date and title, and clicking it opens the full item in a panel that slides in from the right (on screens 1200px and wider the chart moves over to make room). Previous, Next and the ← and → keys step through all milestones in date order; with a decade open, stepping past its first or last item zooms to the neighboring decade; Close or Esc closes the panel. A gold line marks the 50th anniversary (September 24, 2027).
- **Pictures:** an item with a Media File shows its picture at the top of its panel (a series item, inside its open row). For a PDF the picture is its first page, and the picture and an "Open the PDF" link open the PDF in a new tab.
- **Links:** web addresses in an item's Links column appear under its text and open in a new tab. Their wording comes from Link Text (for example "Explore Cato Podcasts ↗"); without it a link reads "Read more on wsj.com ↗".
- **Phones (narrower than 760px):** a vertical list grouped by the same five sections. Tapping an item opens it full-screen, with Previous, Next and Back; swiping the item left or right also goes to the next or previous one.
- **Links:** selecting an item puts its id in the address (for example `#r23`, the item's row in the CSV), so a link opens the page with that item's panel open. A series item's link (for example `#r35`) opens its parent's panel with that row open. `#s1977`, `#s1987`, `#s1997`, `#s2007` and `#s2017` open the page zoomed to a section, for links from the home page.

## Updating the data

1. Save the timeline sheet as CSV. It needs the columns Row, Entry type, Thread, Date, Start Date, End Date, Title and Text (the copy-edited milestones file of December 22, 2026).
2. From this folder, make the images (only new or changed files are redone), then the data:

   ```bash
   python3 tools/build_media.py "path/to/milestones.csv" "path/to/Cato's 50th Anniversary"
   python3 tools/build_data.py "path/to/milestones.csv"
   ```

   `build_media.py` finds each Media File by its exact name anywhere in that folder, subfolders included, and lists the names it couldn't find.

3. In `index.html`, raise the `?v=` number on the `styles.css`, `app.js` and `timeline-data.js` links (for example `?v=46` to `?v=47`). Browsers and GitHub Pages cache these files, and the new number makes every visitor load the new versions together. Do the same after any change to `styles.css` or `app.js`.
4. Reload the page.

The script lists rows it left out because they have no Start Date in YYYY-MM-DD form.

How the columns are used:

- **Row** is the item's id and link (`#r23`).
- **Title** and **Text** appear in the item panel. Each line in Text becomes its own paragraph. Text wrapped in `<i>…</i>` is set in italics.
- **Start Date** and **End Date** place the item on the timeline. An End Date makes it a date range.
- **Date** is the date shown to readers, exactly as written.
- **Entry type** decides whether an item shows (see Milestones only above). **Thread** groups a series and is its name: it heads the series list in the parent's panel, labels the row of faint dots, and appears in the parent's tooltip and in the phone list (for example "Books · 12 more items").
- **Media File** is the name of the item's image or PDF in the media folder (see Pictures above). A name with no matching file, or a note in its place, leaves the item without a picture.
- **Links** holds web addresses for "Read more" links (several separated by "; "). Cells that are only page titles, with no address, are left out. **Link Text** is the wording of each link, in the same order; leave it blank for "Read more on <site>".
- **Original row(s)** and **Change made** are ignored.

The CSV and the `review/` folder are kept out of git (`.gitignore`): the review pages carry reviewers' comments that shouldn't be published with the site.

Colors for the categories are set in `CATEGORIES` at the top of `app.js`. To bring a category back, add its name to `SHOWN`; with more than one category the page would also need its category buttons and row labels back (see the git history).

## Previewing locally

Opening `index.html` directly in a browser works. To serve it the way a web server would:

```bash
python3 -m http.server 8427
```

Then open http://localhost:8427.

## Hosting

Upload the folder as it is to any static host or CMS file area. Every path is relative, so it also works from a subfolder such as `/50/`. Only Google Fonts is loaded from outside the folder.
