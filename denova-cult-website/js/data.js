/* ============================================================
   DENOVA CULT — EDIT YOUR STORE HERE (easy settings file)
   ------------------------------------------------------------
   This is the ONLY file you normally need to edit in VS Code
   to change price, colors, stock, photos or contact details.
   You can also change the same things from the Admin panel
   inside the website (button: "Admin panel" in the top bar).
   Admin panel changes are saved in your browser (localStorage).
   Changes in THIS file are permanent in the code.
   ============================================================ */

window.STORE_DATA = {
  brand: "DENOVA CULT",
  tagline: "Pakistani denim, made by us.",
  productName: "Denim Baggy Jeans",
  productDescription:
    "Denim Baggy Jeans with elastic waist, drawstring and side pockets. Comfortable baggy fit for everyday wear.",
  price: 2000,                 // <-- CHANGE PRICE HERE (Rs.)
  currency: "Rs.",
  sizes: [30, 32, 34, 36],     // <-- available sizes
  whatsapp: "+92 328 1358504",
  email: "support.denova.cult@gmail.com",

  /* Delivery / payment / returns text shown on the website */
  deliveryNote: "Free delivery all over Pakistan — delivery cost is included in the final price.",
  deliveryTime: "Delivery time as per Leopards Courier.",
  advanceNote:
    "Advance payment via Allied Bank. Account details will be shared with you on WhatsApp after you place your order.",
  returnsNote:
    "Returns & exchange within 7 days. Item must be unused with tags. Customer pays the return courier charges. Refund method as per the customer's choice.",

  /* Size measurements (inches), shown in the Size Guide.
     Owner: check these against your jeans and update if needed —
     editable here and in the Admin panel. */
  measurements: [
    { size: 30, waist: "30", length: "40" },
    { size: 32, waist: "32", length: "41" },
    { size: 34, waist: "34", length: "42" },
    { size: 36, waist: "36", length: "43" }
  ],

  /* ----------------------------------------------------------
     COLORS — 5 blue shades.
     Owner: verify each name and stock quantity before publishing.
     Edit name + stock here or from the Admin panel.
     Customers only see "In stock" / "Out of stock", never the
     exact quantity. stock: 0 = Out of stock.
     tint: light page-background shade for that color on the
     product page + hero showcase (the jeans photo itself is
     never recolored). images: first image = main color photo,
     then extra photos shown in the carousel. video: "" = no video; put a
     file path like "assets/video/my-video.mp4" to show a video,
     or upload one from the Admin panel.
     ---------------------------------------------------------- */
  colors: [
    {
      id: "dark-blue", name: "Dark Blue", stock: 10, swatch: "#16345e", tint: "#d9e6f5",
      images: [
        "assets/products/colors/color-dark-blue.jpg",
        "assets/products/original/group-three-shades-white.jpg",
        "assets/products/original/group-three-shades-floor.jpg"
      ],
      video: ""
    },
    {
      id: "deep-blue", name: "Deep Blue", stock: 10, swatch: "#1d4a7a", tint: "#d6e7f7",
      images: [
        "assets/products/colors/color-deep-blue.jpg",
        "assets/products/original/group-two-shades.jpg",
        "assets/products/original/group-folded.jpg"
      ],
      video: ""
    },
    {
      id: "mid-blue", name: "Mid Blue", stock: 10, swatch: "#1f5aa6", tint: "#dbeafe",
      images: [
        "assets/products/colors/color-mid-blue.jpg",
        "assets/products/original/group-three-shades-white.jpg",
        "assets/products/original/group-two-shades.jpg"
      ],
      video: ""
    },
    {
      id: "light-blue", name: "Light Blue", stock: 10, swatch: "#5b93cf", tint: "#e2effc",
      images: [
        "assets/products/colors/color-light-blue.jpg",
        "assets/products/original/group-two-shades.jpg",
        "assets/products/original/group-three-shades-floor.jpg"
      ],
      video: ""
    },
    {
      id: "washed-blue", name: "Washed Blue", stock: 10, swatch: "#8db4dd", tint: "#eaf2fb",
      images: [
        "assets/products/colors/color-washed-blue.jpg",
        "assets/products/original/group-folded.jpg",
        "assets/products/original/group-three-shades-floor.jpg"
      ],
      video: ""
    }
  ]
};
