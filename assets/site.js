/* PlayerHub — shared header, footer, product data and cart helpers.
   Every page loads this file, so the navigation lives in exactly one place. */
(function () {
  const PRODUCTS = [
    { id: 1, name: "Football Club Jersey",        category: "jersey",    price: 1299, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=900" },
    { id: 2, name: "Professional Football Shoes", category: "shoes",     price: 2499, image: "https://images.unsplash.com/photo-1511886929837-354d827aae26?w=900" },
    { id: 3, name: "Classic Football",            category: "football",  price: 899,  image: "https://images.unsplash.com/photo-1614632537190-23e4146777db?w=900" },
    { id: 4, name: "Sports Training Jersey",      category: "jersey",    price: 999,  image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=900" },
    { id: 5, name: "Running Sports Shoes",        category: "shoes",     price: 1999, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900" },
    { id: 6, name: "Training Equipment",          category: "equipment", price: 699,  image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900" },
    { id: 7, name: "Match Football",              category: "football",  price: 1199, image: "https://images.unsplash.com/photo-1551958219-acbc608c6377?w=900" },
    { id: 8, name: "Performance Jersey",          category: "jersey",    price: 1499, image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=900" }
  ];

  const CATEGORIES = [
    { key: "jersey",    label: "Jerseys",   blurb: "Match-day and training kits." },
    { key: "shoes",     label: "Footwear",  blurb: "Boots and runners built for grip." },
    { key: "football",  label: "Footballs", blurb: "From kick-abouts to match day." },
    { key: "equipment", label: "Equipment", blurb: "Everything for the training ground." }
  ];

  const NAV = [
    { href: "index.html",    label: "Home",       page: "home" },
    { href: "product.html",  label: "Shop",       page: "shop" },
    { href: "category.html", label: "Categories", page: "categories" }
  ];

  const ICON = {
    search:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>',
    bag:'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"><path d="M4 8h16l-1.2 12H5.2L4 8Z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/></svg>',
    menu:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    close:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l14 14M19 5 5 19"/></svg>'
  };

  const CART_KEY = "playerhubCart";
  const inr = n => "₹" + n.toLocaleString("en-IN");
  const pad = n => String(n).padStart(2, "0");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch (e) { return []; }
  }
  function setCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
    updateBadge();
  }
  function addToCart(id, qty, size) {
    qty = qty || 1; size = size || "";
    const cart = getCart();
    const line = cart.find(l => l.id === id && (l.size || "") === size);
    if (line) line.quantity += qty; else cart.push({ id, quantity: qty, size });
    setCart(cart);
  }
  function cartCount() { return getCart().reduce((s, l) => s + l.quantity, 0); }
  function updateBadge() {
    const b = document.getElementById("cartBadge");
    if (b) { const n = cartCount(); b.textContent = n; b.dataset.n = n; }
  }

  let toastTimer;
  function toast(msg, withCartLink) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = `<span>${esc(msg)}</span>` + (withCartLink ? `<a href="cart.html">View cart</a>` : "");
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  function card(p) {
    const cat = CATEGORIES.find(c => c.key === p.category);
    return `
    <article class="card">
      <a href="product-details.html?id=${p.id}" aria-label="${esc(p.name)}">
        <div class="img"><img src="${p.image}" alt="${esc(p.name)}" loading="lazy"><span class="no">No. ${pad(p.id)}</span></div>
        <div class="info">
          <span class="cat">${cat ? cat.label : p.category}</span>
          <h3>${esc(p.name)}</h3>
          <div class="price">${inr(p.price)}</div>
        </div>
      </a>
      <button class="add" data-add="${p.id}"><span>Add to cart</span><span aria-hidden="true">+</span></button>
    </article>`;
  }

  // One handler for every "Add to cart" button that card() produces.
  function bindCardButtons(root) {
    (root || document).addEventListener("click", e => {
      const b = e.target.closest("[data-add]");
      if (!b) return;
      const p = PRODUCTS.find(x => x.id === Number(b.dataset.add));
      if (!p) return;
      if (p.category === "jersey" || p.category === "shoes") {
        // sized items need a size, so send people to the detail page
        location.href = "product-details.html?id=" + p.id + "#size";
        return;
      }
      addToCart(p.id, 1, "");
      toast(p.name + " added", true);
    });
  }

  function buildHeader(page) {
    const links = NAV.map(n => `<a href="${n.href}"${n.page === page ? ' aria-current="page"' : ""}>${n.label}</a>`).join("");
    const mobile = NAV.map(n => `<a href="${n.href}"${n.page === page ? ' aria-current="page"' : ""}>${n.label}<span aria-hidden="true">→</span></a>`).join("");
    return `
    <div class="strip"><div class="wrap"><span><b>●</b> Free shipping above ₹999</span><span>Jerseys · Footwear · Footballs · Equipment</span></div></div>
    <div class="site-header">
      <div class="wrap bar">
        <a href="index.html" class="logo" aria-label="PlayerHub home"><span class="num">10</span>PlayerHub</a>
        <nav class="nav" aria-label="Main">${links}</nav>
        <div class="tools">
          <button class="icon-btn" id="searchBtn" aria-label="Search" aria-expanded="false">${ICON.search}</button>
          <a class="icon-btn" href="cart.html" aria-label="Cart"${page === "cart" ? ' aria-current="page"' : ""}>${ICON.bag}<span class="badge" id="cartBadge" data-n="0">0</span></a>
          <button class="icon-btn menu-btn" id="menuBtn" aria-label="Menu" aria-expanded="false">${ICON.menu}</button>
        </div>
      </div>
      <div class="search-panel" id="searchPanel">
        <div class="wrap">
          <form action="product.html" method="get" role="search">
            <span aria-hidden="true">${ICON.search}</span>
            <input type="search" name="q" placeholder="Search the shop" aria-label="Search products" autocomplete="off">
            <button type="button" class="icon-btn" id="closeSearch" aria-label="Close search">${ICON.close}</button>
          </form>
        </div>
      </div>
      <nav class="mobile-nav" id="mobileNav" aria-label="Mobile">${mobile}<a href="cart.html"${page === "cart" ? ' aria-current="page"' : ""}>Cart<span aria-hidden="true">→</span></a></nav>
    </div>`;
  }

  function buildFooter() {
    const shop = CATEGORIES.map(c => `<li><a href="product.html?category=${c.key}">${c.label}</a></li>`).join("");
    return `
    <div class="wrap">
      <div class="footer-top">
        <div><div class="big">Own the<br><em>game.</em></div></div>
        <div><h4>Shop</h4><ul>${shop}</ul></div>
        <div><h4>Site</h4><ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="product.html">All products</a></li>
          <li><a href="category.html">Categories</a></li>
          <li><a href="cart.html">Cart</a></li>
        </ul></div>
      </div>
      <div class="footer-bottom"><span>© 2026 PlayerHub</span><span>Free shipping above ₹999</span></div>
    </div>`;
  }

  function mount() {
    const page = document.body.dataset.page;
    const h = document.getElementById("siteHeader");
    const f = document.getElementById("siteFooter");
    if (h) h.innerHTML = buildHeader(page);
    if (f) { f.className = "site-footer"; f.innerHTML = buildFooter(); }

    const menuBtn = document.getElementById("menuBtn"), mobileNav = document.getElementById("mobileNav");
    menuBtn.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open);
      menuBtn.innerHTML = open ? ICON.close : ICON.menu;
    });

    const sBtn = document.getElementById("searchBtn"), sPanel = document.getElementById("searchPanel");
    const sInput = sPanel.querySelector("input");
    const toggleSearch = open => {
      sPanel.classList.toggle("open", open);
      sBtn.setAttribute("aria-expanded", open);
      if (open) sInput.focus();
    };
    sBtn.addEventListener("click", () => toggleSearch(!sPanel.classList.contains("open")));
    document.getElementById("closeSearch").addEventListener("click", () => toggleSearch(false));
    document.addEventListener("keydown", e => { if (e.key === "Escape") toggleSearch(false); });

    updateBadge();
  }

  window.PH = { PRODUCTS, CATEGORIES, inr, pad, esc, getCart, setCart, addToCart, cartCount, updateBadge, toast, card, bindCardButtons };
  document.addEventListener("DOMContentLoaded", mount);
  window.addEventListener("storage", updateBadge);
})();
