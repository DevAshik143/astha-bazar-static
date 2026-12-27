# Astha Bazar — Static HTML Clone

A static copy of asthabazar.net. No server, database or admin panel is needed. Upload it to any hosting (cPanel / Netlify / GitHub Pages) and it will work.

## How to open
- **Best:** open the folder in VS Code → right-click `index.html` → **Open with Live Server**.
- Or upload the files to hosting and open your domain.
- You can double-click `index.html` to open it directly, but some browsers block local fonts or features that way. A server or hosting is better.

## How ordering works
- The cart, "এখনই কিনুন" and login/register have been removed.
- Every product card has **Call** and **WhatsApp** buttons.
- On the product page, the WhatsApp message is filled in automatically with the product name, option (size), quantity, total price and link.
- The contact form, dealer application form and order track form → open WhatsApp with the filled-in information.
- Search, sort (by price) and the price filter work with JavaScript, without a server.
- Hotline: `09617117711` · WhatsApp: `01917275850`

## Folder structure
```
index.html, shop.html, product-*.html, category-*.html, ...   ← all pages
assets/build/app.css, app.js      ← the original site's CSS / JS (design 100% the same)
assets/css/static.css             ← Call / WhatsApp buttons and search style
assets/js/static.js               ← search, sort, price filter, WhatsApp order
assets/js/products.js             ← product list for search (auto-generated)
assets/storage/...                ← all images
assets/fonts/...                  ← Noto Sans Bengali font
_tools/                           ← scripts that rebuild the clone from the live site (not needed for upload)
```

## Changing the phone / WhatsApp number
Use Find & Replace across the whole folder in VS Code: `09617117711` and `8801917275850`.
In `assets/js/static.js`, change `WA_NUMBER` and `PHONE` at the top as well.

## Pulling a new copy from the live site
If the live site changes, run these from the main folder (Python 3 required):
```
python _tools/mirror_raw.py _work
python _tools/mirror_more.py _work
python _tools/build.py _work/raw _work/dist
```
A new site will be created in `_work/dist/` — check it, then copy it to the main folder.
Do not upload the `_tools` and `_work` folders to hosting.
