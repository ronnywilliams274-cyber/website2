# Cosmos Digi — website (2026 redesign)

Static site: no build step. Deploy the whole folder to Netlify (or any static host) as-is.

## Preview locally
Browsers restrict some features on `file://`, so serve the folder:

```
npx serve .
# or
python -m http.server 8080
```

## Structure
```
index.html          one-page site (10 full-screen sections + footer + pop-ups)
privacy.html        privacy policy
assets/css/style.css  themes, glass UI, layout
assets/js/preloader.js  signal-tunnel preloader (canvas)
assets/js/main.js   scroll, animations, dropdowns, pop-ups, forms, theme switcher
assets/js/page.js   script for privacy.html
assets/vendor/      GSAP 3.15 (+ScrollTrigger, SplitText), Lenis 1.3 — self-hosted
assets/fonts/       Inter + Geist Mono (variable, self-hosted)
assets/video/       hero + contact background videos (Pexels)
assets/img/         photos (Pexels), founder photo, favicons, grain texture
```

## Editing content
- Services and pricing plans live at the top of `assets/js/main.js` (`SERVICES`, `PLANS`).
- Colours (Eclipse theme) are CSS variables at the top of `style.css`.
- The logo is inline SVG (traced from the brand PNG) defined once in each page's icon sprite: `#lgFull` (full logo), `#lgMark` (planet + ring).

## Forms
Project enquiry / free assessment, reviews and case-study submissions post to the same
Google Apps Script endpoint as the previous site (`ENDPOINT` in `main.js`), with the same
payload fields, so the existing Google Sheet + Drive workflow keeps working. Approved
reviews and case studies are pulled from that endpoint and shown automatically.

## Media credits (Pexels licence — attribution not required, given as courtesy)
- Hero video: “Futuristic digital globe with global connections” — Chandresh Uike
- Contact video: “Digital abstract particle wave” — Chandresh Uike
- Google Ads: Luca Sammarco · Meta Ads: Bastian Riccardi · SEO: Lukas Blazek
- CRO: Davide Baraldi · Analytics: Jakub Zerdzicki · Strategy: Alena Darmel
