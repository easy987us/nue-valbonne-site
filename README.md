# Nue Valbonne Mobile Bars website

Live at https://nuevalbonne.co.uk (Cloudflare Worker `nue-valbonne-site` on Hemal's Cloudflare account, free plan).
Nue Valbonne is a trading name of The Sesh Bars Ltd.

## What's here

- `index.html`: the whole one-page site (styles and script inline). `__GA_ID__` is replaced at runtime with the Worker's `GA_ID` setting.
- `worker.js`: the Worker. Serves the page and images from KV (`nue-valbonne-assets`), saves quote form requests to D1 (`nue-valbonne-quotes`, table `quote_requests`).
- `brand/`: approved neon logo exports and brand notes. `social/`: Facebook profile and cover images, served at `/social/*`.
- `.github/workflows/upload.yml`: uploads the page and images to KV. Run by hand with a one-time upload key; the key is switched off afterwards.

## Changing the site

1. Edit `index.html` (or images) and push to `main`.
2. Set a new one-time `UPLOAD_KEY` secret on the Worker, run **Upload site files** with that key, then switch the key off again.
3. Changing `worker.js` needs a Worker redeploy through the Cloudflare API (bindings: `DB`, `ASSETS_KV`, `GA_ID`, `UPLOAD_KEY`).

## Email

hello@ and info@nuevalbonne.co.uk forward to the Sesh Bars inbox through free Cloudflare Email Routing.
