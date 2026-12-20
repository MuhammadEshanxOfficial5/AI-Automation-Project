"use strict";

const categories = [
  { name: "Gaming Mice", icon: "⌖", image: "photo-1527814050087-3793815479db" },
  { name: "Gaming Keyboards", icon: "⌨", image: "photo-1587829741301-dc798b83add3" },
  { name: "Gaming Headsets", icon: "◖", image: "photo-1599669454699-248893623440" },
  { name: "Gaming Mouse Pads", icon: "▱", image: "photo-1769991442675-02ef3361883a" },
  { name: "Graphics Cards (GPU)", icon: "▤", image: "photo-1591488320449-011701bb6704" },
  { name: "SSD Storage", icon: "▣", image: "photo-1686705562930-4f3e46f620d8" },
  { name: "HDD Storage", icon: "◉", image: "photo-1531492746076-161ca9bcad58" },
  { name: "Computer Cases / PC Boxes", icon: "▥", image: "photo-1675893857450-783969c8922f" },
  { name: "RAM", icon: "▥", image: "photo-1562976540-1502c2145186" },
  { name: "Processors (CPU)", icon: "▦", image: "photo-1494083306499-e22e4a457632" },
  { name: "Motherboards", icon: "▦", image: "photo-1712701815718-29f5fe510c0e" },
  { name: "Power Supplies", icon: "ϟ", image: "photo-1659856577105-c8ec1a364aa0" },
  { name: "CPU Coolers", icon: "❄", image: "photo-1760623227551-2eae8f9cb675" },
  { name: "Monitors", icon: "▱", image: "photo-1527443224154-c4a3942d3acf" },
  { name: "Gaming Accessories", icon: "✦", image: "photo-1585620385456-4759f9b5c7d9" }
];

const products = [
  { id: "mouse-viper", name: "Viper X Pro Wireless Gaming Mouse", category: "Gaming Mice", price: 79.99, originalPrice: 99.99, rating: 4.9, reviews: 284, badge: "Best seller", bestseller: true, image: "photo-1527814050087-3793815479db" },
  { id: "keyboard-apex", name: "Apex 75 RGB Mechanical Keyboard", category: "Gaming Keyboards", price: 129.99, originalPrice: 159.99, rating: 4.8, reviews: 196, badge: "Popular", bestseller: true, image: "photo-1587829741301-dc798b83add3" },
  { id: "headset-sonic", name: "Sonic Pro 7.1 Surround Headset", category: "Gaming Headsets", price: 89.99, originalPrice: 119.99, rating: 4.8, reviews: 152, badge: "−25%", bestseller: true, image: "photo-1599669454699-248893623440" },
  { id: "pad-control", name: "Control XL Extended RGB Mouse Pad", category: "Gaming Mouse Pads", price: 34.99, originalPrice: 44.99, rating: 4.7, reviews: 93, badge: "−22%", bestseller: false, image: "photo-1769991442675-02ef3361883a" },
  { id: "gpu-rtx", name: "GeForce RTX 4070 SUPER 12GB", category: "Graphics Cards (GPU)", price: 629.99, originalPrice: 699.99, rating: 4.9, reviews: 118, badge: "Top rated", bestseller: true, image: "photo-1591488320449-011701bb6704" },
  { id: "ssd-nvme", name: "Falcon 2TB NVMe Gen4 SSD", category: "SSD Storage", price: 139.99, originalPrice: 179.99, rating: 4.8, reviews: 207, badge: "−22%", bestseller: true, image: "photo-1686705562930-4f3e46f620d8" },
  { id: "hdd-iron", name: "IronWolf 4TB Performance HDD", category: "HDD Storage", price: 104.99, originalPrice: 119.99, rating: 4.6, reviews: 76, badge: "Great value", bestseller: false, image: "photo-1531492746076-161ca9bcad58" },
  { id: "case-phantom", name: "Phantom Airflow ATX Mid-Tower Case", category: "Computer Cases / PC Boxes", price: 119.99, originalPrice: 149.99, rating: 4.7, reviews: 84, badge: "−20%", bestseller: false, image: "photo-1675893857450-783969c8922f" },
  { id: "ram-venom", name: "Venom RGB DDR5 32GB 6000MHz", category: "RAM", price: 109.99, originalPrice: 134.99, rating: 4.9, reviews: 132, badge: "Best seller", bestseller: true, image: "photo-1562976540-1502c2145186" },
  { id: "cpu-ryzen", name: "Ryzen 7 7800X3D Desktop Processor", category: "Processors (CPU)", price: 389.99, originalPrice: 449.99, rating: 5.0, reviews: 164, badge: "Top rated", bestseller: true, image: "photo-1494083306499-e22e4a457632" },
  { id: "board-strike", name: "Strike X670E WiFi Gaming Motherboard", category: "Motherboards", price: 279.99, originalPrice: 329.99, rating: 4.7, reviews: 68, badge: "−15%", bestseller: false, image: "photo-1712701815718-29f5fe510c0e" },
  { id: "psu-titan", name: "Titan 850W 80+ Gold Fully Modular PSU", category: "Power Supplies", price: 129.99, originalPrice: 149.99, rating: 4.8, reviews: 91, badge: "Quiet power", bestseller: false, image: "photo-1659856577105-c8ec1a364aa0" },
  { id: "cooler-frost", name: "FrostFlow 360 ARGB Liquid CPU Cooler", category: "CPU Coolers", price: 159.99, originalPrice: 189.99, rating: 4.8, reviews: 57, badge: "New", bestseller: false, isNew: true, image: "photo-1760623227551-2eae8f9cb675" },
  { id: "monitor-pulse", name: "Pulse 27-inch QHD 165Hz Gaming Monitor", category: "Monitors", price: 299.99, originalPrice: 359.99, rating: 4.9, reviews: 103, badge: "−17%", bestseller: true, image: "photo-1527443224154-c4a3942d3acf" },
  { id: "accessory-stream", name: "StreamDeck Mini Creator Control Pad", category: "Gaming Accessories", price: 69.99, originalPrice: 79.99, rating: 4.6, reviews: 42, badge: "New", bestseller: false, isNew: true, image: "photo-1705290640944-16e5ee669c2b" },
  { id: "mouse-phantom", name: "Phantom Featherlight 58g Gaming Mouse", category: "Gaming Mice", price: 54.99, originalPrice: 69.99, rating: 4.7, reviews: 67, badge: "−21%", bestseller: false, isNew: true, image: "photo-1771444700533-ff7aa34d29fe" },
  { id: "keyboard-tkl", name: "Nova TKL Hot-Swap Mechanical Keyboard", category: "Gaming Keyboards", price: 99.99, originalPrice: 124.99, rating: 4.8, reviews: 81, badge: "New", bestseller: false, isNew: true, image: "photo-1595225476474-87563907a212" },
  { id: "headset-wireless", name: "Atmos Wireless Gaming Headset", category: "Gaming Headsets", price: 149.99, originalPrice: 179.99, rating: 4.8, reviews: 74, badge: "New", bestseller: false, isNew: true, image: "photo-1546435770-a3e426bf472b" }
];

const CART_STORAGE_KEY = "beast-e5-cart-v1";
const FAVORITES_STORAGE_KEY = "beast-e5-favorites-v1";
const MAX_CART_QUANTITY = 999999;
const ACCOUNTS_STORAGE_KEY = "beast-e5-demo-accounts-v1";
const CURRENT_ACCOUNT_KEY = "beast-e5-demo-current-account-v1";
const CHECKOUT_SESSION_KEY = "beast-e5-checkout-session-v1";
const imageUrl = (photoId, width = 620) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=max&w=${width}&q=80`;
const fallbackImageUrl = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#142b42"/><stop offset="1" stop-color="#080d15"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><path d="M400 145 540 225v150l-140 80-140-80V225z" fill="none" stroke="#39a9ff" stroke-width="8"/><path d="m425 210-105 145h85l-25 75 110-150h-80z" fill="#39a9ff"/><text x="400" y="520" fill="#eaf5ff" font-family="Arial,sans-serif" font-size="26" text-anchor="middle" letter-spacing="8">BEAST-E5</text></svg>'
)}`;
window.BEAST_PRODUCTS = products;
window.BEAST_IMAGE_URL = imageUrl;
window.BEAST_FALLBACK_IMAGE_URL = fallbackImageUrl;

const elements = {
  categoryGrid: document.querySelector("#category-grid"),
  categoryFilter: document.querySelector("#category-filter"),
  priceFilter: document.querySelector("#price-filter"),
  sortFilter: document.querySelector("#sort-filter"),
  productGrid: document.querySelector("#product-grid"),
  bestsellerGrid: document.querySelector("#bestseller-grid"),
  dealsGrid: document.querySelector("#deals-grid"),
  newArrivalsGrid: document.querySelector("#new-arrivals-grid"),
  catalogCount: document.querySelector("#catalog-count"),
  search: document.querySelector("#site-search"),
  searchStatus: document.querySelector("#search-status"),
  emptyState: document.querySelector("#empty-state"),
  cartDrawer: document.querySelector("#cart-drawer"),
  cartItems: document.querySelector("#cart-items"),
  cartEmpty: document.querySelector("#cart-empty"),
  cartFooter: document.querySelector("#cart-footer"),
  drawerBackdrop: document.querySelector("#drawer-backdrop"),
  toast: document.querySelector("#toast")
};

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
}

let cart = readStorage(CART_STORAGE_KEY, []);
if (!Array.isArray(cart)) cart = [];
let favorites = readStorage(FAVORITES_STORAGE_KEY, []);
if (!Array.isArray(favorites)) favorites = [];
let toastTimeout;

const demoAccounts = [
  { email: "customer@beast.demo", passwordHash: "acaa791e6987212513133525cfe45fbabffed1ad8a1da400461066fa592821cc", profile: {} },
  { email: "gamer@beast.demo", passwordHash: "51f5921f8d0b53d35b906c507b24a4f1a7c1135d3c25436698895533aa3189a1", profile: {} }
];
let accounts = readStorage(ACCOUNTS_STORAGE_KEY, []);
if (!Array.isArray(accounts)) accounts = [];
for (const demoAccount of demoAccounts) {
  if (!accounts.some(account => account && account.email === demoAccount.email)) accounts.push(demoAccount);
}
persist(ACCOUNTS_STORAGE_KEY, accounts);
let signedInUser = accounts.find(account => account && account.email === readStorage(CURRENT_ACCOUNT_KEY, "")) || null;

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Could not save ${key} to local storage.`, error);
    showToast("Your browser couldn't save this change for next time.");
    return false;
  }
}

function createId() {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
}

function updateAccountHeader() {
  document.querySelectorAll(".account-trigger").forEach(button => {
    const label = button.querySelector("span");
    if (label) label.textContent = signedInUser ? "My account" : "Log in";
    button.setAttribute("aria-label", signedInUser ? "Open my account" : "Log in");
  });
  const signupButton = document.querySelector("#signup-trigger");
  if (signupButton) signupButton.hidden = Boolean(signedInUser);
}

function beginCheckout(items, mode) {
  if (!Array.isArray(items) || items.length === 0) {
    showToast("Your cart is empty. Add gear before checkout.");
    return;
  }
  const session = {
    id: createId(),
    mode,
    items: items.map(item => ({ id: item.id, quantity: item.quantity }))
  };
  if (!persist(CHECKOUT_SESSION_KEY, session)) return;
  window.location.assign("checkout.html");
}

async function passwordHash(email, password) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Secure local sign-in is unavailable. Please open this demo from the storefront server.");
  }
  const input = new TextEncoder().encode(`BEAST-LOCAL-DEMO::${email}::${password}`);
  const digest = await window.crypto.subtle.digest("SHA-256", input);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function renderCategories() {
  if (elements.categoryGrid) {
    elements.categoryGrid.innerHTML = categories.map(category => {
      const count = products.filter(product => product.category === category.name).length;
      return `<a class="category-card" href="shop.html?category=${encodeURIComponent(category.name)}" aria-label="Browse ${category.name}">
        <img class="category-photo" src="${imageUrl(category.image, 420)}" alt="" loading="lazy" decoding="async">
        <span class="category-icon" aria-hidden="true">${category.icon}</span>
        <strong>${category.name}</strong><span>${count} ${count === 1 ? "product" : "products"} <span aria-hidden="true">→</span></span>
      </a>`;
    }).join("");
  }

  if (elements.categoryFilter) {
    elements.categoryFilter.insertAdjacentHTML("beforeend", categories.map(category =>
      `<option value="${category.name}">${category.name}</option>`
    ).join(""));
  }
}

function productCard(product) {
  const discount = Math.round((1 - product.price / product.originalPrice) * 100);
  const isFavorite = favorites.includes(product.id);
  const badgeClass = product.isNew ? "badge-new" : (discount >= 20 ? "badge-sale" : "");

  return `<article class="product-card">
    <div class="product-image-wrap">
      <img class="product-image" src="${imageUrl(product.image)}" alt="${product.name}" loading="lazy" decoding="async">
      <span class="product-badge ${badgeClass}">${product.badge}</span>
      <button class="wishlist-button${isFavorite ? " is-favorite" : ""}" type="button" data-action="favorite" data-id="${product.id}" aria-label="${isFavorite ? "Remove from" : "Add to"} wishlist" aria-pressed="${isFavorite}">♡</button>
    </div>
    <div class="product-details">
      <span class="product-category">${product.category}</span>
      <h3 class="product-name">${product.name}</h3>
      <div class="product-rating" aria-label="${product.rating} out of 5 stars">
        <span class="stars" aria-hidden="true">★★★★★</span><strong>${product.rating.toFixed(1)}</strong><span class="rating-count">(${product.reviews})</span>
      </div>
      <div class="product-price-row"><strong class="product-price">$${product.price.toFixed(2)}</strong><span class="product-old-price">$${product.originalPrice.toFixed(2)}</span><span class="product-discount">-${discount}%</span></div>
      <div class="product-buttons"><button type="button" data-action="add" data-id="${product.id}">Add to cart</button><button type="button" class="buy-button" data-action="buy" data-id="${product.id}">Buy now</button></div>
    </div>
  </article>`;
}

function renderProducts() {
  const bestsellers = products.filter(product => product.bestseller).slice(0, 4);
  const deals = products.filter(product => (product.originalPrice - product.price) / product.originalPrice >= 0.2).slice(0, 4);
  const newArrivals = products.filter(product => product.isNew).slice(0, 4);
  if (elements.bestsellerGrid) elements.bestsellerGrid.innerHTML = bestsellers.map(productCard).join("");
  if (elements.dealsGrid) elements.dealsGrid.innerHTML = deals.map(productCard).join("");
  if (elements.newArrivalsGrid) elements.newArrivalsGrid.innerHTML = newArrivals.map(productCard).join("");
  if (!elements.productGrid) return;

  const query = (elements.search ? elements.search.value : "").trim().toLocaleLowerCase();
  const selectedCategory = elements.categoryFilter ? elements.categoryFilter.value : "all";
  const priceRange = elements.priceFilter ? elements.priceFilter.value : "all";
  let visibleProducts = products.filter(product => {
    const matchesText = !query ||
      product.name.toLocaleLowerCase().includes(query) ||
      product.category.toLocaleLowerCase().includes(query);
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesPrice = priceRange === "all" || (() => {
      const [min, max] = priceRange.split("-").map(Number);
      return product.price >= min && product.price < max;
    })();
    return matchesText && matchesCategory && matchesPrice;
  });

  switch (elements.sortFilter ? elements.sortFilter.value : "featured") {
    case "price-low":
      visibleProducts.sort((a, b) => a.price - b.price);
      break;
    case "price-high":
      visibleProducts.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      visibleProducts.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      break;
    case "newest":
      visibleProducts.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
      break;
    default:
      visibleProducts.sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
  }

  elements.productGrid.innerHTML = visibleProducts.map(productCard).join("");
  if (elements.catalogCount) elements.catalogCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "item" : "items"}`;
  if (elements.emptyState) elements.emptyState.hidden = visibleProducts.length > 0;
  elements.productGrid.hidden = visibleProducts.length === 0;
  if (elements.searchStatus) elements.searchStatus.textContent = query ? `Showing results for “${elements.search.value.trim()}”` : "";
}

function showToast(message) {
  if (!elements.toast) return;
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2600);
}

function updateCart() {
  cart = cart.filter(item => item && typeof item.id === "string" &&
    products.some(product => product.id === item.id) &&
    Number.isSafeInteger(item.quantity) && item.quantity > 0 && item.quantity <= MAX_CART_QUANTITY);
  persist(CART_STORAGE_KEY, cart);
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = cart.reduce((total, item) => {
    const product = products.find(entry => entry.id === item.id);
    return total + product.price * item.quantity;
  }, 0);
  const cartCount = document.querySelector("#cart-count");
  const drawerCount = document.querySelector("#drawer-count");
  const subtotal = document.querySelector("#cart-subtotal");
  if (cartCount) cartCount.textContent = totalItems > 99 ? "99+" : String(totalItems);
  if (drawerCount) drawerCount.textContent = `(${totalItems})`;
  if (subtotal) subtotal.textContent = `$${totalPrice.toFixed(2)}`;

  if (elements.cartItems) elements.cartItems.innerHTML = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    return `<article class="cart-item">
      <img src="${imageUrl(product.image, 180)}" alt="${product.name}" loading="lazy" decoding="async">
      <div><h3>${product.name}</h3><span class="cart-item-price">$${product.price.toFixed(2)} each</span>
        <div class="quantity-control" aria-label="Quantity controls for ${product.name}">
          <button type="button" data-action="decrease" data-id="${product.id}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-id="${product.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div class="cart-item-side"><strong>$${(product.price * item.quantity).toFixed(2)}</strong><button class="remove-item" type="button" data-action="remove" data-id="${product.id}">Remove</button></div>
    </article>`;
  }).join("");
  if (elements.cartEmpty) elements.cartEmpty.classList.toggle("is-visible", cart.length === 0);
  if (elements.cartFooter) elements.cartFooter.classList.toggle("is-hidden", cart.length === 0);
  if (elements.cartItems) elements.cartItems.hidden = cart.length === 0;

  const amountUntilFreeShipping = Math.max(0, 150 - totalPrice);
  const shippingMessage = document.querySelector("#shipping-message");
  const shippingProgress = document.querySelector("#shipping-progress-bar");
  if (shippingMessage) shippingMessage.innerHTML = amountUntilFreeShipping === 0
    ? "<strong>You've unlocked free shipping!</strong>"
    : `You're <strong>$${amountUntilFreeShipping.toFixed(2)}</strong> away from free shipping`;
  if (shippingProgress) shippingProgress.style.width = `${Math.min(100, (totalPrice / 150) * 100)}%`;
}

function addToCart(productId, openDrawer = false) {
  const product = products.find(entry => entry.id === productId);
  if (!product) {
    showToast("That product is no longer available.");
    return;
  }
  const item = cart.find(entry => entry.id === productId);
  if (item && item.quantity >= MAX_CART_QUANTITY) {
    showToast("The maximum quantity per product has been reached.");
    return;
  }
  if (item) item.quantity += 1;
  else cart.push({ id: productId, quantity: 1 });
  updateCart();
  if (openDrawer) openCart();
  else showToast(`${product.name} added to your cart.`);
}

function openCart() {
  if (!elements.cartDrawer || !elements.drawerBackdrop) return;
  elements.cartDrawer.classList.add("is-open");
  elements.drawerBackdrop.classList.add("is-open");
  elements.cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("has-open-drawer");
  document.querySelector("#close-cart")?.focus();
}

function closeCart() {
  if (!elements.cartDrawer || !elements.drawerBackdrop) return;
  elements.cartDrawer.classList.remove("is-open");
  elements.drawerBackdrop.classList.remove("is-open");
  elements.cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("has-open-drawer");
}

function clearFilters() {
  if (elements.search) elements.search.value = "";
  if (elements.categoryFilter) elements.categoryFilter.value = "all";
  if (elements.priceFilter) elements.priceFilter.value = "all";
  if (elements.sortFilter) elements.sortFilter.value = "featured";
  renderProducts();
}

function handleProductAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "add") addToCart(id);
  if (action === "buy") {
    const product = products.find(entry => entry.id === id);
    if (product) beginCheckout([{ id: product.id, quantity: 1 }], "buy-now");
  }
  if (action === "favorite") {
    favorites = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
    persist(FAVORITES_STORAGE_KEY, favorites);
    renderProducts();
    showToast(favorites.includes(id) ? "Saved to your wishlist." : "Removed from your wishlist.");
  }
}

function handleCartAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const item = cart.find(entry => entry.id === button.dataset.id);
  if (!item) return;
  if (button.dataset.action === "increase" && item.quantity >= MAX_CART_QUANTITY) {
    showToast("The maximum quantity per product has been reached.");
    return;
  }
  if (button.dataset.action === "increase") item.quantity += 1;
  if (button.dataset.action === "decrease") item.quantity -= 1;
  if (button.dataset.action === "remove" || item.quantity < 1) {
    cart = cart.filter(entry => entry.id !== button.dataset.id);
  }
  updateCart();
}

function setAccountMode(mode) {
  const isSignup = mode === "signup";
  const dialog = document.querySelector("#account-dialog");
  if (!dialog) return;
  dialog.dataset.mode = mode;
  document.querySelector("#account-title").textContent = isSignup ? "Create your account" : "Sign in";
  document.querySelector("#account-submit").innerHTML = `${isSignup ? "Create account" : "Sign in"} <span>→</span>`;
  document.querySelector("#account-password").autocomplete = isSignup ? "new-password" : "current-password";
  document.querySelector("#account-switch").innerHTML = isSignup
    ? 'Already in the squad? <button type="button">Sign in</button> · <a href="login.html">Open login page</a>'
    : 'New here? <button type="button">Create an account</button> · <a href="register.html">Open registration page</a>';
  document.querySelector("#account-message").textContent = "";
}

function startCountdown() {
  if (!document.querySelector("#timer-hours")) return;
  let remaining = 8 * 60 * 60 + 42 * 60 + 18;
  window.setInterval(() => {
    remaining = remaining > 0 ? remaining - 1 : 8 * 60 * 60 + 42 * 60 + 18;
    document.querySelector("#timer-hours").textContent = String(Math.floor(remaining / 3600)).padStart(2, "0");
    document.querySelector("#timer-minutes").textContent = String(Math.floor((remaining % 3600) / 60)).padStart(2, "0");
    document.querySelector("#timer-seconds").textContent = String(remaining % 60).padStart(2, "0");
  }, 1000);
}

document.addEventListener("error", event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied) return;
  image.dataset.fallbackApplied = "true";
  image.src = fallbackImageUrl;
}, true);

renderCategories();
const params = new URLSearchParams(window.location.search);
if (elements.search) elements.search.value = params.get("q") || "";
if (elements.categoryFilter && params.has("category")) {
  elements.categoryFilter.value = params.get("category");
}
renderProducts();
updateCart();
startCountdown();
const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

const searchForm = document.querySelector("#search-form");
if (searchForm) searchForm.addEventListener("submit", event => {
  event.preventDefault();
  const query = elements.search ? elements.search.value.trim() : "";
  window.location.href = `shop.html${query ? `?q=${encodeURIComponent(query)}` : ""}`;
});
if (elements.search) elements.search.addEventListener("input", renderProducts);
if (elements.categoryFilter) elements.categoryFilter.addEventListener("change", renderProducts);
if (elements.priceFilter) elements.priceFilter.addEventListener("change", renderProducts);
if (elements.sortFilter) elements.sortFilter.addEventListener("change", renderProducts);
[elements.productGrid, elements.bestsellerGrid, elements.dealsGrid, elements.newArrivalsGrid]
  .filter(Boolean)
  .forEach(grid => grid.addEventListener("click", handleProductAction));
if (elements.categoryGrid) elements.categoryGrid.addEventListener("click", event => {
  if (event.target.closest("[data-category]")) {
    window.location.href = `shop.html?category=${encodeURIComponent(event.target.closest("[data-category]").dataset.category)}`;
  }
});
["#clear-filters", "#empty-clear"].forEach(selector => {
  const button = document.querySelector(selector);
  if (button) button.addEventListener("click", clearFilters);
});
const cartTrigger = document.querySelector("#cart-trigger");
const closeCartButton = document.querySelector("#close-cart");
const continueShopping = document.querySelector("#continue-shopping");
if (cartTrigger) cartTrigger.addEventListener("click", openCart);
if (closeCartButton) closeCartButton.addEventListener("click", closeCart);
if (continueShopping) continueShopping.addEventListener("click", () => {
  closeCart();
  window.location.href = "shop.html";
});
if (elements.drawerBackdrop) elements.drawerBackdrop.addEventListener("click", closeCart);
if (elements.cartItems) elements.cartItems.addEventListener("click", handleCartAction);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});

document.querySelectorAll(".account-trigger").forEach(button => button.addEventListener("click", () => {
  if (signedInUser) {
    window.location.assign("account.html");
    return;
  }
  setAccountMode("signin");
  document.querySelector("#account-dialog").showModal();
}));
const signupTrigger = document.querySelector("#signup-trigger");
if (signupTrigger) signupTrigger.addEventListener("click", () => {
  setAccountMode("signup");
  document.querySelector("#account-dialog").showModal();
});
const closeAccount = document.querySelector("#close-account");
const accountSwitch = document.querySelector("#account-switch");
if (closeAccount) closeAccount.addEventListener("click", () => document.querySelector("#account-dialog").close());
if (accountSwitch) accountSwitch.addEventListener("click", event => {
  if (event.target.tagName !== "BUTTON") return;
  const isSignup = document.querySelector("#account-title").textContent !== "Sign in";
  setAccountMode(isSignup ? "signin" : "signup");
});
const accountForm = document.querySelector("#account-form");
if (accountForm) accountForm.addEventListener("submit", async event => {
  event.preventDefault();
  const message = document.querySelector("#account-message");
  const email = document.querySelector("#account-email").value.trim().toLowerCase();
  const password = document.querySelector("#account-password").value;
  const isSignup = document.querySelector("#account-dialog").dataset.mode === "signup";
  message.textContent = "";
  try {
    const hash = await passwordHash(email, password);
    const existing = accounts.find(account => account && account.email === email);
    if (isSignup) {
      if (existing) throw new Error("An account with this email already exists. Sign in instead.");
      const newAccount = { email, passwordHash: hash, profile: {} };
      accounts.push(newAccount);
      if (!persist(ACCOUNTS_STORAGE_KEY, accounts)) {
        accounts.pop();
        throw new Error("Could not save your demo account in this browser. Check storage and try again.");
      }
      signedInUser = newAccount;
    } else {
      if (!existing || existing.passwordHash !== hash) throw new Error("Email or password is incorrect.");
      signedInUser = existing;
    }
    if (!persist(CURRENT_ACCOUNT_KEY, signedInUser.email)) {
      signedInUser = null;
      updateAccountHeader();
      throw new Error("Your account was verified, but this browser couldn't save the sign-in session.");
    }
    updateAccountHeader();
    document.querySelector("#account-dialog").close();
    accountForm.reset();
    showToast(isSignup ? "Demo account created. Welcome to BEAST." : "Welcome back to BEAST.");
  } catch (error) {
    message.textContent = error.message;
  }
});
const checkoutButton = document.querySelector("#checkout-button");
if (checkoutButton) checkoutButton.addEventListener("click", () => beginCheckout(cart, "cart"));
const newsletterForm = document.querySelector("#newsletter-form");
if (newsletterForm) newsletterForm.addEventListener("submit", event => {
  event.preventDefault();
  document.querySelector("#newsletter-message").textContent = "You're on the list. Watch your inbox for the next drop!";
  event.currentTarget.reset();
});
const mobileMenuToggle = document.querySelector("#mobile-menu-toggle");
const mainNav = document.querySelector("#main-nav");
if (mobileMenuToggle && mainNav) mobileMenuToggle.addEventListener("click", event => {
  const button = event.currentTarget;
  const isOpen = mainNav.classList.toggle("is-open");
  button.setAttribute("aria-expanded", String(isOpen));
  button.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
if (mainNav) mainNav.addEventListener("click", () => {
  mainNav.classList.remove("is-open");
  if (mobileMenuToggle) mobileMenuToggle.setAttribute("aria-expanded", "false");
});
updateAccountHeader();
