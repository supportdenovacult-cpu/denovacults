/* ============================================================
   DENOVA CULT — app.js (shop logic)
   Pages: Home, Shop, Product, Cart, Checkout, Track Order,
   Size Guide, About, Contact, FAQ, Privacy, Shipping, Returns,
   Admin. Cart / orders / admin edits save in localStorage,
   so everything works on localhost with no server/database.
   To change price/colors/photos permanently, edit js/data.js.
   ============================================================ */
"use strict";

/* ---------- Settings: data.js defaults + Admin panel edits ---------- */
const LS = { settings: "denova_settings_v2", cart: "denova_cart_v1", orders: "denova_orders_v1" };
const load = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let S = Object.assign({}, window.STORE_DATA, load(LS.settings, {}));
let cart = load(LS.cart, []);            // [{colorId,size,qty}]
let orders = load(LS.orders, []);        // placed orders
let selectedColorId = S.colors[0].id;
let selectedSize = S.sizes[1] ?? S.sizes[0];
let selectedQty = 1;
let lastOrder = null;

const $ = (sel, el = document) => el.querySelector(sel);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = (n) => `${S.currency} ${Number(n).toLocaleString("en-PK")}`;
const colorById = (id) => S.colors.find((c) => c.id === id) || S.colors[0];
/* Light background tint per color (page background only — the
   jeans photos are never recolored). Falls back to the swatch. */
const tintOf = (c) => c.tint || c.swatch || "#dbeafe";
const reducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const waLink = (text) => {
  let digits = String(S.whatsapp || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) digits = "92" + digits.slice(1);
  if (!digits) digits = "923281358504";
  return `https://wa.me/${digits}` +
    (text ? `?text=${encodeURIComponent(text)}` : "");
};
/* WhatsApp links must never be dead: open a new tab, and if the
   browser/frame blocks it, fall back to navigating this page. */
function openWhatsApp(url) {
  const win = window.open(url, "_blank");
  if (win) { try { win.opener = null; } catch {} return; }
  try {
    if (window.top && window.top !== window) { window.top.location.href = url; return; }
  } catch {}
  window.location.href = url;
}

/* ---------- Animated logo: every character separate ----------
   Pieces were cut from the owner's original logo; on the navy
   header/footer they sit on a clean WHITE rounded plate
   (.logo-plate) so the logo is clearly visible.
   Positions are % of the original 1536 x 664 logo canvas. */
const LOGO_PIECES = [
  ["letter-d", 3, 5, 467, 454, "letter"], ["letter-e", 398, 36, 196, 368, "letter"],
  ["letter-n", 585, 36, 252, 366, "letter"], ["letter-o", 812, 33, 293, 372, "letter"],
  ["letter-v", 1015, 36, 289, 366, "letter"], ["letter-a", 1201, 36, 334, 368, "letter"],
  ["letter-wing-left", 20, 451, 312, 139, "wing-left"],
  ["letter-c", 326, 395, 271, 264, "letter"], ["letter-u", 590, 394, 254, 265, "letter"],
  ["letter-l", 847, 393, 208, 263, "letter"], ["letter-t", 1012, 394, 235, 262, "letter"],
  ["letter-wing-right", 1220, 466, 294, 124, "wing-right"]
];
function animatedLogo(widthPx, { subtle = false, still = false } = {}) {
  const pieces = LOGO_PIECES.map(([file, x, y, w, h, kind], i) => {
    const cls = still ? "" : subtle ? `logo-${kind}-subtle` : `logo-${kind}`;
    const delay = still ? "" : subtle ? `${i * 160}ms` : `${i * 70}ms, ${650 + i * 150}ms`;
    return `<img class="logo-piece ${cls}" src="assets/logo/letters/${file}.webp" alt="" aria-hidden="true" draggable="false"
      style="left:${x / 1536 * 100}%;top:${y / 664 * 100}%;width:${w / 1536 * 100}%;height:${h / 664 * 100}%;animation-delay:${delay}">`;
  }).join("");
  return `<span class="logo-anim ${still ? "logo-still" : ""}" role="img" aria-label="DENOVA CULT"
    style="width:min(${widthPx}px,72vw);aspect-ratio:1536/664">${pieces}</span>`;
}

/* ---------- Navigation ---------- */
const NAV = [["home", "Home"], ["shop", "Shop"], ["product", "Product"],
  ["size-guide", "Size Guide"], ["about", "About Us"], ["contact", "Contact"], ["faq", "FAQ"]];
function renderChrome(page) {
  $("#header-logo").innerHTML = animatedLogo(140, { subtle: true, still: page === "cart" || page === "checkout" });
  const links = NAV.map(([p, label]) =>
    `<a href="#/${p}" class="btn-blue ${page === p ? "active" : ""}" ${page === p ? 'aria-current="page"' : ""}>${label}</a>`).join("");
  $("#main-nav").innerHTML = links;
  $("#mobile-nav").innerHTML = links +
    `<a href="#/track" class="btn-blue ${page === "track" ? "active" : ""}">Track order</a>`;
  document.querySelectorAll(".header-track").forEach((a) =>
    a.classList.toggle("active", page === "track"));
  $("#wa-float").href = waLink(`Assalamualaikum! I want to ask about ${S.productName}.`);
  $("#footer").innerHTML = `
    <div class="wrap">
      <div class="footer-logo"><span class="logo-plate logo-plate-lg">${animatedLogo(430)}</span></div>
      <div class="footer-grid">
        <div><h4>${esc(S.brand)}</h4>
          <p style="color:rgba(255,255,255,.85);line-height:1.65">${esc(S.tagline)}<br>
          ${esc(S.productName)} with elastic waist, drawstring and side pockets.</p></div>
        <div><h4>Shop</h4><ul>
          <li><a href="#/shop">Shop</a></li><li><a href="#/product">Product</a></li>
          <li><a href="#/cart">Cart</a></li><li><a href="#/checkout">Checkout</a></li>
          <li><a href="#/track">Track Order</a></li></ul></div>
        <div><h4>Help</h4><ul>
          <li><a href="#/size-guide">Size Guide</a></li><li><a href="#/about">About Us</a></li>
          <li><a href="#/contact">Contact</a></li><li><a href="#/faq">FAQ</a></li>
          <li><a href="#/shipping">Shipping Policy</a></li>
          <li><a href="#/returns">Returns &amp; Exchange</a></li>
          <li><a href="#/privacy">Privacy Policy</a></li></ul></div>
        <div><h4>Contact</h4><ul>
          <li><a href="${waLink()}" target="_blank" rel="noopener noreferrer" data-wa>WhatsApp: ${esc(S.whatsapp)}</a></li>
          <li><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>
          <li>Delivery all over Pakistan</li></ul></div>
      </div>
      <div class="footer-bottom">© ${new Date().getFullYear()} ${esc(S.brand)} — ${esc(S.productName)} ${money(S.price)} · Free delivery in Pakistan</div>
    </div>`;
  updateCartCount();
}

/* ---------- Carousel: multiple photos (+ video) per color ---------- */
function mediaItems(color) {
  const items = (color.images || []).map((src) => ({ kind: "image", src }));
  if (color.video) items.push({ kind: "video", src: color.video });
  return items.length ? items : [{ kind: "image", src: "" }];
}
function carousel(color, { large = false, thumbs = false, vertical = false, zoom = false } = {}) {
  const items = mediaItems(color);
  const slides = items.map((it, i) => it.kind === "video"
    ? `<video class="slide" data-slide="${i}" src="${esc(it.src)}" controls playsinline ${i ? "hidden" : ""}></video>`
    : `<img class="slide ${zoom ? "zoomable" : ""}" data-slide="${i}" src="${esc(it.src)}" alt="${esc(S.productName)} in ${esc(color.name)} — photo ${i + 1}" loading="lazy" ${zoom ? `title="Tap to zoom"` : ""} ${i ? "hidden" : ""}>`
  ).join("");
  const controls = items.length > 1 ? `
    <span class="car-counter" data-car-counter>1 / ${items.length}</span>
    <button class="car-btn prev" type="button" data-car="-1" aria-label="Previous photo">‹</button>
    <button class="car-btn next" type="button" data-car="1" aria-label="Next photo">›</button>
    <div class="car-dots">${items.map((_, i) =>
      `<button type="button" data-dot="${i}" class="${i === 0 ? "on" : ""}" aria-label="Photo ${i + 1}"></button>`).join("")}</div>` : "";
  /* Thumbs ALWAYS render on the product gallery (even with one
     photo): without them the main photo fell into the narrow
     78px thumbnail column and showed as a tiny sliver. */
  const thumbHtml = thumbs ? `<div class="thumbs">${items.map((it, i) =>
    it.kind === "video"
      ? `<button type="button" data-dot="${i}" class="thumb-video ${i === 0 ? "on" : ""}">▶ Video</button>`
      : `<button type="button" data-dot="${i}" class="${i === 0 ? "on" : ""}"><img src="${esc(it.src)}" alt="Thumbnail ${i + 1}"></button>`
  ).join("")}</div>` : "";
  const firstImg = items.find((it) => it.kind === "image");
  const main = `<div class="carousel ${large ? "large" : ""} ${zoom ? "zoom-carousel" : ""}">${slides}${controls}
    ${zoom ? `<span class="zoom-lens" hidden></span>
      <span class="zoom-panel" hidden><img class="zoom-panel-img" src="${esc(firstImg ? firstImg.src : "")}" alt="" aria-hidden="true"><span class="zoom-panel-tag">Zoom</span></span>
      <span class="zoom-hint">Hover / tap photo to zoom</span>` : ""}</div>`;
  return vertical
    ? `<div class="gallery-layout" data-carousel data-index="0" data-count="${items.length}">${thumbHtml}${main}</div>`
    : `<div data-carousel data-index="0" data-count="${items.length}">${main}${thumbHtml}</div>`;
}
function carouselGo(box, index) {
  const count = Number(box.dataset.count);
  const next = ((index % count) + count) % count;
  box.dataset.index = next;
  box.querySelectorAll("[data-slide]").forEach((el) => {
    el.hidden = Number(el.dataset.slide) !== next;
    el.classList.remove("zoomed");
    if (el.tagName === "VIDEO" && el.hidden) el.pause();
  });
  box.querySelectorAll("[data-dot]").forEach((el) =>
    el.classList.toggle("on", Number(el.dataset.dot) === next));
  const counter = box.querySelector("[data-car-counter]");
  if (counter) counter.textContent = `${next + 1} / ${count}`;
  const car = box.querySelector(".zoom-carousel");
  if (car) {
    car.classList.remove("zoom-on", "zoom-pinned");
    const lens = car.querySelector(".zoom-lens"), panel = car.querySelector(".zoom-panel");
    if (lens) lens.hidden = true;
    if (panel) panel.hidden = true;
    const cur = car.querySelector(`[data-slide="${next}"]`);
    const panelImg = car.querySelector(".zoom-panel-img");
    if (panelImg && cur && cur.tagName === "IMG") panelImg.src = cur.src;
    const hint = car.querySelector(".zoom-hint");
    if (hint) hint.textContent = "Hover / tap photo to zoom";
  }
}

/* ---------- Shared pieces ---------- */
const heading = (title, sub = "", center = false) => `
  <div class="heading reveal ${center ? "center" : ""}"><h2>${esc(title)}</h2>
  <div class="stitch"></div>${sub ? `<p class="dim" style="max-width:680px;${center ? "margin:14px auto 0" : "margin-top:14px"}">${esc(sub)}</p>` : ""}</div>`;
const stockBadge = (color) => Number(color.stock) > 0
  ? `<span class="badge badge-stock">In stock</span>`
  : `<span class="badge badge-out">Out of stock</span>`;
const colorNote = `<p class="dim" style="margin:0 0 22px;font-weight:600">Pick your favourite blue shade —
  each card shows that color's photos. Use the arrows on a photo to see more views.</p>`;

function productCard(color) {
  return `<article class="card reveal" data-card data-selected-size="${selectedSize}">
    ${carousel(color)}
    <div class="card-body">
      <h3>${esc(S.productName)}</h3>
      <p class="dim" style="margin:4px 0">${esc(color.name)}</p>
      <p class="price">${money(S.price)}</p>
      <p>${stockBadge(color)}</p>
      <div class="card-sizes" role="group" aria-label="Size for ${esc(color.name)}">
        ${S.sizes.map((size) => `<button type="button" class="card-size ${size === selectedSize ? "on" : ""}"
          data-card-size="${size}" aria-pressed="${size === selectedSize}">${size}</button>`).join("")}
      </div>
      <div class="card-actions">
        <button class="btn btn-tan" type="button" data-add="${color.id}" ${Number(color.stock) > 0 ? "" : "disabled"}>🛒 Add to Cart</button>
        <a class="btn btn-view" href="#/product/${color.id}">View</a>
      </div>
    </div></article>`;
}
const trustStrip = `<div class="trust">
  ${[["🚚", "Free delivery", "All over Pakistan, included in the price"],
     ["💵", "COD + Advance", "Cash on Delivery or Allied Bank advance"],
     ["↩️", "7-day exchange", "Unused with tags — see Returns policy"],
     ["💬", "WhatsApp support", "Ask us anything before you order"]]
    .map(([icon, t, d]) => `<div class="info-card reveal"><div class="big">${icon}</div><h3>${t}</h3><p class="dim">${d}</p></div>`).join("")}
</div>`;

/* ---------- Full-page product showcase (first page) ----------
   Only the listed products and their animation fill the first
   page: center pair large, neighbours smaller/faded, slide
   numbers 01-05 and a minimal label with ONLY the color name
   (no price). No order
   panel here — color/size/Add to Cart live on Shop/Product.
   Tapping the center product opens its product page.
   Auto-advances; arrows / dots / swipe; pauses on interaction. */
const pad2 = (n) => String(n).padStart(2, "0");
function showcaseHtml() {
  const start = Math.max(0, S.colors.findIndex((c) => c.id === selectedColorId));
  const c = S.colors[start];
  const pos = (i) => { let o = i - start; const n = S.colors.length;
    if (o > n / 2) o -= n; if (o < -n / 2) o += n; return o; };
  return `<section class="showcase" data-showcase data-index="${start}"
      style="--tint:${esc(tintOf(c))}" aria-label="${esc(S.productName)} color showcase">
    <div class="show-title"><h1>${esc(S.productName)}</h1><div class="stitch show-stitch"></div></div>
    <div class="show-stage" data-show-stage>
      <div class="show-num"><b data-show-num>${pad2(start + 1)}</b> / ${pad2(S.colors.length)}</div>
      ${S.colors.map((col, i) => `
        <a class="show-slide" data-show-slide="${i}" data-pos="${pos(i)}"
           href="#/product/${col.id}" ${i === start ? "" : `tabindex="-1"`}
           aria-label="${esc(S.productName)} in ${esc(col.name)}">
          <img src="${esc(col.images[0])}" alt="${esc(S.productName)} in ${esc(col.name)}"
            ${i === start ? "" : `loading="lazy"`}></a>`).join("")}
    </div>
    <div class="show-bottom">
      <div class="show-label" data-show-info aria-live="polite">
        <span class="show-anim" data-show-name>${esc(c.name)}</span>
        <span class="badge badge-out" data-show-stock ${Number(c.stock) > 0 ? "hidden" : ""}>Out of stock</span>
      </div>
      <div class="show-controls">
        <button class="show-arrow" type="button" data-show-prev aria-label="Previous color">‹</button>
        <div class="show-dots">${S.colors.map((col, i) =>
          `<button type="button" data-show-dot="${i}" class="${i === start ? "on" : ""}"
            aria-label="Show ${esc(col.name)}"></button>`).join("")}</div>
        <button class="show-arrow" type="button" data-show-next aria-label="Next color">›</button>
        <button class="show-arrow show-pause" type="button" data-show-pause aria-pressed="false" aria-label="Pause color showcase">❚❚</button>
      </div>
    </div>
  </section>`;
}
let showcaseTimer = null, showcaseResume = null, showcaseSuppressClick = 0;
function showcaseGo(box, index) {
  const n = S.colors.length;
  const next = ((index % n) + n) % n;
  const color = S.colors[next];
  box.dataset.index = next;
  selectedColorId = color.id;
  box.style.setProperty("--tint", tintOf(color));
  box.querySelectorAll("[data-show-slide]").forEach((el) => {
    const i = Number(el.dataset.showSlide);
    let off = i - next;
    if (off > n / 2) off -= n;
    if (off < -n / 2) off += n;
    el.dataset.pos = off;
    if (off === 0) el.removeAttribute("tabindex"); else el.setAttribute("tabindex", "-1");
  });
  box.querySelectorAll("[data-show-dot]").forEach((el) =>
    el.classList.toggle("on", Number(el.dataset.showDot) === next));
  const name = box.querySelector("[data-show-name]");
  if (name) name.textContent = color.name;
  const num = box.querySelector("[data-show-num]");
  if (num) num.textContent = pad2(next + 1);
  const stock = box.querySelector("[data-show-stock]");
  if (stock) stock.hidden = Number(color.stock) > 0;
  /* Restart the color/price label entrance */
  const info = box.querySelector("[data-show-info]");
  if (info && !reducedMotion()) {
    info.querySelectorAll(".show-anim,.show-anim-2,.show-anim-3").forEach((el) => {
      const cls = [...el.classList].find((x) => x.startsWith("show-anim"));
      el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    });
  }
}
function initShowcase() {
  if (typeof clearInterval === "function") clearInterval(showcaseTimer);
  clearTimeout(showcaseResume);
  const box = document.querySelector("[data-showcase]");
  if (!box || !box.querySelectorAll("[data-show-slide]").length) return;
  const startAuto = () => {
    clearInterval(showcaseTimer);
    if (reducedMotion() || typeof setInterval !== "function") return;
    showcaseTimer = setInterval(() => {
      if (!document.contains(box) || document.hidden || box.dataset.userPaused === "1") return;
      showcaseGo(box, Number(box.dataset.index) + 1);
    }, 2000);
  };
  const pauseAuto = (resumeMs = 3500) => {
    clearInterval(showcaseTimer); clearTimeout(showcaseResume);
    showcaseResume = setTimeout(() => { if (document.contains(box)) startAuto(); }, resumeMs);
  };
  box._pauseAuto = pauseAuto;
  box._startAuto = startAuto;
  /* Swipe on the stage */
  let startX = null;
  const stage = box.querySelector("[data-show-stage]");
  stage.addEventListener("pointerdown", (e) => { startX = e.clientX; pauseAuto(); });
  stage.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX; startX = null;
    if (Math.abs(dx) > 42) {
      showcaseSuppressClick = Date.now() + 350;
      showcaseGo(box, Number(box.dataset.index) + (dx < 0 ? 1 : -1));
    }
  });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { pauseAuto(); showcaseGo(box, Number(box.dataset.index) + 1); }
    if (e.key === "ArrowLeft") { pauseAuto(); showcaseGo(box, Number(box.dataset.index) - 1); }
  });
  startAuto();
}
function pageHome() {
  /* First page: full-width product showcase animation under the
     header + "Denim Baggy Jeans" title, then the page scrolls
     down to Shop by Color. No order panel on the showcase. */
  return showcaseHtml() + `<section class="section"><div class="wrap">
    ${heading("Shop by Color", "Choose your shade and size. Free delivery all over Pakistan — advance payment or Cash on Delivery (COD).", true)}
    <div class="grid">${S.colors.map(productCard).join("")}</div>
    ${trustStrip}
    <p class="center" style="margin-top:34px"><a class="btn btn-navy" href="#/shop">View all colors</a></p>
  </div></section>`;
}

function pageShop() {
  return `<section class="section"><div class="wrap">
    ${heading("Shop", `${S.productName} — ${money(S.price)}, sizes ${S.sizes.join(", ")}. Free delivery all over Pakistan.`)}
    ${colorNote}
    <div class="grid">${S.colors.map(productCard).join("")}</div>
    ${trustStrip}
  </div></section>`;
}

function pageProduct(colorId) {
  const color = colorById(colorId || selectedColorId);
  selectedColorId = color.id;
  return `<section class="section product-page" style="--tint:${esc(tintOf(color))}"><div class="wrap">
    <p class="breadcrumbs"><a href="#/home">Home</a> / <a href="#/shop">Shop</a> / ${esc(S.productName)}</p>
    <div class="product-grid">
      <div class="product-gallery-col">${carousel(color, { large: true, thumbs: true, vertical: true, zoom: true })}</div>
      <div class="product-details-col">
        <h1 style="font-size:clamp(30px,4.5vw,44px)">${esc(S.productName)}</h1>
        <div class="stitch"></div>
        <p style="font-size:30px;font-weight:900;color:var(--denim);margin:16px 0 4px">${money(S.price)}</p>
        <p class="dim" style="margin:0">Free delivery all over Pakistan (included in price)</p>
        <p style="margin-top:14px">${stockBadge(color)}</p>
        <p class="dim" style="line-height:1.65">${esc(S.productDescription)}</p>

        <p class="picker-label">Color: ${esc(color.name)}</p>
        <div class="swatches">${S.colors.map((c) => `
          <a class="swatch ${c.id === color.id ? "on" : ""}" href="#/product/${c.id}">
            <span class="dot" style="background:${esc(c.swatch || "#1F5AA6")}"></span>${esc(c.name)}</a>`).join("")}
        </div>

        <p class="picker-label">Size: <span id="size-label">${selectedSize}</span>
          &nbsp;<a href="#/size-guide" style="color:var(--denim);text-decoration:underline">Size Guide</a></p>
        <div class="sizes">${S.sizes.map((size) => `
          <button type="button" class="size-btn ${size === selectedSize ? "on" : ""}" data-size="${size}">${size}</button>`).join("")}
        </div>

        <p class="picker-label">Quantity</p>
        <span class="qty"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button>
          <span id="qty-label">${selectedQty}</span>
          <button type="button" data-qty="1" aria-label="Increase quantity">+</button></span>

        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:26px">
          <button class="btn btn-tan" type="button" data-add="${color.id}" data-use-qty="1" ${Number(color.stock) > 0 ? "" : "disabled"}>🛒 Add to Cart</button>
          <a class="btn btn-denim" href="${waLink(`Assalamualaikum! I want to order ${S.productName}, color ${color.name}, size ${selectedSize} (${money(S.price)}).`)}" target="_blank" rel="noopener noreferrer" data-wa>Order on WhatsApp</a>
        </div>
        <ul class="ticks">
          <li>✓ Elastic waist with drawstring</li><li>✓ Side pockets</li>
          <li>✓ ${esc(S.deliveryNote)}</li><li>✓ ${esc(S.deliveryTime)}</li>
          <li>✓ COD or advance payment (Allied Bank)</li>
          <li>✓ Returns &amp; exchange within 7 days</li>
        </ul>
        <p class="dim"><a href="#/shipping" style="text-decoration:underline">Shipping Policy</a> ·
          <a href="#/returns" style="text-decoration:underline">Returns &amp; Exchange</a> ·
          <a href="#/faq" style="text-decoration:underline">FAQ</a></p>
      </div>
    </div>
    ${colorNote}
  </div></section>`;
}

/* ---------- Cart ---------- */
const cartCount = () => cart.reduce((n, i) => n + i.qty, 0);
const cartTotal = () => cart.reduce((n, i) => n + i.qty * S.price, 0);
function updateCartCount() { $("#cart-count").textContent = cartCount(); }
/* Flying-thumbnail animation into the cart button, then the
   sliding cart opens. Transform/opacity only; skipped entirely
   for reduced-motion. Never delays the checkout page itself. */
function flyToCart(sourceBtn, color, done) {
  const cartBtn = $("#cart-open");
  if (reducedMotion() || !sourceBtn || !cartBtn || typeof sourceBtn.animate !== "function") return done();
  const scope = sourceBtn.closest(".card,.showcase,.product-grid") || document;
  const img = scope.querySelector(
    ".show-slide[data-pos='0'] img, .carousel .slide:not([hidden]), .card img, img");
  if (!img) return done();
  const from = img.getBoundingClientRect(), to = cartBtn.getBoundingClientRect();
  if (!from.width || !to.width) return done();
  const clone = document.createElement("img");
  clone.src = img.currentSrc || img.src || color.images[0];
  clone.alt = ""; clone.className = "fly-thumb";
  const w = Math.min(150, from.width), h = w * 1.25;
  Object.assign(clone.style, {
    left: `${from.left + from.width / 2 - w / 2}px`,
    top: `${from.top + Math.min(from.height / 2, 190) - h / 2}px`,
    width: `${w}px`, height: `${h}px`
  });
  document.body.appendChild(clone);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + Math.min(from.height / 2, 190));
  const anim = clone.animate([
    { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1, borderRadius: "16px" },
    { transform: `translate(${dx * 0.55}px,${dy - 70}px) scale(.55) rotate(-5deg)`, opacity: .95, offset: .55 },
    { transform: `translate(${dx}px,${dy}px) scale(.12) rotate(4deg)`, opacity: .35, borderRadius: "999px" }
  ], { duration: 680, easing: "cubic-bezier(.22,1,.36,1)" });
  let finished = false;
  const finish = () => { if (!finished) { finished = true; clone.remove(); done(); } };
  anim.onfinish = finish; anim.oncancel = finish;
  setTimeout(finish, 900); /* safety: cart always opens */
}
function addToCart(colorId, qty = 1, sourceBtn = null, sizeOverride = null) {
  const size = sizeOverride ?? selectedSize;
  const line = cart.find((i) => i.colorId === colorId && i.size === size);
  if (line) line.qty += qty; else cart.push({ colorId, size, qty });
  save(LS.cart, cart); updateCartCount(); renderDrawer();
  if (sourceBtn) { sourceBtn.classList.remove("btn-added"); void sourceBtn.offsetWidth; sourceBtn.classList.add("btn-added"); }
  flyToCart(sourceBtn, colorById(colorId), () => {
    const btn = $("#cart-open"); btn.classList.remove("cart-bump"); void btn.offsetWidth; btn.classList.add("cart-bump");
    openDrawer();
  });
  toast(`Added: ${S.productName} (${colorById(colorId).name}, size ${size})`);
}
function cartLinesHtml() {
  if (!cart.length) return `<p class="dim">Your cart is empty.</p>
    <a class="btn btn-tan" href="#/shop">Shop Now</a>`;
  return cart.map((i, idx) => { const c = colorById(i.colorId); return `
    <div class="cart-line">
      <img src="${esc(c.images[0])}" alt="${esc(c.name)}">
      <div style="flex:1">
        <strong>${esc(S.productName)}</strong><br>
        <span class="dim">${esc(c.name)} · Size ${i.size}</span><br>
        <span class="qty" style="margin-top:8px;padding:3px 10px">
          <button type="button" data-line-qty="${idx}" data-delta="-1">−</button>${i.qty}
          <button type="button" data-line-qty="${idx}" data-delta="1">+</button></span>
        <button type="button" data-line-remove="${idx}" style="border:0;background:none;color:#B42318;font-weight:800;margin-left:8px">Remove</button>
      </div>
      <strong>${money(S.price * i.qty)}</strong>
    </div>`; }).join("");
}
const summaryThumb = (colorId, name) => {
  const c = colorById(colorId);
  return c && c.images && c.images[0]
    ? `<img class="summary-thumb" src="${esc(c.images[0])}" alt="${esc(name || c.name)}">` : "";
};
const summaryHtml = () => `
  <div class="summary-row"><span>Subtotal</span><span>${money(cartTotal())}</span></div>
  <div class="summary-row"><span>Delivery</span><span style="color:#146C38">FREE (included)</span></div>
  <div class="summary-row summary-total"><span>Total</span><span>${money(cartTotal())}</span></div>`;
function renderDrawer() {
  $("#drawer-body").innerHTML = cartLinesHtml() + (cart.length ? `
    <div style="margin-top:18px">${summaryHtml()}</div>
    <a class="btn btn-tan btn-block" style="margin-top:18px" href="#/checkout">Checkout</a>
    <a class="btn btn-navy btn-block" style="margin-top:10px" href="#/cart">View Cart</a>` : "");
}
function openDrawer() {
  renderDrawer();
  const d = $("#cart-drawer"); d.classList.remove("closing"); d.hidden = false;
  $("#drawer-backdrop").hidden = false;
}
function closeDrawer(immediate = false) {
  const d = $("#cart-drawer"), backdrop = $("#drawer-backdrop");
  if (immediate || reducedMotion() || d.hidden) {
    d.hidden = true; backdrop.hidden = true; d.classList.remove("closing"); return;
  }
  d.classList.add("closing");
  setTimeout(() => { d.hidden = true; backdrop.hidden = true; d.classList.remove("closing"); }, 280);
}
function pageCart() {
  return `<section class="section"><div class="wrap">
    ${heading("Your Cart")}
    <div class="two-col" style="margin-top:30px">
      <div class="form-card">${cartLinesHtml()}</div>
      <div class="form-card"><h3 style="margin-bottom:12px">Order Summary</h3>${summaryHtml()}
        <p class="dim" style="line-height:1.6">Free delivery all over Pakistan — included in the final price.
        Advance payment or Cash on Delivery (COD). Returns &amp; exchange within 7 days.</p>
        ${cart.length ? `<a class="btn btn-tan btn-block" href="#/checkout">Proceed to Checkout</a>` : ""}
        <a class="btn btn-navy btn-block" style="margin-top:10px" href="#/shop">Continue Shopping</a>
      </div>
    </div></div></section>`;
}

/* ---------- Checkout / confirmation / tracking ---------- */
function pageCheckout() {
  if (!cart.length) return `<section class="section"><div class="wrap center">
    ${heading("Checkout", "Your cart is empty. Add a pair of jeans first.", true)}
    <p style="margin-top:24px"><a class="btn btn-tan" href="#/shop">Shop Now</a></p></div></section>`;
  return `<section class="section"><div class="wrap">
    ${heading("Checkout", "Enter your details. We will contact you to confirm your order.")}
    <form id="checkout-form" class="two-col" style="margin-top:30px" novalidate>
      <div class="form-card">
        <div id="checkout-error"></div>
        <label class="field">Full name *<input name="name" required autocomplete="name" placeholder="Your name"></label>
        <label class="field">Phone / WhatsApp number *<input name="phone" required autocomplete="tel" inputmode="tel" placeholder="03xx xxxxxxx"></label>
        <label class="field">City *<input name="city" required placeholder="Your city"></label>
        <label class="field">Complete address *<textarea name="address" required rows="3" placeholder="House, street, area"></textarea></label>
        <p class="picker-label">Payment method</p>
        <label class="radio-card"><input type="radio" name="payment" value="COD" checked>
          <span>Cash on Delivery (COD)<br><span class="dim">Pay when your order arrives.</span></span></label>
        <label class="radio-card"><input type="radio" name="payment" value="Advance">
          <span>Advance payment — Allied Bank<br><span class="dim">${esc(S.advanceNote)}</span></span></label>
        <p class="dim" style="font-size:13px">By placing an order you agree to our
          <a href="#/shipping" style="text-decoration:underline">Shipping</a>,
          <a href="#/returns" style="text-decoration:underline">Returns &amp; Exchange</a> and
          <a href="#/privacy" style="text-decoration:underline">Privacy</a> policies.</p>
      </div>
      <div class="form-card"><h3 style="margin-bottom:12px">Your Order</h3>
        ${cart.map((i) => `<div class="summary-row summary-item">${summaryThumb(i.colorId)}<span>${esc(colorById(i.colorId).name)} · Size ${i.size} × ${i.qty}</span><span>${money(S.price * i.qty)}</span></div>`).join("")}
        ${summaryHtml()}
        <button class="btn btn-tan btn-block" style="margin-top:18px" type="submit">Place Order · ${money(cartTotal())}</button>
        <a class="btn btn-denim btn-block" style="margin-top:10px" target="_blank" rel="noopener noreferrer" data-wa
           href="${waLink(`Assalamualaikum! I want to order: ${cart.map((i) => `${S.productName} ${colorById(i.colorId).name} size ${i.size} x${i.qty}`).join(", ")} — Total ${money(cartTotal())}`)}">Order on WhatsApp instead</a>
      </div>
    </form></div></section>`;
}
function placeOrder(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const error = (msg) => { $("#checkout-error").innerHTML = `<p class="error">${msg}</p>`; window.scrollTo({ top: 0, behavior: "smooth" }); };
  if (!data.name?.trim()) return error("Please enter your full name.");
  if (!data.phone || data.phone.replace(/[^0-9]/g, "").length < 10) return error("Please enter a valid phone / WhatsApp number.");
  if (!data.city?.trim()) return error("Please enter your city.");
  if (!data.address?.trim()) return error("Please enter your complete address.");
  const order = {
    id: "DC-" + Date.now().toString().slice(-6),
    date: new Date().toISOString(), status: "Order received",
    name: data.name.trim(), phone: data.phone.trim(), city: data.city.trim(),
    address: data.address.trim(), payment: data.payment,
    items: cart.map((i) => ({ ...i, colorName: colorById(i.colorId).name, price: S.price })),
    total: cartTotal()
  };
  orders.unshift(order); save(LS.orders, orders);
  cart = []; save(LS.cart, cart); updateCartCount();
  lastOrder = order;
  location.hash = "#/confirmed";
}
function pageConfirmed() {
  if (!lastOrder) return pageHome();
  const o = lastOrder;
  return `<section class="section"><div class="wrap" style="max-width:720px">
    <div class="form-card center">
      <div class="success-icon">✓</div>
      <h2>Order Confirmed!</h2>
      <p class="dim" style="line-height:1.65">Thank you, ${esc(o.name)}. Your order number is
        <strong style="color:var(--navy)">${esc(o.id)}</strong>.<br>
        We will contact you on ${esc(o.phone)} to confirm. ${esc(S.deliveryTime)}</p>
      <div style="text-align:left;margin:20px 0">
        ${o.items.map((i) => `<div class="summary-row summary-item">${summaryThumb(i.colorId, i.colorName)}<span>${esc(S.productName)} — ${esc(i.colorName)} · Size ${i.size} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
        <div class="summary-row"><span>Delivery</span><span style="color:#146C38">FREE</span></div>
        <div class="summary-row"><span>Payment</span><span>${o.payment === "COD" ? "Cash on Delivery" : "Advance (Allied Bank)"}</span></div>
        <div class="summary-row summary-total"><span>Total</span><span>${money(o.total)}</span></div>
      </div>
      ${o.payment === "Advance" ? `<p class="note" style="text-align:left">${esc(S.advanceNote)}</p>` : ""}
      <p style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:24px">
        <a class="btn btn-tan" href="#/track/${esc(o.id)}">Track order ${esc(o.id)}</a>
        <a class="btn btn-denim" target="_blank" rel="noopener noreferrer" data-wa
           href="${waLink(`Assalamualaikum! I just placed order ${o.id} (${money(o.total)}).`)}">WhatsApp us</a>
        <a class="btn btn-navy" href="#/shop">Continue Shopping</a></p>
    </div></div></section>`;
}
function pageTrack(prefillId = "") {
  return `<section class="section"><div class="wrap" style="max-width:720px">
    ${heading("Track Your Order", "Enter your order number and the phone number you used at checkout.", true)}
    <form id="track-form" class="form-card" style="margin-top:30px">
      <label class="field">Order number<input name="id" required placeholder="DC-123456" value="${esc(prefillId)}"></label>
      <label class="field">Phone number<input name="phone" required inputmode="tel" placeholder="03xx xxxxxxx"></label>
      <button class="btn btn-tan btn-block" type="submit">Track my order</button>
      <div id="track-result" style="margin-top:18px"></div>
    </form></div></section>`;
}
function trackOrder(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const digits = (p) => String(p).replace(/[^0-9]/g, "").slice(-10);
  const o = orders.find((x) => x.id.toLowerCase() === data.id.trim().toLowerCase()
    && digits(x.phone) === digits(data.phone));
  $("#track-result").innerHTML = o ? `
    <div class="info-card" style="margin-top:0">
      <h3>Order ${esc(o.id)} — ${esc(o.status)}</h3>
      <p class="dim">Placed ${new Date(o.date).toLocaleString()} · ${esc(o.city)} ·
      ${o.payment === "COD" ? "Cash on Delivery" : "Advance payment"} · Total ${money(o.total)}</p>
      ${o.items.map((i) => `<div class="summary-row summary-item">${summaryThumb(i.colorId, i.colorName)}<span>${esc(i.colorName)} · Size ${i.size} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
      <p class="dim">${esc(S.deliveryTime)}</p>
      <a class="btn btn-denim btn-sm" target="_blank" rel="noopener noreferrer" data-wa href="${waLink(`Assalamualaikum! I want an update on order ${o.id}.`)}">Ask on WhatsApp</a>
    </div>`
    : `<p class="error">Order not found. Check the order number and phone number, or ask us on
       <a href="${waLink()}" target="_blank" rel="noopener noreferrer" data-wa style="text-decoration:underline">WhatsApp</a>.</p>`;
}

/* ---------- Info pages ---------- */
const infoPage = (title, sub, body) => `<section class="section"><div class="wrap" style="max-width:860px">
  ${heading(title, sub)}${body}</div></section>`;
const contactButtons = () => `<p style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px">
  <a class="btn btn-denim" href="${waLink()}" target="_blank" rel="noopener noreferrer" data-wa>WhatsApp: ${esc(S.whatsapp)}</a>
  <a class="btn btn-navy" href="mailto:${esc(S.email)}">${esc(S.email)}</a></p>`;

function pageSizeGuide() {
  return infoPage("Size Guide",
    `${S.productName} are available in sizes ${S.sizes.join(", ")}. The elastic waist and drawstring let you adjust the fit at the waist.`,
    `<div class="info-card"><h3>Measurements (inches)</h3>
      <p class="dim">Waist and length are in inches. If you are between sizes, message us on WhatsApp and we will guide you.</p>
      <table><tr><th>Size</th><th>Waist</th><th>Length</th></tr>
      ${S.measurements.map((m) => `<tr><td><strong>${m.size}</strong></td><td>${esc(m.waist)}</td><td>${esc(m.length)}</td></tr>`).join("")}
      </table></div>
     <div class="info-card"><h3>Not sure about your size?</h3>
      <p>Tell us the size you usually wear on WhatsApp and we will guide you.
      If the size is not right, returns and exchange are available within 7 days.</p>${contactButtons()}</div>`);
}
function pageAbout() {
  return `<section class="section"><div class="wrap" style="max-width:900px">
    <div class="center reveal"><span class="logo-plate logo-plate-lg">${animatedLogo(560)}</span></div>
    <div style="margin-top:34px">${heading("About DENOVA CULT", "", true)}</div>
    <div class="info-card"><p>DENOVA CULT is a Pakistani denim brand. We manufacture our own
      ${esc(S.productName)} — with elastic waist, drawstring and side pockets — and sell them
      directly to you online, all over Pakistan.</p>
      <p>Price: <strong>${money(S.price)}</strong> with free delivery included. Sizes ${S.sizes.join(", ")}.
      Payment by Cash on Delivery or advance payment through Allied Bank.
      Returns and exchange within 7 days.</p>${contactButtons()}</div>
    <div class="grid grid-about">${S.colors.slice(0, 3).map((c) =>
      `<div class="card reveal"><img class="about-photo" src="${esc(c.images[0])}" alt="${esc(S.productName)} in ${esc(c.name)}" loading="lazy"></div>`).join("")}
    </div></div></section>`;
}
function pageContact() {
  return infoPage("Contact", "Questions about colors, sizes, your order or exchange? Message us — we are happy to help.",
    `<div class="info-card"><h3>WhatsApp</h3><p class="dim">Fastest way to reach us.</p>
       <a class="btn btn-denim" href="${waLink()}" target="_blank" rel="noopener noreferrer" data-wa>${esc(S.whatsapp)}</a></div>
     <div class="info-card"><h3>Email</h3>
       <a class="btn btn-navy" href="mailto:${esc(S.email)}">${esc(S.email)}</a></div>
     <div class="info-card"><h3>Track your order</h3>
       <p class="dim">Use your order number and phone number, or message us on WhatsApp with your order number.</p>
       <a class="btn btn-tan" href="#/track">Track your order</a></div>`);
}
function pageFaq() {
  const faqs = [
    ["How much are the jeans?", `${S.productName} are ${money(S.price)} per pair. Delivery is free all over Pakistan because the delivery cost is included in the final price.`],
    ["What sizes are available?", `Sizes ${S.sizes.join(", ")}. The elastic waist and drawstring help you adjust the fit. See the Size Guide or ask us on WhatsApp if you are unsure.`],
    ["Which colors are available?", "All available blue shades are shown in the Shop with their stock status. Choose your shade there, or message us on WhatsApp if you need help choosing."],
    ["How do I pay?", `Cash on Delivery (COD), or advance payment via Allied Bank. ${S.advanceNote}`],
    ["How long does delivery take?", S.deliveryTime],
    ["How do I track my order?", "Use the Track Order page with your order number and phone number, or ask us on WhatsApp."],
    ["Can I return or exchange?", `Yes — ${S.returnsNote}`],
    ["Are the product images real photos?", "Yes — the photos show the actual Denim Baggy Jeans with elastic waist, drawstring and side pockets, exactly as they look."]
  ];
  return infoPage("FAQ", "Common questions about ordering from DENOVA CULT.",
    faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("") + contactButtons);
}
function pagePrivacy() {
  return infoPage("Privacy Policy", "How DENOVA CULT handles the information you share when you order.",
    `<div class="info-card"><h3>What we collect</h3>
      <p>When you place an order we collect your name, phone / WhatsApp number, city and delivery
      address, along with the color, size and quantity you ordered and your chosen payment method.</p></div>
     <div class="info-card"><h3>How we use it</h3>
      <p>We use this information only to confirm, deliver and support your order — including
      contacting you about your order, delivery, payment, returns or exchange, and letting you
      track your order with your order number and phone number.</p></div>
     <div class="info-card"><h3>Your choices</h3>
      <p>To ask about, correct or remove your information, contact us on WhatsApp at ${esc(S.whatsapp)}
      or email ${esc(S.email)}.</p></div>`);
}
function pageShipping() {
  return infoPage("Shipping Policy", "Delivery information for orders from DENOVA CULT.",
    `<div class="info-card"><h3>Free delivery — all over Pakistan</h3>
      <p>${esc(S.deliveryNote)} There are no separate delivery charges.</p></div>
     <div class="info-card"><h3>Delivery time</h3><p>${esc(S.deliveryTime)}</p>
      <p class="dim">We contact you to confirm your order before dispatch. Please keep your phone available.</p></div>
     <div class="info-card"><h3>Track your order</h3>
      <p class="dim">Track with your order number and phone number.</p>
      <a class="btn btn-tan" href="#/track">Track order</a></div>`);
}
function pageReturns() {
  return infoPage("Returns & Exchange Policy", "Returns and exchange are available within 7 days.",
    `<div class="info-card"><h3>7-day returns &amp; exchange</h3><p>${esc(S.returnsNote)}</p></div>
     <div class="info-card"><h3>How to return or exchange</h3><ol style="line-height:2">
      <li>Message us on WhatsApp at ${esc(S.whatsapp)} or email ${esc(S.email)}.</li>
      <li>Share your order number and whether you want a return or an exchange (for example, another size or color).</li>
      <li>We will confirm the return / exchange steps with you.</li></ol>${contactButtons()}</div>`);
}

/* ---------- Admin panel (owner edit mode) ----------
   Changes save in this browser (localStorage). For permanent
   changes in the code files, edit js/data.js in VS Code. */
function pageAdmin() {
  const field = (label, name, value, type = "text") =>
    `<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}"></label>`;
  return `<section class="section"><div class="wrap">
    ${heading("Admin Panel", "Change price, colors, stock, photos, video, measurements and order status. Saved in this browser. For permanent code changes, edit js/data.js.")}
    <p class="note"><strong>Owner check (customers do not see this):</strong> before publishing,
      verify the color names &amp; stock quantities, the size measurements, and add your Allied Bank
      account details to the advance-payment instructions below when you are ready to share them.</p>
    <form id="admin-form">
    <div class="admin-grid">
      <div class="form-card"><h3 style="margin-bottom:16px">Product &amp; price</h3>
        ${field("Product name", "productName", S.productName)}
        ${field("Price (Rs.)", "price", S.price, "number")}
        <label class="field">Description<textarea name="productDescription" rows="3">${esc(S.productDescription)}</textarea></label>
        ${field("Sizes (comma separated)", "sizes", S.sizes.join(", "))}
      </div>
      <div class="form-card"><h3 style="margin-bottom:16px">Brand &amp; contact</h3>
        ${field("WhatsApp number", "whatsapp", S.whatsapp)}
        ${field("Email", "email", S.email)}
        ${field("Tagline", "tagline", S.tagline)}
      </div>
      <div class="form-card"><h3 style="margin-bottom:16px">Delivery, payment &amp; returns</h3>
        <label class="field">Delivery note<textarea name="deliveryNote" rows="2">${esc(S.deliveryNote)}</textarea></label>
        ${field("Delivery time", "deliveryTime", S.deliveryTime)}
        <label class="field">Advance payment instructions<textarea name="advanceNote" rows="3">${esc(S.advanceNote)}</textarea></label>
        <label class="field">Returns &amp; exchange<textarea name="returnsNote" rows="3">${esc(S.returnsNote)}</textarea></label>
      </div>
      <div class="form-card"><h3 style="margin-bottom:16px">Size measurements (inches)</h3>
        ${S.measurements.map((m, i) => `
          <div style="display:grid;grid-template-columns:64px 1fr 1fr;gap:10px">
            ${field("Size", `m-size-${i}`, m.size, "number")}
            ${field("Waist", `m-waist-${i}`, m.waist)}
            ${field("Length", `m-length-${i}`, m.length)}
          </div>`).join("")}
      </div>
    </div>

    <h3 style="margin:36px 0 6px;font-size:24px">Colors, stock, photos &amp; video</h3>
    <div class="admin-grid">
      ${S.colors.map((c, i) => `<div class="form-card">
        <img class="admin-photo" src="${esc(c.images[0])}" alt="${esc(c.name)}">
        <div class="admin-thumbs">${(c.images || []).map((src, k) =>
          `<span class="admin-thumb"><img src="${esc(src)}" alt="${esc(c.name)} photo ${k + 1}" title="Photo ${k + 1}">${
            c.images.length > 1 ? `<button type="button" class="admin-thumb-x" data-remove-photo="${i}:${k}"
              title="Remove this photo" aria-label="Remove photo ${k + 1}">×</button>` : ""}</span>`).join("")}
          ${c.video ? `<span class="admin-video-tag">▶ Video added</span>
            <button type="button" class="btn btn-white btn-sm" style="border:2px solid var(--border)"
              data-remove-video="${i}">Remove video</button>` : ""}</div>
        <div style="height:14px"></div>
        ${field("Color name", `c-name-${i}`, c.name)}
        ${field("Stock (0 = out of stock)", `c-stock-${i}`, c.stock, "number")}
        <label class="field">Replace main photo (bari phone photo bhi chalegi)
          <input type="file" accept="image/*" data-upload-photo="${i}">
          <span class="upload-status" data-upload-status aria-live="polite"></span></label>
        <label class="field">Add extra photo (ek se zyada bhi select kar sakte hain)
          <input type="file" accept="image/*" multiple data-upload-extra="${i}">
          <span class="upload-status" data-upload-status aria-live="polite"></span></label>
        <label class="field">Product video ${c.video ? "(video added ✓)" : "(no video)"}
          <input type="file" accept="video/*" data-upload-video="${i}">
          <span class="upload-status" data-upload-status aria-live="polite"></span></label>
        <p class="dim" style="font-size:12px;margin:0">Photo size ki tension nahi: bari camera photo
          automatically resize + compress ho kar save hoti hai — quality achi rehti hai, photo crop
          nahi hoti. Uploads is browser mein save hote hain. Video ke liye choti clip (lagbhag 3 MB
          tak) browser mein save hoti hai; bari video assets/video/ folder mein rakh kar us ka path
          js/data.js mein likhein.</p>
      </div>`).join("")}
    </div>

    <p style="display:flex;gap:12px;flex-wrap:wrap;margin-top:30px">
      <button class="btn btn-tan" type="submit">Save changes</button>
      <button class="btn btn-navy" type="button" id="admin-reset">Reset to data.js defaults</button>
      <a class="btn btn-white" style="border:2px solid var(--border)" href="#/home">View website</a></p>
    </form>

    <h3 style="margin:40px 0 14px;font-size:24px">Orders (${orders.length})</h3>
    ${orders.length ? orders.map((o, i) => `<div class="order-row">
        <strong>${esc(o.id)}</strong> · ${new Date(o.date).toLocaleString()} · ${money(o.total)} ·
        ${o.payment === "COD" ? "COD" : "Advance"}<br>
        ${esc(o.name)} · ${esc(o.phone)} · ${esc(o.city)} · ${esc(o.address)}<br>
        <span class="dim">${o.items.map((it) => `${esc(it.colorName)} size ${it.size} ×${it.qty}`).join(", ")}</span><br>
        <label style="font-weight:800;font-size:13px">Status (customer sees this in Track Order)
          <select data-order-status="${i}" style="margin-left:8px;padding:8px;border-radius:10px;border:2px solid var(--border);font:inherit;font-weight:700">
            ${["Order received", "Confirmed", "Dispatched", "Delivered", "Cancelled"]
              .map((st) => `<option ${st === o.status ? "selected" : ""}>${st}</option>`).join("")}
          </select></label>
        <a class="btn btn-denim btn-sm" style="margin-left:10px" target="_blank" rel="noopener noreferrer" data-wa
           href="https://wa.me/${o.phone.replace(/[^0-9]/g, "")}">WhatsApp customer</a>
      </div>`).join("")
      : `<p class="dim">No orders yet in this browser. Place a test order from Checkout to see it here.</p>`}
  </div></section>`;
}
function saveAdmin(form) {
  const d = Object.fromEntries(new FormData(form).entries());
  S.productName = d.productName.trim() || S.productName;
  S.price = Math.max(0, Number(d.price) || S.price);
  S.productDescription = d.productDescription;
  S.sizes = d.sizes.split(",").map((x) => Number(x.trim())).filter(Boolean);
  S.whatsapp = d.whatsapp; S.email = d.email; S.tagline = d.tagline;
  S.deliveryNote = d.deliveryNote; S.deliveryTime = d.deliveryTime;
  S.advanceNote = d.advanceNote; S.returnsNote = d.returnsNote;
  S.measurements = S.measurements.map((m, i) => ({
    size: Number(d[`m-size-${i}`]) || m.size,
    waist: d[`m-waist-${i}`], length: d[`m-length-${i}`]
  }));
  S.colors = S.colors.map((c, i) => ({
    ...c, name: d[`c-name-${i}`].trim() || c.name,
    stock: Math.max(0, Number(d[`c-stock-${i}`]) || 0)
  }));
  try { save(LS.settings, S); toast("Admin changes saved ✓"); }
  catch { toast("Save nahi ho saka — browser storage full hai. Kuch purani extra photos (× button se) remove karke dobara try karein.", 7000); }
  render();
}

/* ---------- Admin uploads: auto resize + compress ----------
   Phone/camera photos are often 5–15 MB, but browser storage
   (localStorage) is only ~5 MB in TOTAL — saving the raw photo
   failed with "too large". So every uploaded photo is now
   resized in the browser BEFORE saving: max 1600px longest
   side, aspect ratio kept, never cropped, colors untouched,
   good JPEG quality (transparent PNG/logo-style images keep
   their transparency as WebP). If storage is still tight it
   automatically tries a smaller copy, and a failed save rolls
   back instead of leaving a huge photo stuck in memory. */
const fmtKB = (bytes) => bytes >= 1048576
  ? (bytes / 1048576).toFixed(1) + " MB"
  : Math.max(1, Math.round(bytes / 1024)) + " KB";
const dataUrlBytes = (u) => Math.round((u.length - u.indexOf(",") - 1) * 3 / 4);
function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("read-failed"));
    reader.readAsDataURL(file);
  });
}
async function decodePhoto(src) { /* File/Blob or data-URL string */
  if (typeof src !== "string" && typeof createImageBitmap === "function") {
    /* imageOrientation: phone photos come out the right way up */
    for (const opts of [{ imageOrientation: "from-image" }, undefined]) {
      try {
        const bmp = await createImageBitmap(src, opts);
        return { source: bmp, width: bmp.width, height: bmp.height,
                 close: () => { if (bmp.close) bmp.close(); } };
      } catch { /* try next route */ }
    }
  }
  const url = typeof src === "string" ? src : URL.createObjectURL(src);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("decode-failed"));
      i.src = url;
    });
    return { source: img, width: img.naturalWidth, height: img.naturalHeight,
             close: () => { if (url !== src) URL.revokeObjectURL(url); } };
  } catch (e) {
    if (url !== src) URL.revokeObjectURL(url);
    throw e;
  }
}
function canvasHasAlpha(ctx, w, h) {
  try {
    const d = ctx.getImageData(0, 0, w, h).data;
    for (let p = 3; p < d.length; p += 4 * 17) if (d[p] < 250) return true;
  } catch { /* tainted/unsupported: treat as opaque */ }
  return false;
}
async function compressPhoto(src, meta = {}) {
  const maxSide = meta.maxSide || 1600;
  const targetChars = meta.targetChars || 850000; /* ~640 KB file */
  const dec = await decodePhoto(src);
  try {
    if (!dec.width || !dec.height) throw new Error("decode-failed");
    const draw = (side, flattenWhite) => {
      const scale = Math.min(1, side / Math.max(dec.width, dec.height));
      const w = Math.max(1, Math.round(dec.width * scale));
      const h = Math.max(1, Math.round(dec.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (flattenWhite) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
      ctx.imageSmoothingEnabled = true;
      if ("imageSmoothingQuality" in ctx) ctx.imageSmoothingQuality = "high";
      ctx.drawImage(dec.source, 0, 0, w, h); /* full photo, no crop */
      return { canvas, ctx, w, h };
    };
    let alpha = false;
    if (meta.type !== "image/jpeg") {
      const probe = draw(Math.min(maxSide, 800), false);
      alpha = canvasHasAlpha(probe.ctx, probe.w, probe.h);
    }
    /* Gentle steps: best quality first, smaller only if needed */
    const steps = alpha
      ? [[1, "image/webp", 0.9], [0.875, "image/webp", 0.85],
         [0.75, "image/webp", 0.8], [0.625, "image/webp", 0.75],
         [0.75, "image/jpeg", 0.8], [0.625, "image/jpeg", 0.7]]
      : [[1, "image/jpeg", 0.86], [1, "image/jpeg", 0.76],
         [0.875, "image/jpeg", 0.72], [0.75, "image/jpeg", 0.68],
         [0.625, "image/jpeg", 0.62]];
    let best = null;
    for (const [factor, type, quality] of steps) {
      const { canvas } = draw(Math.round(maxSide * factor), type === "image/jpeg");
      const url = canvas.toDataURL(type, quality);
      /* Browser without WebP encoding returns PNG instead:
         accept it only if small, else fall through to JPEG */
      if (type === "image/webp" && !url.startsWith("data:image/webp")) {
        if (url.length <= targetChars) { best = url; break; }
        continue;
      }
      if (!best || url.length < best.length) best = url;
      if (url.length <= targetChars) break;
    }
    /* Already-small optimized photo: keep the original as-is */
    if (typeof src !== "string" && meta.size && meta.size <= 600000 &&
        meta.size < dataUrlBytes(best) &&
        /^image\/(jpeg|png|webp)$/.test(meta.type || "")) {
      const orig = await readAsDataURL(src);
      if (orig.length < best.length) best = orig;
    }
    return best;
  } finally { dec.close(); }
}
/* apply(src) must return an undo() so a failed save rolls back */
async function handleUpload(input, apply, kind = "photo") {
  const files = [...(input.files || [])];
  if (!files.length) return;
  const status = input.parentElement?.querySelector?.("[data-upload-status]");
  const say = (msg, ok) => {
    if (status) {
      status.textContent = msg;
      status.className = "upload-status" + (ok === true ? " ok" : ok === false ? " err" : "");
    }
  };
  input.disabled = true;
  let saved = 0, lastInfo = "";
  try {
    for (let n = 0; n < files.length; n++) {
      const file = files[n];
      const label = files.length > 1 ? `Photo ${n + 1}/${files.length}: ` : "";
      try {
        let src;
        if (kind === "video") {
          if (file.size > 3200000) throw new Error("video-too-large");
          say("Video save ho rahi hai… please wait");
          src = await readAsDataURL(file);
        } else {
          say(`${label}Photo compress ho rahi hai… please wait`);
          toast("Photo compress ho rahi hai… please wait", 6000);
          src = await compressPhoto(file, { type: file.type, size: file.size });
        }
        let undo = apply(src);
        try { save(LS.settings, S); }
        catch {
          if (kind === "video") { undo(); throw new Error("storage-full"); }
          /* Storage tight: automatically retry with a smaller copy */
          say(`${label}Storage kam hai, photo aur choti kar ke dobara try kar raha hoon…`);
          const smaller = await compressPhoto(file,
            { type: file.type, size: file.size, maxSide: 1100, targetChars: 360000 });
          undo(); undo = apply(smaller); src = smaller;
          try { save(LS.settings, S); }
          catch { undo(); throw new Error("storage-full"); }
        }
        saved++;
        lastInfo = kind === "video" ? "Video save ho gayi ✓"
          : `Photo save ho gayi ✓ (${fmtKB(file.size)} → ${fmtKB(dataUrlBytes(src))} auto-compress)`;
        say(lastInfo, true);
      } catch (err) {
        const msg = err.message === "storage-full"
          ? "Browser storage full hai. Kuch purani extra photos (photo par × button se) remove karke dobara try karein."
          : err.message === "video-too-large"
          ? `Video bohot bari hai (${fmtKB(file.size)}). Browser mein sirf choti video (lagbhag 3 MB tak) save hoti hai — bari video assets/video/ folder mein rakh kar path js/data.js mein likhein.`
          : "Ye photo open nahi ho saki. JPG ya PNG photo try karein (HEIC photo pehle JPG mein convert kar lein).";
        say(msg, false);
        toast(msg, 7000);
        if (err.message === "storage-full") break;
      }
    }
  } finally { input.disabled = false; input.value = ""; }
  if (saved) {
    toast(files.length > 1 ? `${saved} photo(s) save ho gayi ✓` : lastInfo, 6000);
    render();
  }
}
/* Photos uploaded before this fix may be huge in storage and
   block new uploads — shrink them once, automatically. */
async function shrinkStoredPhotos() {
  let changed = false;
  for (const c of S.colors || [])
    for (let k = 0; k < (c.images || []).length; k++) {
      const src = c.images[k];
      if (typeof src !== "string" || !src.startsWith("data:image/") ||
          src.length <= 950000) continue;
      try {
        const type = (src.match(/^data:([^;]+)/) || [])[1] || "image/jpeg";
        const smaller = await compressPhoto(src, { type, size: dataUrlBytes(src) });
        if (smaller.length < src.length && c.images[k] === src) {
          c.images[k] = smaller; changed = true;
        }
      } catch { /* leave it; upload retry still protects saves */ }
    }
  if (changed) {
    try {
      save(LS.settings, S);
      toast("Purani bari photos auto-compress ho gayi hain — ab nayi photos ke liye jagah hai ✓", 6000);
    } catch { /* next upload will retry smaller / explain */ }
  }
}

/* ---------- Router + events ---------- */
function toast(msg, ms = 3200) {
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.hidden = true; }, ms);
}
function revealOnScroll() {
  const els = document.querySelectorAll(".reveal");
  if (reducedMotion() || typeof IntersectionObserver !== "function") {
    els.forEach((el) => el.classList.add("is-visible")); return;
  }
  const io = new IntersectionObserver((entries) =>
    entries.forEach((e) => { if (e.isIntersecting) {
      e.target.classList.add("is-visible"); io.unobserve(e.target);
      setTimeout(() => { e.target.style.transitionDelay = ""; }, 950);
    } }),
    { threshold: 0.08 });
  /* Gentle stagger for cards in a row; capped so nothing feels slow */
  els.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 60}ms`; io.observe(el); });
  /* Safety: anything already on/near screen must become visible
     even if the observer misses it (e.g. very tall cards). */
  setTimeout(() => els.forEach((el) => {
    const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    if (!r || r.top < (window.innerHeight || 900) * 1.6) el.classList.add("is-visible");
  }), 900);
}
function render() {
  const parts = (location.hash.replace(/^#\//, "") || "home").split("/");
  const page = parts[0] || "home";
  const pages = {
    home: pageHome, shop: pageShop, product: () => pageProduct(parts[1]),
    cart: pageCart, checkout: pageCheckout, confirmed: pageConfirmed,
    track: () => pageTrack(parts[1] || ""), "size-guide": pageSizeGuide,
    about: pageAbout, contact: pageContact, faq: pageFaq,
    privacy: pagePrivacy, shipping: pageShipping, returns: pageReturns, admin: pageAdmin
  };
  closeDrawer(true);
  document.body.classList.toggle("is-home", page === "home" || !pages[page]);
  renderChrome(page);
  $("#app").innerHTML = (pages[page] || pageHome)();
  window.scrollTo({ top: 0 });
  revealOnScroll();
  initShowcase();
}
window.addEventListener("hashchange", render);

document.addEventListener("click", (e) => {
  /* Every WhatsApp button opens the chat, never dead */
  const wa = e.target.closest('a[href*="wa.me/"]');
  if (wa) { e.preventDefault(); openWhatsApp(wa.href); return; }
  /* Showcase hero: arrows / dots / side slides (center opens product) */
  const showBox = e.target.closest("[data-showcase]");
  if (showBox) {
    const idx = Number(showBox.dataset.index);
    const pause = () => { if (showBox._pauseAuto) showBox._pauseAuto(); };
    const pauseBtn = e.target.closest("[data-show-pause]");
    if (pauseBtn) {
      const nowPaused = showBox.dataset.userPaused !== "1";
      showBox.dataset.userPaused = nowPaused ? "1" : "0";
      pauseBtn.textContent = nowPaused ? "▶" : "❚❚";
      pauseBtn.setAttribute("aria-pressed", String(nowPaused));
      pauseBtn.setAttribute("aria-label", nowPaused ? "Play color showcase" : "Pause color showcase");
      if (nowPaused) clearInterval(showcaseTimer);
      else if (showBox._startAuto) showBox._startAuto();
      return;
    }
    if (e.target.closest("[data-show-prev]")) { pause(); return showcaseGo(showBox, idx - 1); }
    if (e.target.closest("[data-show-next]")) { pause(); return showcaseGo(showBox, idx + 1); }
    const dotBtn = e.target.closest("[data-show-dot]");
    if (dotBtn) { pause(); return showcaseGo(showBox, Number(dotBtn.dataset.showDot)); }
    const slide = e.target.closest("[data-show-slide]");
    if (slide) {
      if (Date.now() < showcaseSuppressClick) { e.preventDefault(); return; }
      if (Number(slide.dataset.showSlide) !== idx) {
        e.preventDefault(); pause();
        return showcaseGo(showBox, Number(slide.dataset.showSlide));
      }
      return; /* center slide: follow link to the product page */
    }
  }
  /* Product photo side zoom: tap pins it (mobile), tap again off.
     Mouse users zoom by hovering (pointermove below). */
  const zoomImg = e.target.closest(".zoom-carousel .slide.zoomable");
  if (zoomImg) {
    const car = zoomImg.closest(".zoom-carousel");
    const pinned = car.classList.toggle("zoom-pinned");
    if (pinned) updateZoom(car, e.clientX, e.clientY);
    else hideZoom(car);
    const hint = car.querySelector(".zoom-hint");
    if (hint) hint.textContent = pinned ? "Tap photo to zoom out" : "Hover / tap photo to zoom";
    return;
  }
  const carBtn = e.target.closest("[data-car]");
  const dot = e.target.closest("[data-dot]");
  const box = e.target.closest("[data-carousel]");
  if (carBtn && box) return carouselGo(box, Number(box.dataset.index) + Number(carBtn.dataset.car));
  if (dot && box) return carouselGo(box, Number(dot.dataset.dot));

  const cardSize = e.target.closest("[data-card-size]");
  if (cardSize) {
    const card = cardSize.closest("[data-card]");
    card.dataset.selectedSize = cardSize.dataset.cardSize;
    card.querySelectorAll("[data-card-size]").forEach((b) => {
      const on = b === cardSize;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
    return;
  }
  const add = e.target.closest("[data-add]");
  if (add && !add.disabled) {
    const card = add.closest("[data-card]");
    const size = card ? Number(card.dataset.selectedSize) : null;
    return addToCart(add.dataset.add, add.dataset.useQty ? selectedQty : 1, add, size);
  }

  const size = e.target.closest("[data-size]");
  if (size) {
    selectedSize = Number(size.dataset.size);
    document.querySelectorAll("[data-size]").forEach((b) =>
      b.classList.toggle("on", Number(b.dataset.size) === selectedSize));
    const label = $("#size-label"); if (label) label.textContent = selectedSize;
    return;
  }
  const qty = e.target.closest("[data-qty]");
  if (qty) {
    selectedQty = Math.min(20, Math.max(1, selectedQty + Number(qty.dataset.qty)));
    $("#qty-label").textContent = selectedQty;
    return;
  }
  const lineQty = e.target.closest("[data-line-qty]");
  if (lineQty) {
    const line = cart[Number(lineQty.dataset.lineQty)];
    line.qty += Number(lineQty.dataset.delta);
    if (line.qty < 1) cart.splice(Number(lineQty.dataset.lineQty), 1);
    save(LS.cart, cart); updateCartCount(); renderDrawer();
    if (location.hash.includes("cart")) render();
    return;
  }
  const lineRemove = e.target.closest("[data-line-remove]");
  if (lineRemove) {
    cart.splice(Number(lineRemove.dataset.lineRemove), 1);
    save(LS.cart, cart); updateCartCount(); renderDrawer();
    if (location.hash.includes("cart")) render();
    return;
  }
  const rmPhoto = e.target.closest("[data-remove-photo]");
  if (rmPhoto) {
    const [i, k] = rmPhoto.dataset.removePhoto.split(":").map(Number);
    const imgs = S.colors[i]?.images;
    if (!imgs || imgs.length <= 1) return; /* keep at least one photo */
    const [gone] = imgs.splice(k, 1);
    try { save(LS.settings, S); toast("Photo remove ho gayi ✓"); }
    catch { imgs.splice(k, 0, gone); toast("Save nahi ho saka — dobara try karein.", 6000); }
    render(); return;
  }
  const rmVideo = e.target.closest("[data-remove-video]");
  if (rmVideo) {
    const color = S.colors[Number(rmVideo.dataset.removeVideo)];
    if (!color) return;
    const old = color.video; color.video = "";
    try { save(LS.settings, S); toast("Video remove ho gayi ✓"); }
    catch { color.video = old; toast("Save nahi ho saka — dobara try karein.", 6000); }
    render(); return;
  }
  if (e.target.closest("#admin-reset")) {
    localStorage.removeItem(LS.settings);
    S = Object.assign({}, window.STORE_DATA);
    toast("Reset to js/data.js defaults"); render();
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.id === "checkout-form") { e.preventDefault(); placeOrder(e.target); }
  if (e.target.id === "track-form") { e.preventDefault(); trackOrder(e.target); }
  if (e.target.id === "admin-form") { e.preventDefault(); saveAdmin(e.target); }
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.matches("[data-upload-photo]"))
    handleUpload(t, (src) => {
      const imgs = S.colors[Number(t.dataset.uploadPhoto)].images;
      const old = imgs[0]; imgs[0] = src;
      return () => { imgs[0] = old; };
    });
  if (t.matches("[data-upload-extra]"))
    handleUpload(t, (src) => {
      const imgs = S.colors[Number(t.dataset.uploadExtra)].images;
      imgs.push(src);
      return () => { const k = imgs.lastIndexOf(src); if (k >= 0) imgs.splice(k, 1); };
    });
  if (t.matches("[data-upload-video]"))
    handleUpload(t, (src) => {
      const color = S.colors[Number(t.dataset.uploadVideo)];
      const old = color.video; color.video = src;
      return () => { color.video = old; };
    }, "video");
  if (t.matches("[data-order-status]")) {
    orders[Number(t.dataset.orderStatus)].status = t.value;
    save(LS.orders, orders); toast("Order status updated ✓");
  }
});
$("#cart-open").addEventListener("click", openDrawer);
$("#cart-close").addEventListener("click", closeDrawer);
$("#drawer-backdrop").addEventListener("click", closeDrawer);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
/* Side zoom (like the owner's reference): hovering/moving over the
   product photo shows a lens on the photo and the magnified detail
   in a panel on the SIDE, following the cursor. On small screens
   the magnified view covers the photo; tap pins it, tap again off. */
const ZOOM = 2.5, LENS = 0.4;
function updateZoom(car, clientX, clientY) {
  const r = car.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const x = clamp01((clientX - r.left) / r.width);
  const y = clamp01((clientY - r.top) / r.height);
  const lens = car.querySelector(".zoom-lens");
  const panel = car.querySelector(".zoom-panel");
  const panelImg = car.querySelector(".zoom-panel-img");
  const cur = car.querySelector(".slide:not([hidden])");
  if (!panel || !panelImg || !cur || cur.tagName !== "IMG") return;
  if (panelImg.getAttribute("src") !== cur.getAttribute("src")) panelImg.src = cur.src;
  car.classList.add("zoom-on");
  panel.hidden = false;
  if (lens) {
    lens.hidden = false;
    lens.style.left = `${Math.min(1 - LENS, Math.max(0, x - LENS / 2)) * 100}%`;
    lens.style.top = `${Math.min(1 - LENS, Math.max(0, y - LENS / 2)) * 100}%`;
  }
  panelImg.style.left = `${Math.min(0, Math.max(1 - ZOOM, 0.5 - x * ZOOM)) * 100}%`;
  panelImg.style.top = `${Math.min(0, Math.max(1 - ZOOM, 0.5 - y * ZOOM)) * 100}%`;
}
function hideZoom(car) {
  car.classList.remove("zoom-on");
  const lens = car.querySelector(".zoom-lens"), panel = car.querySelector(".zoom-panel");
  if (lens) lens.hidden = true;
  if (panel) panel.hidden = true;
}
document.addEventListener("pointermove", (e) => {
  const car = e.target.closest?.(".zoom-carousel");
  if (!car) return;
  if (e.pointerType === "mouse" || car.classList.contains("zoom-pinned"))
    updateZoom(car, e.clientX, e.clientY);
});
document.addEventListener("pointerout", (e) => {
  const car = e.target.closest?.(".zoom-carousel");
  if (car && !car.contains(e.relatedTarget) && !car.classList.contains("zoom-pinned"))
    hideZoom(car);
});

render();

shrinkStoredPhotos(); /* free storage from pre-fix huge uploads */
