# Maxence Beuselinck’s Hugo blog

## Build and preview locally

Run these steps on the Linux desktop. Start in the Project Studio folder for the Hugo blog. It contains `repo/` and `tools/hugo-0.149.0/hugo`. The checkout includes the Rusty Typewriter theme as a Git submodule.

1. Check the build tools and theme. Expect Hugo Extended 0.149.0 and a space before the theme commit. A `-` means the theme is missing. A `+` means it differs from the pinned commit.

   ```sh
   cd repo
   ../tools/hugo-0.149.0/hugo version
   git submodule status
   ```

2. Check the production build without publishing. Hugo uses the GitHub Pages base URL, excludes drafts and keeps the output in memory. Expect a page count and no warnings or errors.

   ```sh
   ../tools/hugo-0.149.0/hugo --gc --minify --panicOnWarning --renderToMemory
   ```

3. Start the preview in the same terminal. Open <http://127.0.0.1:1313/maxence_blog/> when Hugo reports that the server is available. The path matches GitHub Pages so incorrect root-relative links are visible locally.

   ```sh
   ../tools/hugo-0.149.0/hugo server --renderToMemory --bind 127.0.0.1 --port 1313 --baseURL http://127.0.0.1:1313/maxence_blog/
   ```

4. Check that the menu omits unpublished pages and sections without articles. Press Ctrl+C to stop the server. To include drafts, restart it with `-D` and reopen the same URL. Drafts appear with a WIP label. Stop the server with Ctrl+C when finished.

   ```sh
   ../tools/hugo-0.149.0/hugo server -D --renderToMemory --bind 127.0.0.1 --port 1313 --baseURL http://127.0.0.1:1313/maxence_blog/
   ```

If a check fails, report the step, the terminal output and the affected URL in the Studio task.

## Add pictures and diagrams to an article

Put `index.md` and its pictures in one folder, such as `content/ground-station/my-article/`.

````markdown
![Description for readers who cannot see the picture](antenna.jpg "Optional caption")

```mermaid {caption="Optional caption"}
flowchart LR
  Antenna --> Receiver
```
````

- Hugo publishes resized copies without camera metadata. PNG copies are lossless PNG, which suits screenshots. JPEG and WebP copies are WebP at quality 95, which suits photos. A click opens the full-size copy. Hugo publishes other formats unchanged.
- The production build fails when a picture is missing from the folder.
- This repository is public. Remove private metadata from a picture before you commit it.
- `static/js/mermaid.js` draws the diagrams with the copy of Mermaid in `static/vendor/`. To update it, replace that folder with `dist/mermaid.esm.min.mjs`, `dist/chunks/mermaid.esm.min/` without the `.map` files, and `LICENSE` from the npm package. Then change the version in the import path.
