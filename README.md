# tinyphi.tech

The page at [tinyphi.tech](https://tinyphi.tech). It's one HTML file, served as it is by GitHub Pages and Vercel.

The shop front at the top is painted in the browser when the page opens, with the standalone build of [p5.brush](https://github.com/acamposuribe/p5.brush) (`vendor/brush.esm.js`, MIT). `hero.mjs` holds the drawing as a list of pen and watercolour steps from a fixed seed, so every visit gets the same picture. Browsers without WebGL2 get `assets/shop.webp` instead. After changing `hero.mjs`, serve the folder on port 8000 and run `node poster.mjs` to save that image and `assets/shop.jpg`, the picture link previews use.

The logo is the same brushes, painted once and saved under `assets/`.

The tools live in their own repos, starting with [seams](https://github.com/Cintu07/seams).

The headline is East Sea Dokdo by YoonDesign (SIL Open Font License). The text is CMU Serif and the subheadings CMU Typewriter, the same as the blog, under their own licences in `fonts/`.
