# Passport stamp artwork

One SVG per stamp, named by the stamp's id in `src/data/mustDos.ts`:

    banff.svg  roosville.svg  red-meadow.svg  fleecer.svg  basin.svg
    brush-mountain.svg  indiana-pass.svg  toaster-house.svg  antelope-wells.svg

Drop a file in this folder and that stamp shows it in its center; stamps
without a file show the placeholder (src/assets/passport-placeholder.svg).

- Square artboard works best (it's drawn up to about 64 x 64 px on the stamp)
- Transparent background, so the dot pattern shows through on done stamps
- Dark ink (#231F20) reads on both white and the dot pattern
- Outline strokes or expand them; no embedded fonts or raster images
