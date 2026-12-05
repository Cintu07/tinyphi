# tinyphi.tech

The page at [tinyphi.tech](https://tinyphi.tech), served by GitHub Pages from `main`.

`index.html` is built from `src/page.html` by `node build.mjs`. The drawings aren't image files. `build.mjs` sketches them as SVG paths from a fixed seed, with lines that run past their corners the way a quick pen sketch does, and SVG filters add the crayon grain. The footer gives the page's weight with fonts and drawings, and the build measures that number again on every run.

The tools live in their own repos, starting with [seams](https://github.com/Cintu07/seams).

The headings use Pinyon Script and Playfair Display italic, the text uses IBM Plex Mono, and all three are under the SIL Open Font License. The hangul on the seal is Nanum Brush Script, stored as outlines in `src/seal.json`, so the page doesn't load a Korean font for five letters.
