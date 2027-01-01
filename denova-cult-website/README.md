# DENOVA CULT Website — VS Code Guide (Step by Step)

This folder is your complete DENOVA CULT store **with all latest updates
(2027-01-01)**: Denim Baggy Jeans, Rs. 2,000, sizes 30–36, 5 blue shades,
free delivery in Pakistan, COD + advance payment, animated logo, cart,
checkout, order tracking and an Admin panel.

Latest design included:

- **Admin photo upload size FIXED (2027-01-01):** uploading a big
  phone/camera photo in the Admin panel no longer says the picture
  is too large. Every photo is **automatically resized (max 1600px)
  and compressed in the browser before saving** — aspect ratio kept,
  never cropped, colors untouched, good quality — and you see
  "Photo compress ho rahi hai…" then "Photo save ho gayi ✓
  (8.6 MB → 423 KB auto-compress)". Extra photos: you can select
  several at once. Each photo thumbnail now has a red **×** button
  to remove it (frees storage), and there is a **Remove video**
  button. Old huge photos already saved in the browser shrink
  automatically on first load. Videos: only a small clip (about
  3 MB) fits browser storage; for a big video put the file in
  `assets/video/` and write its path in `js/data.js`.
- **Pictures fixed on ALL pages (2027-01-01):** Home showcase, Shop by
  Color, Shop, Product gallery + thumbnails + side zoom, cart drawer,
  checkout / confirmation / tracking thumbnails, About and Admin photo
  previews — exactly **one photo per carousel frame** (arrows, dots,
  counter), no photos piled/stacked on top of each other, no narrow
  squeezed column, full-width layout, and jeans are never cropped.
  **IMPORTANT when updating:** delete the OLD `denova-cult-website`
  folder first, extract this ZIP fresh, open the NEW folder in VS Code,
  then press **Ctrl + Shift + R** in the browser (hard refresh) and
  **Ctrl + 0** (zoom 100%). Extracting over the old folder or a cached
  browser page can keep showing the old stacked pictures.

- **Header:** animated logo on a **white rounded plate** (clearly visible
  on the navy), no brand-name text next to the buttons, and **all buttons
  blue with bold white names** (Home, Shop, Product, Size Guide, About Us,
  Contact, FAQ, Track order, Admin panel, Cart) with a hover lift and the
  current page highlighted. On mobile the buttons wrap neatly below.
- **First page:** stylish **"Denim Baggy Jeans"** title with tan stitching
  directly below the buttons bar, then the full-width product animation —
  center pair large, neighbours faded at the sides, slide number,
  arrows/dots/swipe/pause, **next picture automatically every 2 seconds**
  (manual control pauses briefly, then auto-play resumes). Under the center
  jeans only the **color name** shows, no price. The page **scrolls down**
  to "Shop by Color". No order panel on the showcase.
- **Shop (mobile-friendly):** tidy cards, sizes in one row, **Add to Cart**
  and **View** full-width normal buttons fully inside the card — never
  half-cut. No sideways scrolling anywhere. Each card carousel shows
  **one photo at a time** with arrows, dots and a `1 / 3` counter, and the
  grid uses the **full page width** (5 cards across on desktop, 3 on
  tablet, 2 on mobile) with a large readable header, logo and title.
  Tip: if the page ever looks tiny in Chrome, press **Ctrl + 0** to reset
  browser zoom to 100%.
- **Product page:** thumbnail strip, **side zoom** (hover the photo and the
  magnified detail shows in a panel on the side following your mouse;
  on mobile tap to zoom, tap again to zoom out), color swatches tint the
  background only (jeans photos are never recolored), sizes 30–36, flying
  Add to Cart animation and sliding cart.
- **WhatsApp:** every WhatsApp button opens
  **https://wa.me/923281358504** in a new tab (with a fallback so it is
  never dead).
- Final wording only for customers; real photos, Rs. 2,000, free
  delivery all over Pakistan, COD / Allied Bank advance (no account details
  shown), 7-day returns, all pages and policies, multiple photos and video
  support per color, editable from the Admin panel or `js/data.js`.

It is plain HTML / CSS / JavaScript — no build step, nothing to install
for the website itself.

Follow the steps below **in order**. It takes about 5 minutes.

---

## Step 1 — Install VS Code (one time only)

1. Go to **https://code.visualstudio.com** and click **Download**.
2. Install it like a normal program (Next → Next → Finish).
3. Open **Visual Studio Code**.

(Already have VS Code? Skip to Step 2.)

## Step 2 — Unzip the project

1. Find the downloaded file **`denova-cult-vscode.zip`**.
2. **Right-click → Extract All** (Windows) and choose a place you will
   remember, for example your **Desktop** or **Documents**.
3. You will get a folder named **`denova-cult-website`**.
   ⚠️ Do not open the website from inside the zip — always extract first.

## Step 3 — Open the folder in VS Code

1. In VS Code, click **File → Open Folder…**
   (Mac: **File → Open…**)
2. Select the **`denova-cult-website`** folder you extracted.
3. Click **Select Folder / Open**.
4. If VS Code asks *"Do you trust the authors?"* → click **Yes, I trust the authors**.
5. On the left side you should now see: `index.html`, `css`, `js`, `assets`, `README.md`.

## Step 4 — Install the "Live Server" extension (one time only)

Live Server runs your website on your own computer (localhost),
exactly like a real website.

1. In VS Code, click the **Extensions** icon on the left bar
   (it looks like 4 squares), or press **Ctrl + Shift + X**.
2. In the search box type: **Live Server**
3. Find **Live Server** by **Ritwick Dey** and click **Install**.
4. Wait a few seconds until it says **Installed**.

> Tip: this project already recommends Live Server, so VS Code may show a
> small pop-up *"This workspace has extension recommendations"* — you can
> click **Install** there instead.

## Step 5 — Run the website (localhost)

1. In the left file list, **right-click `index.html`**.
2. Click **Open with Live Server**.
3. Your browser opens automatically at:

   ```
   http://127.0.0.1:5500
   ```

   That is your website running on your computer. 🎉
   (`127.0.0.1` means "this computer" — it is also called **localhost**,
   so `http://localhost:5500` is the same address.)

4. To stop it later: in VS Code, click **Port: 5500** in the bottom-right
   corner. To start again, repeat step 1–2.

**Important:** this localhost link only works on **your** computer.
Your friend cannot open it. To show your friend, use the share link of the
online preview, or publish the site on hosting later.

### No Live Server? Other ways to run it

- **Quick look only:** double-click `index.html` — it opens in your browser.
  (Mostly works; Live Server is better and matches the real site.)
- **Python** (if installed): open the VS Code terminal
  (**Terminal → New Terminal**), type the line below, press Enter,
  then open **http://localhost:8000** in your browser:

  ```
  python -m http.server 8000
  ```

- **Node.js** (if installed): in the terminal type `npx serve` and open the
  address it shows.

---

## How to edit your store

### Easiest: Admin panel (no code)

1. Open the website and click **Admin panel** (top bar).
2. Change price, color names, stock, photos, video, measurements,
   WhatsApp, email, policies — then click **Save changes**.
3. Orders appear at the bottom of the Admin panel; change an order's
   status there and the customer sees it in **Track Order**.
4. Note: Admin changes are saved in **that browser on that computer**
   (localStorage). They do not change the code files.
5. **Photo size ki tension nahi:** bari phone photo bhi upload ho
   jayegi — website khud usay resize + compress karke save karti hai
   aur bata deti hai kitni choti ho gayi. Photo remove karni ho to
   Admin panel mein photo ke upar red **×** button dabayein.

### Permanent: edit `js/data.js` in VS Code

1. In VS Code, open **`js/data.js`** — it is written in simple English
   with comments.
2. Change `price: 2000`, color `name` / `stock`, `whatsapp`, `email`, etc.
3. Press **Ctrl + S** to save. Live Server refreshes the browser by itself.
4. If the browser still shows old Admin-panel values, open **Admin panel** and
   click **Reset to data.js defaults** once.

### Change photos

- Replace a photo file inside **`assets/products/colors/`** or
  **`assets/products/original/`** with your new photo, keeping the **same
  file name** — done. Or add a new file and write its path in `js/data.js`
  under that color's `images` list. The first image is the main photo;
  the rest appear in the carousel.
- Each color also has a `tint:` value in `js/data.js` — the light
  background shade used behind that color in the hero showcase and on
  the product page. Change the hex value to adjust it.
- Logo files are in **`assets/logo/`** (original logo + transparent letters
  used for the per-character animation).

### Add a product video

- Small video: **Admin panel → that color → Product video → choose file**.
- Bigger video: copy the file into **`assets/video/`**, then in `js/data.js`
  set that color's `video: "assets/video/my-video.mp4"`.
  The video then appears in that color's photo carousel.

## Project files

| File / folder | What it is |
|---|---|
| `index.html` | The page structure — open this with Live Server |
| `css/styles.css` | Design, colors (navy/denim/tan), animations |
| `js/data.js` | **Edit here:** price, colors, stock, photos, contact |
| `js/app.js` | Shop logic: pages, cart, checkout, tracking, admin |
| `assets/logo/` | DENOVA CULT logo + animated letter pieces |
| `assets/products/` | Your real product photos (colors unaltered) |
| `assets/video/` | Put product videos here |
| `README.md` | This guide |

## Troubleshooting

- **"Open with Live Server" is missing** → Live Server extension is not
  installed yet (Step 4), or you opened a single file instead of the folder
  (Step 3 — open the whole `denova-cult-website` folder).
- **Browser shows a blank page / old design** → press **Ctrl + Shift + R**
  in the browser to force-refresh. Check you saved files with **Ctrl + S**.
- **Photos do not show** → do not rename/move the `assets` folder, and do
  not open the site from inside the zip (extract first, Step 2).
- **Port 5500 already in use** → stop the old Live Server (bottom-right
  **Port: 5500**), or just use the new address Live Server shows (e.g. 5501).
- **My Admin changes disappeared** → they live in one browser's storage;
  clearing browser data removes them. Put permanent values in `js/data.js`.
- **Cart / orders** are also stored in the browser on localhost — perfect
  for testing. For real online orders from customers, the site needs
  hosting with a database (ask before spending any money).

## Owner checklist before publishing (customers do not see this)

Customer pages show final wording only.
Before you publish, verify these values yourself and update them in the
**Admin panel** or **`js/data.js`** if anything differs:

- Color names and stock quantities for the 5 blue shades
  (customers only see "In stock" / "Out of stock")
- Size measurements in the Size Guide (waist / length in inches)
- Allied Bank account details for advance payment — none are shown on
  the website; customers are told details will be shared on WhatsApp
  after ordering. Add the details in Admin / `js/data.js` only when
  you are ready to share them.
- Product video (support is ready; add one in Admin or `assets/video/`)
