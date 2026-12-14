# Restaurant Rankings

A phone-first portal for logging every restaurant I try, ranking it against my master list with quick better-or-worse comparisons, and reviewing each year at year end.

## What's in it

- **Log**: add a new place or a return visit, with date, trip, location (city, state, country), lists and notes. Duplicates get flagged before saving.
- **Years**: new and repeat places for each year, by list, with location, metro area and trip filters.
- **Master**: the full ranked lists (Main, Donuts/Cookies/Cakes, Ice Cream, Breakfast Sandwich) plus a Pizza list drawn from Main. Blank lines in the original list are kept as tier breaks. Edit mode allows drag reordering.
- **Map**: a zoomable map of every city and metro area (Chicagoland, Seattle Area, and so on), with each area's places ranked together.
- **Trips**: create a trip and tag visits to it while it's active.
- **Recap**: year-end stats, best new spots, places visited most, and a breakdown by city and month.
- **Cleanup**: questions for anything that needs a decision, such as duplicates or unclear locations.
- **History**: a timeline of every change saved from the page, with what changed (for example `Main #15 → #12`). You can search it, filter by type and restore any earlier version. Each place also shows its own history.
- **Export**: copy the lists or download them as .txt or .csv in the original master-list format.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app: markup, styles and script in one file |
| `map.json` | Map outlines (world countries and US states), already projected and simplified |
| `tools/map-data/` | Script that rebuilds `map.json` |

## Where the data lives

The app runs as a Claude artifact. It saves to the artifact's built-in database through `claude.use('db')` (collections: `places`, `trips`, `cleanup`, `geo` for map pins you place yourself, and `log` for the change history). **The restaurant data is not in this repo.**

If you open `index.html` somewhere else, such as GitHub Pages, the page loads but shows "Your saved list is unavailable here". To run it on its own, replace the small storage layer near the bottom of the script (`claude.use('db')`, `db.collection(...).onSnapshot`, `db.doc(...).set/delete`) with another backend, such as Firebase/Firestore (very similar API), Supabase or localStorage.

Opening the file straight from disk (`file://`) blocks loading `map.json`. Serve the folder instead:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Who can do what

The page reads each person's role from the portal's sharing settings on claude.ai:

- **Editors** (the owner and anyone invited as an Editor) get the full portal: Log, editing, drag reordering, Trips, Cleanup and History.
- **Everyone else** gets a read-only view (Years, Master, Map, Trips, Recap) with editing controls hidden. The database rules enforce this as well.

## Two kinds of history

- **Code changes** are tracked here in Git. Each update to the portal is a commit.
- **Data changes** (adding, ranking, moving, editing or deleting places, trips, Cleanup answers and map pins) are recorded in the app's `log` collection and shown in Cleanup → History. Changes made in a short burst, like one re-rank, are grouped into one entry.

## Rebuilding the map data

```sh
cd tools/map-data
npm install
npm run build   # writes ../../map.json
```

`gen.mjs` takes three arguments: the world simplification weight, the US simplification weight, and the number of decimal places. The build uses `0.05 0.0003 2`.

## Libraries and credits

- [d3](https://d3js.org) 7.8.5, loaded from cdnjs when the Map tab opens (ISC)
- Map outlines: [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth, public domain) and [us-atlas](https://github.com/topojson/us-atlas) (US Census Bureau)
- Fonts: [Big Shoulders Display](https://fonts.google.com/specimen/Big+Shoulders+Display) by Patric King for the City of Chicago, and [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans), both OFL
- Icons: [Tabler Icons](https://tabler.io/icons) (MIT)
