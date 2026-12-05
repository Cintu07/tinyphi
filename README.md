# tinyphi.tech

The page at [tinyphi.tech](https://tinyphi.tech). It's one HTML file, served as it is by GitHub Pages and Vercel.

The temple at the top is painted in the browser when the page opens, with the standalone build of [p5.brush](https://github.com/acamposuribe/p5.brush) (`vendor/brush.esm.js`, MIT). `hero.mjs` holds the drawing as a list of brush steps from a fixed seed, so every visit gets the same picture. Browsers without WebGL2 get `assets/temple.webp` instead. After changing `hero.mjs`, serve the folder on port 8000 and run `node poster.mjs` to save that image and `assets/temple.jpg`, the picture link previews use.

The logo is a phi whose bowl is a golden spiral. A golden spiral has the same shape at every size, and this one winds in to a red dot in a gap in the stem. It's painted with the same brushes and saved under `assets/`, with a heavier version for the small icons.

`og.html` is the picture link previews show, and `poster.mjs` saves it as `assets/og.png` along with the temple. When a new tool ships, add an item to `feed.xml` and bump the date in `sitemap.xml`.

Each tool lives in its own repo. The first is [seams](https://github.com/Cintu07/seams).

The headline is East Sea Dokdo by YoonDesign (SIL Open Font License). The text is CMU Serif and the subheadings CMU Typewriter, the same as the blog, under their own licences in `fonts/`.
