# ZEN Christmas H5

Interactive 3D Christmas page for a WeChat Official Account post: five product worlds that end in a Christmas tree.

## View it

Download the repo (**Code → Download ZIP**), unzip it, and open `dist/index.html` in a browser. No install needed.
For a quick look, watch `dist/assets/journey.mp4`.

- `dist/index.html`: the H5 page (one self-contained file)
- `dist/article.html`: the article draft, with a copy button
- `dist/assets/`: cover, stills, tree GIF and video

## Edit it

On-screen text is in `src/content.js`. Then run:

```bash
npm install
npm run build     # rebuild dist/index.html
npm run export    # re-render images, GIF and video (needs Chrome and ffmpeg)
npm run article   # rebuild dist/article.html
```
