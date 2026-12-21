# Tempest wine map

An interactive, zoomable world map of the Tempest Oyster Bar wine list, with tasting notes and oyster pairings.
Plain static site: open `index.html` or serve the folder. No build step. All libraries (d3, topojson) and map data are included.

## Notes on the data
- Prices were read off a tilted photo of the list. The Soave price was cut off, so it shows "ask".
- The photo ended at the Barolo line; wines below it are not mapped.
- Pinot Blanc (Lucien Albrecht) appears twice on the list and is mapped once.
- Tasting notes are style notes, not tasted notes. Oyster tags are a judgment call.
- Approximate locations: Lower Austria, Southern Rhone (La Vieille Ferme), Tuscan coast.

## Hosting
The page is marked noindex (`robots.txt`, meta tag, `_headers`). Unlisted is not private: anyone with the link can open it.
Intended home: Cloudflare Pages at wine.hospitalityfuturism.com.
