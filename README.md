# Flavours of Pakistan — Regional Food Atlas

The page has a Pakistani-inspired animated hero and a showcase of regional dishes from across Pakistan.

The page includes:

- A “Flavours of Pakistan” title over the animated galaxy background
- A drifting emerald starfield with subtle ajrak-inspired geometry, occasional soft fireworks, a shooting star, and reduced-motion support
- Optional official YouTube performances of Pakistani songs including “Sohni Dharti” and “Laal Meri Pat,” started only by the visitor with player volume set low
- Borderless food photography that flips on hover or focus to reveal each dish's description and photo credit
- Twenty-one dishes grouped under province and regional headings
- Large, responsive dish photography arranged in two-column regional galleries
- Responsive layouts and a custom cat viewfinder cursor

## Run locally

Open `index.html` directly in a browser, or serve the project directory with a static server such as VS Code Live Server:

```sh
npx serve .
```

The app uses plain HTML, CSS, and JavaScript. It has no build step or backend.

## Project structure

```text
index.html  — page structure
styles.css  — layout and visual styling
app.js      — site data and interactive behavior
*.jpeg, *.webp, *.jpg — uploaded local dish photographs
assets/     — additional project assets
```

## Photography and external services

The hero is text-only and introduces the Pakistan-wide regional food showcase.

The food section showcases 21 dishes arranged under Punjab, Sindh, Balochistan, Khyber Pakhtunkhwa, Kashmir, Gilgit-Baltistan, and Across Pakistan. Uploaded photos matched to their visible dishes include `saag.jpeg` for saag with makki di roti, `HalwaPuri.jpeg` for halwa puri, `kabab.jpg` for chapli kebab, `Karahi.webp` for mutton karahi, `zarda.jpg` for zarda, `pulao.jpeg` for pulao with kebab, and `paye.jpg` for paya. Wikimedia Commons images add Hyderabadi dum biryani, Sindhi biryani, sajji, sai bhaji, nihari, sohan halwa, haleem, tandoori chicken, samosa, rogan josh, noon chai, kheer, Hunza seekh kebabs, and Afghan-origin Kabuli pulao. Each external photo links to its source and license information on the flipped card. Hyderabad biryani is identified as Indian-origin and popular in Pakistan; Kabuli pulao is identified as Afghan-origin.

An internet connection is required for externally hosted food photographs. Uploaded food photographs are served locally.
