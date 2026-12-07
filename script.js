"use strict";

/* =========================================================
   KitchenFlow - Restaurant Kitchen Management System
   Vanilla JavaScript + LocalStorage
   ========================================================= */

const STORAGE_KEY = "kitchenflow_data_v1";
const SESSION_KEY = "kitchenflow_session_v1";
const CURRENCY = "₹";
const LOW_STOCK_DAYS = 7;

const MENU_IMAGES = [
  { name: "Paneer Tikka", path: "images/paneer-tikka.svg" },
  { name: "Butter Chicken", path: "images/butter-chicken.svg" },
  { name: "Veg Biryani", path: "images/veg-biryani.svg" },
  { name: "Gulab Jamun", path: "images/gulab-jamun.svg" },
  { name: "Masala Chai", path: "images/masala-chai.svg" },
  { name: "Spring Rolls", path: "images/spring-rolls.svg" },
  { name: "Dal Makhani", path: "images/dal-makhani.svg" },
  { name: "Ice Cream", path: "images/ice-cream.svg" },
  { name: "Generic Dish", path: "images/default-food.svg" }
];

const ROLE_ACCESS = {
  Admin: ["dashboard", "orders", "kitchen", "menu", "inventory", "suppliers", "wastage", "reports", "settings"],
  Waiter: ["dashboard", "orders", "kitchen", "settings"],
  Chef: ["dashboard", "kitchen", "inventory", "settings"],
  "Head Chef": ["dashboard", "orders", "kitchen", "menu", "inventory", "wastage", "reports", "settings"],
  "Inventory Manager": ["dashboard", "menu", "inventory", "suppliers", "wastage", "reports", "settings"]
};

const PAGE_META = {
  dashboard: ["Dashboard", "A live overview of today's kitchen."],
  orders: ["Order Management", "Create, track and update every dine-in order."],
  kitchen: ["Kitchen Display", "Live cooking queue grouped by preparation stage."],
  menu: ["Menu Management", "Manage dishes, prices, availability and recipes."],
  inventory: ["Inventory Management", "Track stock levels, purchases and expiry dates."],
  suppliers: ["Supplier Management", "Keep suppliers and purchase history in one place."],
  wastage: ["Wastage Management", "Record ingredient loss and understand its cost."],
  reports: ["Reports & Analytics", "Sales, consumption and kitchen performance insights."],
  settings: ["Settings", "Restaurant preferences, profile and demo data controls."]
};

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "orders", label: "Order Management", icon: "orders" },
  { id: "kitchen", label: "Kitchen Display", icon: "kitchen" },
  { id: "menu", label: "Menu Management", icon: "menu" },
  { id: "inventory", label: "Inventory Management", icon: "inventory" },
  { id: "suppliers", label: "Supplier Management", icon: "suppliers" },
  { id: "wastage", label: "Wastage Management", icon: "wastage" },
  { id: "reports", label: "Reports", icon: "reports" },
  { id: "settings", label: "Settings", icon: "settings" }
];

const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  orders: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>',
  kitchen: '<path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><path d="M6 17h12"/>',
  menu: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  inventory: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5"/><path d="M12 22V12"/>',
  suppliers: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  wastage: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
  reports: '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  receipt: '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2V2l-3 2-3-2-3 2-3-2Z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  rupee: '<path d="M6 3h12M6 8h12M6 13h4a5 5 0 0 0 0-10"/><path d="M6 13h4l6 8"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.3-6.4L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.3 6.4L3 16"/><path d="M3 21v-5h5"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
};

/* =========================================================
   Global application state
   ========================================================= */

let DB = null;
let currentUser = null;
let activeSection = "dashboard";
let pendingConfirm = null;

const uiState = {
  orderSearch: "",
  orderStatus: "All",
  menuSearch: "",
  menuCategory: "All",
  inventorySearch: "",
  inventoryFilter: "All",
  wastageSearch: ""
};

/* =========================================================
   Small helpers
   ========================================================= */

function icon(name, className) {
  const cls = className ? ` class="${className}"` : "";
  return `<svg${cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.info}</svg>`;
}

function escapeHTML(value) {
  return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, function (character) {
    return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character];
  });
}

function uid(prefix) {
  return prefix + "-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 1000).toString().padStart(3, "0");
}

function roundQty(value) {
  return Math.round(Number(value) * 1000) / 1000;
}

function formatMoney(value) {
  return CURRENCY + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function formatQty(value) {
  return Number(roundQty(value || 0)).toLocaleString("en-IN", { maximumFractionDigits: 3 });
}

function todayISO() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isoDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

function isoMinutesAgo(minutes) {
  return new Date(Date.now() - minutes * 60000).toISOString();
}

function dateOnly(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso).slice(0, 10);
  return date.toISOString().slice(0, 10);
}

function formatDate(iso) {
  if (!iso) return "—";
  let date;
  if (typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const parts = iso.split("-").map(Number);
    date = new Date(parts[0], parts[1] - 1, parts[2]);
  } else {
    date = new Date(iso);
  }
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatTime(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function formatDateTime(iso) {
  return formatDate(iso) + ", " + formatTime(iso);
}

function isToday(iso) {
  if (!iso) return false;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  return date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

function daysUntil(dateString) {
  if (!dateString) return Infinity;
  const expiry = new Date(dateString + "T23:59:59");
  if (Number.isNaN(expiry.getTime())) return Infinity;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((expiry - today) / 86400000);
}

function relativeTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "just now";
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes + " min ago";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + " hr ago";
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  return days + " days ago";
}

function initials(name) {
  return String(name || "K").trim().split(/\s+/).slice(0, 2).map(function (part) {
    return part.charAt(0).toUpperCase();
  }).join("");
}

function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function startOfWeek() {
  const date = startOfDay(new Date());
  const day = date.getDay();
  const difference = day === 0 ? 6 : day - 1;
  date.setDate(date.getDate() - difference);
  return date;
}

function startOfMonth() {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function statusBadge(status) {
  const map = {
    Pending: "pending",
    Accepted: "accepted",
    Preparing: "preparing",
    Ready: "ready",
    Served: "served",
    Completed: "completed",
    Cancelled: "cancelled",
    "In Stock": "ok",
    "Low Stock": "low",
    "Out of Stock": "out",
    "Expiring Soon": "expiring"
  };
  return `<span class="badge badge-${map[status] || "neutral"}">${escapeHTML(status)}</span>`;
}

function roleLabel(role) {
  return role === "Admin" ? "Administrator" : role;
}

function getIngredient(id) {
  return DB.ingredients.find(function (ingredient) { return ingredient.id === id; });
}

function getMenuItem(id) {
  return DB.menu.find(function (item) { return item.id === id; });
}

function getRecipe(menuId) {
  return DB.recipes.find(function (recipe) { return recipe.menuId === menuId; });
}

function completedDate(order) {
  return order.completedAt || order.updatedAt || order.createdAt;
}

function pendingOrders() {
  return DB.orders.filter(function (order) { return order.status === "Pending" || order.status === "Accepted"; });
}

function preparingOrders() {
  return DB.orders.filter(function (order) { return order.status === "Preparing"; });
}

function readyOrders() {
  return DB.orders.filter(function (order) { return order.status === "Ready" || order.status === "Served"; });
}

function completedOrders() {
  return DB.orders.filter(function (order) { return order.status === "Completed"; });
}

function can(action) {
  if (!currentUser) return false;
  const allowed = {
    manageOrders: ["Admin", "Waiter"],
    kitchenCook: ["Admin", "Chef", "Head Chef"],
    kitchenServe: ["Admin", "Waiter", "Head Chef"],
    manageMenu: ["Admin", "Head Chef"],
    manageInventory: ["Admin", "Head Chef", "Inventory Manager"],
    manageSuppliers: ["Admin", "Inventory Manager"],
    manageWastage: ["Admin", "Head Chef", "Inventory Manager"],
    resetData: ["Admin"]
  };
  return (allowed[action] || []).includes(currentUser.role);
}

function hasAccess(section) {
  return (ROLE_ACCESS[currentUser.role] || []).includes(section);
}

/* =========================================================
   LocalStorage and seed data
   ========================================================= */

function saveDB() {
  try {
    DB.meta.lastSaved = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
  } catch (error) {
    toast("Data could not be saved. Browser storage may be full.", "error");
  }
}

function loadDB() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    DB = seedData();
    saveDB();
    return;
  }

  try {
    DB = JSON.parse(saved);
    const arrays = ["users", "orders", "menu", "ingredients", "recipes", "suppliers", "purchases", "wastage", "activities"];
    arrays.forEach(function (key) {
      if (!Array.isArray(DB[key])) DB[key] = [];
    });
    if (!DB.meta || typeof DB.meta !== "object") DB.meta = {};
    if (!DB.meta.nextOrder) {
      const highest = DB.orders.reduce(function (max, order) {
        const number = parseInt(String(order.id || "").replace(/\D/g, ""), 10);
        return Number.isFinite(number) ? Math.max(max, number) : max;
      }, 1000);
      DB.meta.nextOrder = highest + 1;
    }
    if (!DB.meta.restaurantName) DB.meta.restaurantName = "KitchenFlow Restaurant";
    if (!DB.meta.restaurantContact) DB.meta.restaurantContact = "+91 98765 43210";
    if (!DB.meta.currency) DB.meta.currency = "INR";
  } catch (error) {
    DB = seedData();
    saveDB();
  }
}

function seedData() {
  const menu = [
    { id: "MENU-1", name: "Paneer Tikka", category: "Starters", price: 280, prepTime: 20, available: true, image: "images/paneer-tikka.svg", description: "Char-grilled cottage cheese with peppers and smoky spices." },
    { id: "MENU-2", name: "Butter Chicken", category: "Main Course", price: 360, prepTime: 30, available: true, image: "images/butter-chicken.svg", description: "Tender chicken in a rich tomato, butter and cream gravy." },
    { id: "MENU-3", name: "Veg Biryani", category: "Main Course", price: 300, prepTime: 35, available: true, image: "images/veg-biryani.svg", description: "Fragrant basmati rice layered with vegetables and spices." },
    { id: "MENU-4", name: "Gulab Jamun", category: "Desserts", price: 150, prepTime: 10, available: true, image: "images/gulab-jamun.svg", description: "Soft milk dumplings soaked in warm cardamom syrup." },
    { id: "MENU-5", name: "Masala Chai", category: "Beverages", price: 80, prepTime: 8, available: true, image: "images/masala-chai.svg", description: "Slow-brewed tea with milk, ginger and warm spices." },
    { id: "MENU-6", name: "Spring Rolls", category: "Starters", price: 220, prepTime: 15, available: true, image: "images/spring-rolls.svg", description: "Crispy rolls filled with seasoned vegetables and herbs." },
    { id: "MENU-7", name: "Dal Makhani", category: "Main Course", price: 280, prepTime: 25, available: true, image: "images/dal-makhani.svg", description: "Black lentils simmered overnight with butter and cream." },
    { id: "MENU-8", name: "Vanilla Ice Cream", category: "Desserts", price: 160, prepTime: 5, available: true, image: "images/ice-cream.svg", description: "Classic slow-churned vanilla ice cream with a cherry." }
  ];

  const ingredients = [
    { id: "ING-1", name: "Paneer", quantity: 3, unit: "kg", reorderLevel: 5, expiryDate: dateOnly(isoDaysAgo(-2)), costPerUnit: 320 },
    { id: "ING-2", name: "Chicken", quantity: 9, unit: "kg", reorderLevel: 4, expiryDate: dateOnly(isoDaysAgo(-1)), costPerUnit: 240 },
    { id: "ING-3", name: "Basmati Rice", quantity: 24, unit: "kg", reorderLevel: 10, expiryDate: dateOnly(isoDaysAgo(-180)), costPerUnit: 95 },
    { id: "ING-4", name: "Milk", quantity: 8, unit: "L", reorderLevel: 10, expiryDate: dateOnly(isoDaysAgo(-2)), costPerUnit: 58 },
    { id: "ING-5", name: "Sugar", quantity: 12, unit: "kg", reorderLevel: 3, expiryDate: dateOnly(isoDaysAgo(-240)), costPerUnit: 45 },
    { id: "ING-6", name: "Flour", quantity: 15, unit: "kg", reorderLevel: 5, expiryDate: dateOnly(isoDaysAgo(-120)), costPerUnit: 42 },
    { id: "ING-7", name: "Butter", quantity: 3.5, unit: "kg", reorderLevel: 2, expiryDate: dateOnly(isoDaysAgo(-20)), costPerUnit: 480 },
    { id: "ING-8", name: "Fresh Cream", quantity: 2.5, unit: "L", reorderLevel: 1, expiryDate: dateOnly(isoDaysAgo(-6)), costPerUnit: 210 },
    { id: "ING-9", name: "Tomato", quantity: 12, unit: "kg", reorderLevel: 4, expiryDate: dateOnly(isoDaysAgo(-3)), costPerUnit: 36 },
    { id: "ING-10", name: "Onion", quantity: 18, unit: "kg", reorderLevel: 4, expiryDate: dateOnly(isoDaysAgo(-15)), costPerUnit: 32 },
    { id: "ING-11", name: "Mixed Spices", quantity: 4, unit: "kg", reorderLevel: 2, expiryDate: dateOnly(isoDaysAgo(-100)), costPerUnit: 350 },
    { id: "ING-12", name: "Vanilla Essence", quantity: 0.4, unit: "L", reorderLevel: 0.5, expiryDate: dateOnly(isoDaysAgo(-200)), costPerUnit: 280 },
    { id: "ING-13", name: "Tea Leaves", quantity: 1.5, unit: "kg", reorderLevel: 1, expiryDate: dateOnly(isoDaysAgo(-90)), costPerUnit: 460 },
    { id: "ING-14", name: "Cooking Oil", quantity: 6, unit: "L", reorderLevel: 3, expiryDate: dateOnly(isoDaysAgo(-80)), costPerUnit: 135 },
    { id: "ING-15", name: "Cheese", quantity: 1.2, unit: "kg", reorderLevel: 2, expiryDate: dateOnly(isoDaysAgo(-12)), costPerUnit: 390 },
    { id: "ING-16", name: "Basil Leaves", quantity: 0, unit: "kg", reorderLevel: 1, expiryDate: dateOnly(isoDaysAgo(-4)), costPerUnit: 180 }
  ];

  const recipes = [
    { menuId: "MENU-1", items: [{ ingredientId: "ING-1", quantity: 0.2 }, { ingredientId: "ING-11", quantity: 0.02 }, { ingredientId: "ING-14", quantity: 0.02 }] },
    { menuId: "MENU-2", items: [{ ingredientId: "ING-2", quantity: 0.25 }, { ingredientId: "ING-7", quantity: 0.03 }, { ingredientId: "ING-8", quantity: 0.05 }, { ingredientId: "ING-9", quantity: 0.15 }, { ingredientId: "ING-11", quantity: 0.02 }] },
    { menuId: "MENU-3", items: [{ ingredientId: "ING-3", quantity: 0.2 }, { ingredientId: "ING-10", quantity: 0.1 }, { ingredientId: "ING-9", quantity: 0.05 }, { ingredientId: "ING-11", quantity: 0.02 }, { ingredientId: "ING-14", quantity: 0.02 }] },
    { menuId: "MENU-4", items: [{ ingredientId: "ING-4", quantity: 0.1 }, { ingredientId: "ING-5", quantity: 0.05 }, { ingredientId: "ING-6", quantity: 0.05 }] },
    { menuId: "MENU-5", items: [{ ingredientId: "ING-4", quantity: 0.15 }, { ingredientId: "ING-13", quantity: 0.01 }, { ingredientId: "ING-5", quantity: 0.02 }] },
    { menuId: "MENU-6", items: [{ ingredientId: "ING-6", quantity: 0.1 }, { ingredientId: "ING-10", quantity: 0.05 }, { ingredientId: "ING-14", quantity: 0.05 }] },
    { menuId: "MENU-7", items: [{ ingredientId: "ING-7", quantity: 0.02 }, { ingredientId: "ING-8", quantity: 0.03 }, { ingredientId: "ING-9", quantity: 0.1 }, { ingredientId: "ING-11", quantity: 0.02 }] },
    { menuId: "MENU-8", items: [{ ingredientId: "ING-4", quantity: 0.1 }, { ingredientId: "ING-5", quantity: 0.03 }, { ingredientId: "ING-12", quantity: 0.01 }] }
  ];

  const menuMap = {};
  menu.forEach(function (item) { menuMap[item.id] = item; });

  function orderItem(menuId, quantity) {
    const item = menuMap[menuId];
    return { menuId: menuId, name: item.name, price: item.price, qty: quantity };
  }

  function makeOrder(number, table, customer, waiter, itemList, status, minutesAgo, extra) {
    const createdAt = isoMinutesAgo(minutesAgo);
    const total = itemList.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    const order = {
      id: "ORD-" + number,
      table: table,
      customerName: customer,
      waiterName: waiter,
      items: itemList,
      total: total,
      specialInstructions: extra && extra.instructions ? extra.instructions : "",
      allergy: extra && extra.allergy ? extra.allergy : "",
      status: status,
      createdAt: createdAt,
      updatedAt: createdAt,
      stockDeducted: status === "Completed",
      history: [{ status: status, at: createdAt, by: waiter }]
    };
    if (status === "Completed") {
      order.completedAt = new Date(new Date(createdAt).getTime() + (extra && extra.prepMinutes ? extra.prepMinutes : 25) * 60000).toISOString();
      order.updatedAt = order.completedAt;
    }
    return order;
  }

  const orders = [
    makeOrder(1001, 3, "Aarav Sharma", "Ravi Kumar", [orderItem("MENU-2", 1), orderItem("MENU-5", 2)], "Completed", 120, { prepMinutes: 27, instructions: "Less spicy" }),
    makeOrder(1002, 6, "Meera Iyer", "Sneha Patil", [orderItem("MENU-3", 2), orderItem("MENU-4", 2)], "Completed", 1460, { prepMinutes: 32 }),
    makeOrder(1003, 7, "Kabir Verma", "Ravi Kumar", [orderItem("MENU-1", 2), orderItem("MENU-5", 1)], "Preparing", 18, { instructions: "Extra chutney", allergy: "Peanuts" }),
    makeOrder(1004, 2, "Ananya Das", "Sneha Patil", [orderItem("MENU-7", 1), orderItem("MENU-6", 2)], "Ready", 31, { instructions: "Serve drinks first" }),
    makeOrder(1005, 5, "Rohan Gupta", "Ravi Kumar", [orderItem("MENU-2", 1), orderItem("MENU-3", 1)], "Pending", 5, { allergy: "Gluten" }),
    makeOrder(1006, 1, "Ishita Bose", "Sneha Patil", [orderItem("MENU-5", 1)], "Cancelled", 70, {}),
    makeOrder(1007, 4, "Dev Malhotra", "Ravi Kumar", [orderItem("MENU-4", 2)], "Accepted", 9, {}),
    makeOrder(1008, 8, "Nisha Rao", "Sneha Patil", [orderItem("MENU-2", 1), orderItem("MENU-4", 1)], "Served", 48, { instructions: "Birthday dessert" }),
    makeOrder(1009, 9, "Aditya Kumar", "Ravi Kumar", [orderItem("MENU-3", 1), orderItem("MENU-5", 1)], "Completed", 240, { prepMinutes: 29 })
  ];

  const users = [
    { id: "USR-1", username: "admin", password: "admin123", name: "Arjun Mehta", role: "Admin" },
    { id: "USR-2", username: "waiter", password: "waiter123", name: "Ravi Kumar", role: "Waiter" },
    { id: "USR-3", username: "chef", password: "chef123", name: "Neha Singh", role: "Chef" },
    { id: "USR-4", username: "headchef", password: "headchef123", name: "Vikram Rao", role: "Head Chef" },
    { id: "USR-5", username: "inventory", password: "inventory123", name: "Priya Nair", role: "Inventory Manager" }
  ];

  const suppliers = [
    { id: "SUP-1", name: "FreshFarm Dairy", phone: "+91 98765 11002", address: "12 Market Road, Pune", ingredients: ["Paneer", "Milk", "Fresh Cream", "Butter", "Cheese"] },
    { id: "SUP-2", name: "Spice Route Traders", phone: "+91 98220 44551", address: "Shop 4, spice market, Mumbai", ingredients: ["Mixed Spices", "Tea Leaves", "Sugar"] },
    { id: "SUP-3", name: "Metro Grocery Wholesale", phone: "+91 90040 77210", address: "Plot 21, Industrial Area, Pune", ingredients: ["Basmati Rice", "Flour", "Chicken", "Tomato", "Onion", "Cooking Oil", "Vanilla Essence"] },
    { id: "SUP-4", name: "GreenLeaf Produce", phone: "+91 97655 30118", address: "Farmers Market, Kothrud", ingredients: ["Basil Leaves", "Tomato", "Onion"] }
  ];

  const purchases = [
    { id: "PUR-1", supplierId: "SUP-1", supplierName: "FreshFarm Dairy", ingredientId: "ING-4", ingredientName: "Milk", quantity: 10, unit: "L", unitCost: 55, total: 550, date: dateOnly(isoDaysAgo(1)) },
    { id: "PUR-2", supplierId: "SUP-3", supplierName: "Metro Grocery Wholesale", ingredientId: "ING-3", ingredientName: "Basmati Rice", quantity: 20, unit: "kg", unitCost: 90, total: 1800, date: dateOnly(isoDaysAgo(5)) },
    { id: "PUR-3", supplierId: "SUP-2", supplierName: "Spice Route Traders", ingredientId: "ING-11", ingredientName: "Mixed Spices", quantity: 2, unit: "kg", unitCost: 330, total: 660, date: dateOnly(isoDaysAgo(8)) }
  ];

  const wastage = [
    { id: "WST-1", ingredientId: "ING-4", ingredientName: "Milk", quantity: 1, unit: "L", reason: "Expired", date: todayISO(), cost: 58 },
    { id: "WST-2", ingredientId: "ING-9", ingredientName: "Tomato", quantity: 0.5, unit: "kg", reason: "Overripe", date: dateOnly(isoDaysAgo(1)), cost: 18 }
  ];

  const activities = [
    { id: uid("ACT"), type: "completed", message: "Order ORD-1009 was completed and stock was deducted.", time: isoMinutesAgo(190) },
    { id: uid("ACT"), type: "order", message: "New order ORD-1005 was created for Table 5.", time: isoMinutesAgo(5) },
    { id: uid("ACT"), type: "warning", message: "Milk stock is below its reorder level.", time: isoMinutesAgo(26) },
    { id: uid("ACT"), type: "menu", message: "Butter Chicken price is ₹360 on the live menu.", time: isoMinutesAgo(60) },
    { id: uid("ACT"), type: "order", message: "Order ORD-1007 was accepted by the kitchen.", time: isoMinutesAgo(9) }
  ];

  return {
    meta: {
      initialized: true,
      restaurantName: "KitchenFlow Restaurant",
      restaurantContact: "+91 98765 43210",
      currency: "INR",
      nextOrder: 1010,
      createdAt: new Date().toISOString(),
      lastSaved: new Date().toISOString()
    },
    users: users,
    menu: menu,
    ingredients: ingredients,
    recipes: recipes,
    orders: orders,
    suppliers: suppliers,
    purchases: purchases,
    wastage: wastage,
    activities: activities
  };
}

/* =========================================================
   Feedback, modal and activity helpers
   ========================================================= */

function toast(message, type) {
  const toastType = type || "success";
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const element = document.createElement("div");
  element.className = "toast " + toastType;
  const iconName = toastType === "error" ? "alert" : toastType === "warning" ? "alert" : toastType === "info" ? "info" : "check";
  element.innerHTML = icon(iconName) + "<span></span>";
  element.querySelector("span").textContent = message;
  container.appendChild(element);
  setTimeout(function () {
    element.classList.add("leaving");
    setTimeout(function () { element.remove(); }, 220);
  }, 3600);
}

function openModal(options) {
  const overlay = document.getElementById("modalOverlay");
  const box = document.getElementById("modalBox");
  const content = document.getElementById("modalContent");
  box.className = "modal" + (options.size === "large" ? " modal-lg" : options.size === "small" ? " modal-sm" : "");
  content.innerHTML = `
    <div class="modal-head">
      <div>
        <h3 id="modalTitle">${escapeHTML(options.title || "KitchenFlow")}</h3>
        ${options.subtitle ? `<p>${escapeHTML(options.subtitle)}</p>` : ""}
      </div>
      <button class="modal-close" data-action="close-modal" aria-label="Close dialog">${icon("x")}</button>
    </div>
    <div class="modal-body">${options.body || ""}</div>
    ${options.footer ? `<div class="modal-footer">${options.footer}</div>` : ""}
  `;
  overlay.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  const firstInput = content.querySelector("input:not([readonly]), select, textarea, button");
  if (firstInput) setTimeout(function () { firstInput.focus(); }, 80);
}

function closeModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
  document.getElementById("modalContent").innerHTML = "";
  document.body.style.overflow = "";
  pendingConfirm = null;
}

function openConfirm(title, message, confirmLabel, callback, danger) {
  pendingConfirm = callback;
  openModal({
    title: title,
    subtitle: "Please confirm this action",
    size: "small",
    body: `<div class="detail-box"><span>Confirmation</span><strong style="font-weight:500;line-height:1.6">${escapeHTML(message)}</strong></div>`,
    footer: `
      <button class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button class="btn ${danger === false ? "btn-primary" : "btn-danger"}" data-action="run-confirm">${escapeHTML(confirmLabel || "Confirm")}</button>
    `
  });
}

function runConfirm() {
  const callback = pendingConfirm;
  pendingConfirm = null;
  closeModal();
  if (typeof callback === "function") callback();
}

function addActivity(message, type) {
  DB.activities.unshift({
    id: uid("ACT"),
    message: message,
    type: type || "order",
    time: new Date().toISOString()
  });
  if (DB.activities.length > 60) DB.activities = DB.activities.slice(0, 60);
}

function refreshApp() {
  renderSidebar();
  renderCurrentSection();
}

/* =========================================================
   Authentication and navigation
   ========================================================= */

function initData() {
  loadDB();
  const sessionId = localStorage.getItem(SESSION_KEY);
  if (sessionId) {
    const savedUser = DB.users.find(function (user) { return user.id === sessionId; });
    if (savedUser) {
      currentUser = savedUser;
      showApp();
      return;
    }
  }
  showLogin();
}

function showLogin() {
  currentUser = null;
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("appShell").classList.add("hidden");
  const passwordInput = document.getElementById("loginPassword");
  passwordInput.value = "";
  passwordInput.type = "password";
  document.getElementById("eyeOpenIcon").classList.remove("hidden");
  document.getElementById("eyeClosedIcon").classList.add("hidden");
  document.getElementById("loginError").classList.add("hidden");
  renderDemoAccounts();
  setTimeout(function () { document.getElementById("loginUsername").focus(); }, 100);
}

function showApp() {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  updateUserChrome();
  renderSidebar();
  updateDateChip();
  navigate("dashboard");
}

function login(username, password) {
  const cleanUsername = String(username || "").trim().toLowerCase();
  const user = DB.users.find(function (candidate) {
    return candidate.username.toLowerCase() === cleanUsername && candidate.password === password;
  });
  if (!user) {
    const errorBox = document.getElementById("loginError");
    errorBox.textContent = "Incorrect username or password. Try one of the demo accounts below.";
    errorBox.classList.remove("hidden");
    return;
  }
  currentUser = user;
  localStorage.setItem(SESSION_KEY, user.id);
  document.getElementById("loginError").classList.add("hidden");
  showApp();
  toast("Welcome back, " + user.name + "!");
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  currentUser = null;
  closeSidebar();
  showLogin();
}

function updateUserChrome() {
  if (!currentUser) return;
  document.getElementById("sidebarAvatar").textContent = initials(currentUser.name);
  document.getElementById("sidebarUserName").textContent = currentUser.name;
  document.getElementById("sidebarUserRole").textContent = roleLabel(currentUser.role);
  document.getElementById("topbarAvatar").textContent = initials(currentUser.name);
  document.getElementById("topbarName").textContent = currentUser.name;
  document.getElementById("topbarRole").textContent = roleLabel(currentUser.role);
}

function updateDateChip() {
  const element = document.getElementById("currentDate");
  if (element) {
    element.textContent = new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  }
}

function renderDemoAccounts() {
  const container = document.getElementById("demoAccounts");
  if (!container) return;
  container.innerHTML = DB.users.map(function (user) {
    return `
      <button type="button" class="demo-account" data-action="fill-demo" data-username="${escapeHTML(user.username)}" data-password="${escapeHTML(user.password)}">
        <strong>${escapeHTML(user.role)}</strong>
        <span>${escapeHTML(user.username)} / ${escapeHTML(user.password)}</span>
      </button>
    `;
  }).join("");
}

function renderSidebar() {
  if (!currentUser) return;
  const nav = document.getElementById("sidebarNav");
  const pendingCount = pendingOrders().length;
  const kitchenCount = preparingOrders().length + readyOrders().length;
  const lowCount = DB.ingredients.filter(function (ingredient) {
    return ingredient.quantity <= ingredient.reorderLevel;
  }).length;

  let html = '<div class="nav-label">Workspace</div>';
  NAV_ITEMS.filter(function (item) { return hasAccess(item.id); }).forEach(function (item) {
    let count = 0;
    if (item.id === "orders") count = pendingCount;
    if (item.id === "kitchen") count = kitchenCount;
    if (item.id === "inventory") count = lowCount;
    html += `
      <button class="nav-item ${activeSection === item.id ? "active" : ""}" data-nav="${item.id}">
        ${icon(item.icon)}
        <span>${escapeHTML(item.label)}</span>
        ${count > 0 ? `<span class="nav-badge">${count}</span>` : ""}
      </button>
    `;
  });
  nav.innerHTML = html;
}

function navigate(section) {
  if (!currentUser) return;
  if (!hasAccess(section)) {
    toast("Your role does not have access to that section.", "error");
    section = "dashboard";
  }
  activeSection = section;
  const meta = PAGE_META[section] || PAGE_META.dashboard;
  document.getElementById("pageTitle").textContent = meta[0];
  document.getElementById("pageSubtitle").textContent = meta[1];
  renderSidebar();
  renderCurrentSection();
  closeSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderCurrentSection() {
  const container = document.getElementById("mainContent");
  if (!container || !currentUser) return;
  const renderers = {
    dashboard: renderDashboard,
    orders: renderOrders,
    kitchen: renderKitchen,
    menu: renderMenu,
    inventory: renderInventory,
    suppliers: renderSuppliers,
    wastage: renderWastage,
    reports: renderReports,
    settings: renderSettings
  };
  container.innerHTML = (renderers[activeSection] || renderDashboard)();
  container.focus({ preventScroll: true });
}

function openSidebar() {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebarOverlay").classList.add("open");
}

function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("open");
}

/* =========================================================
   Dashboard
   ========================================================= */

function statCard(label, value, iconName, color, sub, subClass) {
  return `
    <article class="stat-card">
      <div class="stat-top">
        <span class="stat-label" style="margin-top:0">${escapeHTML(label)}</span>
        <span class="stat-icon ${color || ""}">${icon(iconName)}</span>
      </div>
      <div class="stat-value">${value}</div>
      <div class="stat-sub ${subClass || ""}">${escapeHTML(sub || "")}</div>
    </article>
  `;
}

function renderDashboard() {
  const total = DB.orders.length;
  const pending = pendingOrders().length;
  const preparing = preparingOrders().length;
  const ready = readyOrders().length;
  const completed = completedOrders().length;
  const todayCompleted = completedOrders().filter(function (order) { return isToday(completedDate(order)); });
  const revenue = todayCompleted.reduce(function (sum, order) { return sum + Number(order.total || 0); }, 0);
  const lowStock = DB.ingredients.filter(function (ingredient) { return ingredient.quantity > 0 && ingredient.quantity <= ingredient.reorderLevel; });
  const outStock = DB.ingredients.filter(function (ingredient) { return ingredient.quantity <= 0; });
  const recent = DB.orders.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 6);
  const activities = DB.activities.slice(0, 6);
  const now = new Date();

  const popularity = {};
  DB.orders.filter(function (order) { return order.status !== "Cancelled"; }).forEach(function (order) {
    order.items.forEach(function (item) {
      popularity[item.name] = (popularity[item.name] || 0) + item.qty;
    });
  });
  const popular = Object.keys(popularity).map(function (name) {
    return { name: name, qty: popularity[name] };
  }).sort(function (a, b) { return b.qty - a.qty; }).slice(0, 5);
  const maxPopular = popular.length ? popular[0].qty : 1;

  const lowAlerts = DB.ingredients.filter(function (ingredient) {
    return ingredient.quantity <= ingredient.reorderLevel || daysUntil(ingredient.expiryDate) <= LOW_STOCK_DAYS;
  }).sort(function (a, b) {
    return (a.quantity - a.reorderLevel) - (b.quantity - b.reorderLevel);
  }).slice(0, 5);

  const avgOrder = todayCompleted.length ? Math.round(revenue / todayCompleted.length) : 0;

  return `
    <div class="page-head">
      <div>
        <h2>Good ${now.getHours() < 12 ? "morning" : now.getHours() < 17 ? "afternoon" : "evening"}, ${escapeHTML(currentUser.name.split(" ")[0])}</h2>
        <p>Here is what is happening at ${escapeHTML(DB.meta.restaurantName)} today.</p>
      </div>
      <div class="page-actions">
        ${hasAccess("orders") && can("manageOrders") ? `<button class="btn btn-primary" data-action="open-order-modal">${icon("plus")} New Order</button>` : ""}
        ${hasAccess("kitchen")
          ? `<button class="btn btn-outline" data-nav="kitchen">${icon("kitchen")} Open Kitchen Display</button>`
          : `<button class="btn btn-outline" data-nav="inventory">${icon("inventory")} Open Inventory</button>`}
      </div>
    </div>

    <div class="stats-grid seven">
      ${statCard("Total Orders", total, "receipt", "green", "All orders in the system")}
      ${statCard("Pending Orders", pending, "clock", "orange", "Waiting or accepted", pending > 0 ? "warning" : "")}
      ${statCard("Preparing Orders", preparing, "kitchen", "blue", "Currently with the chefs")}
      ${statCard("Ready Orders", ready, "check", "teal", "Ready or served")}
      ${statCard("Completed Orders", completed, "check", "green", "Successfully served")}
      ${statCard("Today's Revenue", formatMoney(revenue), "rupee", "purple", todayCompleted.length + " completed today")}
      ${statCard("Low Stock Ingredients", lowStock.length + outStock.length, "alert", "red", outStock.length + " out of stock", (lowStock.length + outStock.length) > 0 ? "danger" : "positive")}
    </div>

    <div class="dashboard-grid">
      <section class="card">
        <div class="panel-head">
          <div><h3>Recent Orders</h3><p>Latest activity from the dining room</p></div>
          ${hasAccess("orders") ? `<button class="panel-link" data-nav="orders">View all ${icon("arrowRight")}</button>` : ""}
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Order</th><th>Customer / Table</th><th>Items</th><th>Amount</th><th>Status</th><th></th></tr></thead>
            <tbody>
              ${recent.length ? recent.map(function (order) {
                return `
                  <tr>
                    <td><span class="order-id">${escapeHTML(order.id)}</span><span class="sub-cell">${formatTime(order.createdAt)}</span></td>
                    <td><span class="primary-cell">${escapeHTML(order.customerName)}</span><span class="sub-cell">Table ${escapeHTML(order.table)}</span></td>
                    <td>${order.items.reduce(function (sum, item) { return sum + item.qty; }, 0)} items</td>
                    <td class="primary-cell">${formatMoney(order.total)}</td>
                    <td>${statusBadge(order.status)}</td>
                    <td><button class="icon-btn" data-action="view-order" data-id="${escapeHTML(order.id)}" title="View order">${icon("eye")}</button></td>
                  </tr>
                `;
              }).join("") : `<tr><td colspan="6"><div class="table-empty"><strong>No orders yet</strong><span>Create your first order to get started.</span></div></td></tr>`}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <div class="panel-head">
          <div><h3>Today's Sales Summary</h3><p>Completed sales only</p></div>
          <span class="badge badge-completed">Live</span>
        </div>
        <div class="panel-body">
          <div class="sales-highlight">
            <span>Revenue today</span>
            <strong>${formatMoney(revenue)}</strong>
            <small>${todayCompleted.length} completed order${todayCompleted.length === 1 ? "" : "s"}</small>
          </div>
          <div class="sales-summary">
            <div class="summary-tile"><span>Avg. bill</span><strong>${formatMoney(avgOrder)}</strong></div>
            <div class="summary-tile"><span>Active orders</span><strong>${pending + preparing + ready}</strong></div>
            <div class="summary-tile"><span>Preparing</span><strong>${preparing}</strong></div>
            <div class="summary-tile"><span>Waiting</span><strong>${pending}</strong></div>
          </div>
          <div class="report-table-title mt-16 mb-12"><h3>Last 7 days</h3><span class="fs-11 text-muted">Collected revenue</span></div>
          ${miniSalesBars()}
        </div>
      </section>
    </div>

    <div class="dashboard-grid three">
      <section class="card">
        <div class="panel-head"><div><h3>Popular Food Items</h3><p>Based on all non-cancelled orders</p></div><span class="stat-icon orange">${icon("receipt")}</span></div>
        <div class="panel-body">
          ${popular.length ? popular.map(function (item, index) {
            return `
              <div class="popular-item">
                <span class="popular-rank">${String(index + 1).padStart(2, "0")}</span>
                <div class="popular-info">
                  <div class="popular-info-head"><span>${escapeHTML(item.name)}</span><small>${item.qty} sold</small></div>
                  <div class="bar-track"><div class="bar-fill" style="width:${Math.max(6, (item.qty / maxPopular) * 100)}%"></div></div>
                </div>
              </div>
            `;
          }).join("") : `<div class="empty-state"><p>No popularity data yet.</p></div>`}
        </div>
      </section>

      <section class="card">
        <div class="panel-head"><div><h3>Recent Activities</h3><p>System and kitchen updates</p></div></div>
        <div class="panel-body">
          ${activities.length ? `<div class="mini-list">${activities.map(function (activity) {
            const typeClass = activity.type === "warning" ? "orange" : activity.type === "completed" ? "green" : activity.type === "menu" ? "blue" : "red";
            return `
              <div class="mini-item">
                <span class="mini-icon ${typeClass}">${icon(activity.type === "warning" ? "alert" : activity.type === "completed" ? "check" : activity.type === "menu" ? "menu" : "receipt")}</span>
                <div class="mini-main"><strong>${escapeHTML(activity.message)}</strong><span>${relativeTime(activity.time)}</span></div>
              </div>
            `;
          }).join("")}</div>` : `<div class="empty-state"><p>No activity recorded yet.</p></div>`}
        </div>
      </section>

      <section class="card">
        <div class="panel-head">
          <div><h3>Low Stock Alerts</h3><p>Ingredients needing attention</p></div>
          ${hasAccess("inventory") ? `<button class="panel-link" data-nav="inventory">Inventory ${icon("arrowRight")}</button>` : ""}
        </div>
        <div class="panel-body">
          ${lowAlerts.length ? lowAlerts.map(function (ingredient) {
            const expiryDays = daysUntil(ingredient.expiryDate);
            const isOut = ingredient.quantity <= 0;
            return `
              <div class="alert-item">
                <span class="alert-dot ${isOut ? "red" : "orange"}"></span>
                <div class="alert-info">
                  <strong>${escapeHTML(ingredient.name)}</strong>
                  <span>${formatQty(ingredient.quantity)} ${ingredient.unit} left • reorder at ${formatQty(ingredient.reorderLevel)} ${ingredient.unit}${expiryDays <= LOW_STOCK_DAYS ? " • expires in " + Math.max(expiryDays, 0) + "d" : ""}</span>
                </div>
                ${statusBadge(isOut ? "Out of Stock" : ingredient.quantity <= ingredient.reorderLevel ? "Low Stock" : "Expiring Soon")}
              </div>
            `;
          }).join("") : `<div class="empty-state"><div class="empty-icon">${icon("check")}</div><h3>All stock looks healthy</h3><p>No low stock or expiry warnings right now.</p></div>`}
        </div>
      </section>
    </div>
  `;
}

function miniSalesBars() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const date = startOfDay(new Date());
    date.setDate(date.getDate() - i);
    const revenue = completedOrders().filter(function (order) {
      const completed = startOfDay(completedDate(order));
      return completed.getTime() === date.getTime();
    }).reduce(function (sum, order) { return sum + Number(order.total || 0); }, 0);
    days.push({ label: date.toLocaleDateString("en-IN", { weekday: "short" }), value: revenue });
  }
  const maximum = Math.max.apply(null, days.map(function (day) { return day.value; }).concat([1]));
  return `
    <div class="chart-bars" style="height:105px;gap:6px;border:0;padding-top:0">
      ${days.map(function (day, index) {
        const height = day.value ? Math.max(8, (day.value / maximum) * 70) : 3;
        return `<div class="chart-bar-col" title="${formatMoney(day.value)}">
          <span class="chart-bar-value">${day.value ? formatMoney(day.value).replace(CURRENCY, "") : ""}</span>
          <div class="chart-bar ${index === 6 ? "today" : ""}" style="height:${height}px;max-width:24px"></div>
          <span class="chart-bar-label">${day.label}</span>
        </div>`;
      }).join("")}
    </div>
  `;
}

/* =========================================================
   Order management
   ========================================================= */

function getFilteredOrders() {
  const search = uiState.orderSearch.trim().toLowerCase();
  return DB.orders.slice().sort(function (a, b) {
    return new Date(b.createdAt) - new Date(a.createdAt);
  }).filter(function (order) {
    const matchesStatus = uiState.orderStatus === "All" || order.status === uiState.orderStatus;
    const haystack = [
      order.id,
      order.customerName,
      order.waiterName,
      "table " + order.table,
      order.items.map(function (item) { return item.name; }).join(" ")
    ].join(" ").toLowerCase();
    return matchesStatus && (!search || haystack.includes(search));
  });
}

function orderRowsHTML(orders) {
  if (!orders.length) {
    return `<tr><td colspan="8"><div class="table-empty">${icon("receipt")}<strong>No matching orders</strong><span>Try a different search or status filter.</span></div></td></tr>`;
  }
  return orders.map(function (order) {
    const itemCount = order.items.reduce(function (sum, item) { return sum + item.qty; }, 0);
    const itemNames = order.items.map(function (item) { return item.name; }).join(", ");
    const editable = (order.status === "Pending" || order.status === "Accepted") && can("manageOrders");
    const cancellable = (order.status === "Pending" || order.status === "Accepted") && can("manageOrders");
    return `
      <tr>
        <td><span class="order-id">${escapeHTML(order.id)}</span><span class="sub-cell">${formatTime(order.createdAt)}</span></td>
        <td><span class="primary-cell">${escapeHTML(order.customerName)}</span><span class="sub-cell">Table ${escapeHTML(order.table)}</span></td>
        <td>${escapeHTML(order.waiterName)}</td>
        <td><span class="primary-cell">${itemCount} item${itemCount === 1 ? "" : "s"}</span><span class="sub-cell">${escapeHTML(itemNames)}</span></td>
        <td class="primary-cell">${formatMoney(order.total)}</td>
        <td>${statusBadge(order.status)}</td>
        <td>${relativeTime(order.createdAt)}</td>
        <td>
          <div class="table-actions">
            <button class="icon-btn" data-action="view-order" data-id="${escapeHTML(order.id)}" title="View order">${icon("eye")}</button>
            ${editable ? `<button class="icon-btn" data-action="edit-order" data-id="${escapeHTML(order.id)}" title="Edit order">${icon("edit")}</button>` : ""}
            ${cancellable ? `<button class="icon-btn" data-action="cancel-order" data-id="${escapeHTML(order.id)}" title="Cancel order">${icon("x")}</button>` : ""}
            ${can("manageOrders") ? `<button class="icon-btn" data-action="delete-order" data-id="${escapeHTML(order.id)}" title="Delete order">${icon("trash")}</button>` : ""}
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderOrders() {
  const statuses = ["All", "Pending", "Accepted", "Preparing", "Ready", "Served", "Completed", "Cancelled"];
  return `
    <div class="page-head">
      <div>
        <h2>Order Management</h2>
        <p>Create orders, follow their status and keep the dining room in sync.</p>
      </div>
      <div class="page-actions">
        ${can("manageOrders") ? `<button class="btn btn-primary" data-action="open-order-modal">${icon("plus")} Add New Order</button>` : ""}
      </div>
    </div>

    <section class="card">
      <div class="panel-head">
        <div><h3>All Orders</h3><p><span id="ordersResultCount">${getFilteredOrders().length}</span> order(s) shown</p></div>
        <span class="badge badge-neutral badge-plain">${DB.orders.length} total</span>
      </div>
      <div class="panel-body" style="padding-bottom:0">
        <div class="toolbar">
          <div class="search-field">
            ${icon("search")}
            <input type="text" id="orderSearch" placeholder="Search order ID, customer, table or item…" value="${escapeHTML(uiState.orderSearch)}">
          </div>
          <select id="orderStatusFilter" class="filter-select">
            ${statuses.map(function (status) {
              return `<option value="${status}" ${uiState.orderStatus === status ? "selected" : ""}>${status === "All" ? "All statuses" : status}</option>`;
            }).join("")}
          </select>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Waiter</th><th>Items</th><th>Amount</th><th>Status</th><th>Placed</th><th></th></tr></thead>
          <tbody id="ordersTableBody">${orderRowsHTML(getFilteredOrders())}</tbody>
        </table>
      </div>
    </section>
  `;
}

function fillOrderRows() {
  const body = document.getElementById("ordersTableBody");
  if (!body) return;
  const orders = getFilteredOrders();
  body.innerHTML = orderRowsHTML(orders);
  const count = document.getElementById("ordersResultCount");
  if (count) count.textContent = orders.length;
}

function orderItemRowHTML(item) {
  const selectedId = item ? item.menuId : "";
  const quantity = item ? item.qty : 1;
  const availableMenu = DB.menu.filter(function (menuItem) {
    return menuItem.available || menuItem.id === selectedId;
  });
  return `
    <div class="order-item-row">
      <select class="order-item-select" aria-label="Food item">
        <option value="">Select a food item</option>
        ${availableMenu.map(function (menuItem) {
          return `<option value="${escapeHTML(menuItem.id)}" ${selectedId === menuItem.id ? "selected" : ""}>${escapeHTML(menuItem.name)} — ${formatMoney(menuItem.price)}</option>`;
        }).join("")}
      </select>
      <input type="number" class="order-item-qty" min="1" max="99" step="1" value="${quantity}" aria-label="Quantity">
      <span class="line-total">₹0</span>
      <button type="button" class="item-remove-btn" data-action="remove-order-item" title="Remove item">${icon("x")}</button>
    </div>
  `;
}

function openOrderModal(orderId) {
  const order = orderId ? DB.orders.find(function (candidate) { return candidate.id === orderId; }) : null;
  if (order && (order.status !== "Pending" && order.status !== "Accepted")) {
    toast("This order can no longer be edited because preparation has started.", "warning");
    return;
  }
  if (!DB.menu.some(function (item) { return item.available; }) && !order) {
    toast("No menu items are available. Add or enable a menu item first.", "error");
    return;
  }

  const itemRows = order && order.items.length ? order.items : [null];
  const tableOptions = Array.from({ length: 24 }, function (_, index) { return index + 1; }).map(function (number) {
    return `<option value="${number}" ${Number(order && order.table) === number ? "selected" : ""}>Table ${number}</option>`;
  }).join("");

  openModal({
    title: order ? "Edit Order " + order.id : "Create New Order",
    subtitle: order ? "Update the order before kitchen preparation begins." : "Order ID is generated automatically when you save.",
    size: "large",
    body: `
      <form id="orderForm" data-order-id="${order ? escapeHTML(order.id) : ""}" novalidate>
        <div class="form-grid">
          <div class="form-group">
            <label for="orderId">Order ID</label>
            <input type="text" id="orderId" value="${order ? escapeHTML(order.id) : "ORD-" + peekNextOrderNumber()}" readonly style="background:var(--bg);font-weight:600;color:var(--green-dark)">
          </div>
          <div class="form-group">
            <label for="orderTable">Table Number <span class="required">*</span></label>
            <select id="orderTable" required>${tableOptions}</select>
          </div>
          <div class="form-group">
            <label for="orderCustomer">Customer Name <span class="required">*</span></label>
            <input type="text" id="orderCustomer" placeholder="e.g. Ananya Das" value="${escapeHTML(order ? order.customerName : "")}" required>
          </div>
          <div class="form-group">
            <label for="orderWaiter">Waiter Name <span class="required">*</span></label>
            <input type="text" id="orderWaiter" placeholder="Waiter on duty" value="${escapeHTML(order ? order.waiterName : currentUser.name)}" required>
          </div>
          <div class="form-group full">
            <label>Food Items <span class="required">*</span></label>
            <div class="order-items-editor" id="orderItemRows">
              ${itemRows.map(function (item) { return orderItemRowHTML(item); }).join("")}
            </div>
            <div class="flex-between mt-8">
              <span class="form-hint">Only currently available menu items are shown.</span>
              <button type="button" class="btn btn-soft btn-sm" data-action="add-order-item">${icon("plus")} Add another item</button>
            </div>
          </div>
          <div class="form-group full">
            <label for="orderInstructions">Special Instructions</label>
            <textarea id="orderInstructions" placeholder="e.g. Less spicy, no onion, serve drinks first">${escapeHTML(order ? order.specialInstructions : "")}</textarea>
          </div>
          <div class="form-group full">
            <label for="orderAllergy">Allergy Information</label>
            <input type="text" id="orderAllergy" placeholder="e.g. Peanuts, gluten, dairy" value="${escapeHTML(order ? order.allergy : "")}">
          </div>
        </div>
        <div class="order-total-box">
          <span>Order total (calculated from menu prices)</span>
          <strong id="orderTotal">₹0</strong>
        </div>
        <p class="form-hint mt-8">New orders start as <strong>Pending</strong> and appear instantly on the Kitchen Display.</p>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" class="btn btn-primary" form="orderForm">${order ? "Save Changes" : "Create Order"}</button>
    `
  });
  calculateOrderTotal();
}

function calculateOrderTotal() {
  const rows = document.querySelectorAll("#orderItemRows .order-item-row");
  let total = 0;
  rows.forEach(function (row) {
    const select = row.querySelector(".order-item-select");
    const quantityInput = row.querySelector(".order-item-qty");
    const menuItem = select && select.value ? getMenuItem(select.value) : null;
    const quantity = Math.max(0, Number(quantityInput && quantityInput.value) || 0);
    const lineTotal = menuItem ? menuItem.price * quantity : 0;
    total += lineTotal;
    const output = row.querySelector(".line-total");
    if (output) output.textContent = formatMoney(lineTotal);
  });
  const totalElement = document.getElementById("orderTotal");
  if (totalElement) totalElement.textContent = formatMoney(total);
}

function addOrderItemRow() {
  const container = document.getElementById("orderItemRows");
  if (!container) return;
  container.insertAdjacentHTML("beforeend", orderItemRowHTML(null));
  calculateOrderTotal();
  const rows = container.querySelectorAll(".order-item-row");
  const lastRow = rows[rows.length - 1];
  if (lastRow) lastRow.querySelector(".order-item-select").focus();
}

function removeOrderItemRow(button) {
  const container = document.getElementById("orderItemRows");
  const rows = container.querySelectorAll(".order-item-row");
  if (rows.length <= 1) {
    toast("An order must contain at least one food item.", "warning");
    return;
  }
  const row = button.closest(".order-item-row");
  if (row) row.remove();
  calculateOrderTotal();
}

function peekNextOrderNumber() {
  let number = Number(DB.meta.nextOrder) || 1010;
  while (DB.orders.some(function (order) { return order.id === "ORD-" + number; })) {
    number++;
  }
  return number;
}

function nextOrderNumber() {
  const number = peekNextOrderNumber();
  DB.meta.nextOrder = number + 1;
  return number;
}

function saveOrder(form) {
  const editingId = form.dataset.orderId;
  const existing = editingId ? DB.orders.find(function (order) { return order.id === editingId; }) : null;
  if (existing && existing.status !== "Pending" && existing.status !== "Accepted") {
    toast("Orders can only be edited before preparation starts.", "error");
    return;
  }

  const table = Number(document.getElementById("orderTable").value);
  const customerName = document.getElementById("orderCustomer").value.trim();
  const waiterName = document.getElementById("orderWaiter").value.trim();
  const specialInstructions = document.getElementById("orderInstructions").value.trim();
  const allergy = document.getElementById("orderAllergy").value.trim();

  if (!table) {
    toast("Please select a table number.", "error");
    return;
  }
  if (!customerName) {
    toast("Customer name is required.", "error");
    return;
  }
  if (!waiterName) {
    toast("Waiter name is required.", "error");
    return;
  }

  const rows = Array.from(document.querySelectorAll("#orderItemRows .order-item-row"));
  const items = [];
  for (const row of rows) {
    const menuId = row.querySelector(".order-item-select").value;
    const quantity = Number(row.querySelector(".order-item-qty").value);
    if (!menuId) {
      toast("Please choose a food item for every row.", "error");
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      toast("Each item quantity must be a whole number greater than zero.", "error");
      return;
    }
    const menuItem = getMenuItem(menuId);
    if (!menuItem) {
      toast("One of the selected menu items no longer exists.", "error");
      return;
    }
    if (!menuItem.available && (!existing || !existing.items.some(function (item) { return item.menuId === menuId; }))) {
      toast(menuItem.name + " is currently unavailable.", "error");
      return;
    }
    const duplicate = items.find(function (item) { return item.menuId === menuId; });
    if (duplicate) {
      duplicate.qty += quantity;
    } else {
      items.push({ menuId: menuId, name: menuItem.name, price: menuItem.price, qty: quantity });
    }
  }

  if (!items.length) {
    toast("Add at least one food item to the order.", "error");
    return;
  }

  const total = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);

  if (existing) {
    existing.table = table;
    existing.customerName = customerName;
    existing.waiterName = waiterName;
    existing.items = items;
    existing.total = total;
    existing.specialInstructions = specialInstructions;
    existing.allergy = allergy;
    existing.updatedAt = new Date().toISOString();
    addActivity("Order " + existing.id + " was updated by " + currentUser.name + ".", "order");
    saveDB();
    closeModal();
    refreshApp();
    toast("Order " + existing.id + " updated successfully.");
    return;
  }

  const number = nextOrderNumber();
  const orderId = "ORD-" + number;
  const now = new Date().toISOString();
  const order = {
    id: orderId,
    table: table,
    customerName: customerName,
    waiterName: waiterName,
    items: items,
    total: total,
    specialInstructions: specialInstructions,
    allergy: allergy,
    status: "Pending",
    createdAt: now,
    updatedAt: now,
    stockDeducted: false,
    history: [{ status: "Pending", at: now, by: currentUser.name }]
  };
  DB.orders.push(order);
  addActivity("New order " + orderId + " was created for Table " + table + ".", "order");
  saveDB();
  closeModal();
  refreshApp();
  toast("Order " + orderId + " created and sent to the kitchen.");
}

function orderHistoryHTML(order) {
  const history = Array.isArray(order.history) && order.history.length ? order.history : [{ status: order.status, at: order.createdAt, by: order.waiterName }];
  return `
    <div class="mini-list mt-12">
      ${history.slice().reverse().map(function (entry) {
        return `<div class="mini-item">
          <span class="mini-icon green">${icon("check")}</span>
          <div class="mini-main"><strong>${escapeHTML(entry.status)}</strong><span>${escapeHTML(entry.by || "System")} • ${formatDateTime(entry.at)}</span></div>
        </div>`;
      }).join("")}
    </div>
  `;
}

function viewOrderModal(orderId) {
  const order = DB.orders.find(function (candidate) { return candidate.id === orderId; });
  if (!order) {
    toast("Order not found.", "error");
    return;
  }
  const editable = (order.status === "Pending" || order.status === "Accepted") && can("manageOrders");
  let nextAction = "";
  if (order.status === "Pending" && can("kitchenCook")) {
    nextAction = `<button class="btn btn-primary btn-sm" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Accepted">Accept Order</button>`;
  } else if (order.status === "Accepted" && can("kitchenCook")) {
    nextAction = `<button class="btn btn-primary btn-sm" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Preparing">Start Preparing</button>`;
  } else if (order.status === "Preparing" && can("kitchenCook")) {
    nextAction = `<button class="btn btn-primary btn-sm" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Ready">Mark Ready</button>`;
  } else if (order.status === "Ready" && can("kitchenServe")) {
    nextAction = `<button class="btn btn-primary btn-sm" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Served">Mark Served</button>`;
  } else if (order.status === "Served" && can("kitchenServe")) {
    nextAction = `<button class="btn btn-primary btn-sm" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Completed">Complete Order</button>`;
  }

  openModal({
    title: "Order " + order.id,
    subtitle: "Placed " + formatDateTime(order.createdAt),
    body: `
      <div class="order-detail-grid">
        <div class="detail-box"><span>Table</span><strong>Table ${escapeHTML(order.table)}</strong></div>
        <div class="detail-box"><span>Customer</span><strong>${escapeHTML(order.customerName)}</strong></div>
        <div class="detail-box"><span>Waiter</span><strong>${escapeHTML(order.waiterName)}</strong></div>
        <div class="detail-box"><span>Status</span><strong>${statusBadge(order.status)}</strong></div>
        <div class="detail-box full"><span>Food Items</span>
          ${order.items.map(function (item) {
            return `<div class="detail-item-row"><span>${escapeHTML(item.name)} × ${item.qty}</span><strong>${formatMoney(item.price * item.qty)}</strong></div>`;
          }).join("")}
          <div class="detail-total"><span>Total</span><span>${formatMoney(order.total)}</span></div>
        </div>
        ${order.specialInstructions ? `<div class="detail-box full"><span>Special Instructions</span><strong style="font-weight:500;line-height:1.5">${escapeHTML(order.specialInstructions)}</strong></div>` : ""}
        ${order.allergy ? `<div class="allergy-warning">${icon("alert")}<span><strong>Allergy warning:</strong> ${escapeHTML(order.allergy)}</span></div>` : ""}
      </div>
      <div class="fieldset-title">Status History</div>
      ${orderHistoryHTML(order)}
    `,
    footer: `
      <button class="btn btn-outline" data-action="close-modal">Close</button>
      ${editable ? `<button class="btn btn-outline" data-action="edit-order" data-id="${escapeHTML(order.id)}">${icon("edit")} Edit</button>` : ""}
      ${nextAction}
    `
  });
}

function cancelOrder(orderId) {
  const order = DB.orders.find(function (candidate) { return candidate.id === orderId; });
  if (!order) return;
  if (!can("manageOrders")) {
    toast("Your role cannot cancel orders.", "error");
    return;
  }
  if (order.status !== "Pending" && order.status !== "Accepted") {
    toast("This order cannot be cancelled because preparation has already started.", "error");
    return;
  }
  openConfirm("Cancel Order", "Cancel " + order.id + " for " + order.customerName + "? The kitchen will be notified.", "Cancel Order", function () {
    order.status = "Cancelled";
    order.updatedAt = new Date().toISOString();
    order.history = Array.isArray(order.history) ? order.history : [];
    order.history.push({ status: "Cancelled", at: order.updatedAt, by: currentUser.name });
    addActivity("Order " + order.id + " was cancelled by " + currentUser.name + ".", "warning");
    saveDB();
    refreshApp();
    toast("Order " + order.id + " cancelled. No stock was deducted.");
  });
}

function deleteOrder(orderId) {
  const order = DB.orders.find(function (candidate) { return candidate.id === orderId; });
  if (!order) return;
  if (!can("manageOrders")) {
    toast("Your role cannot delete orders.", "error");
    return;
  }
  openConfirm("Delete Order", "Delete " + order.id + " permanently?" + (order.stockDeducted ? " Its ingredient quantities will be returned to stock." : ""), "Delete Order", function () {
    if (order.stockDeducted) restoreStockForOrder(order);
    DB.orders = DB.orders.filter(function (candidate) { return candidate.id !== orderId; });
    addActivity("Order " + order.id + " was deleted by " + currentUser.name + ".", "warning");
    saveDB();
    refreshApp();
    toast("Order deleted.");
  });
}

/* =========================================================
   Recipe-based inventory logic
   ========================================================= */

function recipeRequirements(order) {
  const requirements = {};
  order.items.forEach(function (orderItem) {
    const recipe = getRecipe(orderItem.menuId);
    if (!recipe) return;
    recipe.items.forEach(function (recipeItem) {
      requirements[recipeItem.ingredientId] = roundQty((requirements[recipeItem.ingredientId] || 0) + recipeItem.quantity * orderItem.qty);
    });
  });
  return requirements;
}

function checkRecipeStock(order) {
  const requirements = recipeRequirements(order);
  const shortages = [];
  Object.keys(requirements).forEach(function (ingredientId) {
    const ingredient = getIngredient(ingredientId);
    const needed = requirements[ingredientId];
    if (!ingredient) {
      shortages.push({ name: "Unknown ingredient", needed: needed, available: 0, unit: "" });
    } else if (ingredient.quantity + 0.0001 < needed) {
      shortages.push({ name: ingredient.name, needed: needed, available: ingredient.quantity, unit: ingredient.unit });
    }
  });
  return { requirements: requirements, shortages: shortages };
}

function deductStockForOrder(order) {
  const result = checkRecipeStock(order);
  if (result.shortages.length) {
    return { ok: false, shortages: result.shortages };
  }
  Object.keys(result.requirements).forEach(function (ingredientId) {
    const ingredient = getIngredient(ingredientId);
    if (!ingredient) return;
    ingredient.quantity = Math.max(0, roundQty(ingredient.quantity - result.requirements[ingredientId]));
  });
  return { ok: true, shortages: [] };
}

function restoreStockForOrder(order) {
  const requirements = recipeRequirements(order);
  Object.keys(requirements).forEach(function (ingredientId) {
    const ingredient = getIngredient(ingredientId);
    if (!ingredient) return;
    ingredient.quantity = roundQty(ingredient.quantity + requirements[ingredientId]);
  });
}

function completeOrder(order) {
  if (!can("kitchenServe")) {
    toast("Your role cannot complete orders.", "error");
    return;
  }
  if (order.status !== "Served" && order.status !== "Ready") {
    toast("Only served or ready orders can be completed.", "warning");
    return;
  }
  if (!order.stockDeducted) {
    const stockResult = deductStockForOrder(order);
    if (!stockResult.ok) {
      const message = stockResult.shortages.slice(0, 3).map(function (shortage) {
        return shortage.name + " needs " + formatQty(shortage.needed) + " " + shortage.unit + " (only " + formatQty(shortage.available) + " available)";
      }).join("; ");
      toast("Cannot complete order — insufficient stock: " + message, "error");
      return;
    }
    order.stockDeducted = true;
  }
  order.status = "Completed";
  order.completedAt = new Date().toISOString();
  order.updatedAt = order.completedAt;
  order.history = Array.isArray(order.history) ? order.history : [];
  order.history.push({ status: "Completed", at: order.updatedAt, by: currentUser.name });
  addActivity("Order " + order.id + " was completed and ingredient stock was deducted.", "completed");
  saveDB();
  refreshApp();
  toast("Order " + order.id + " completed. Inventory has been updated.");
}

function setOrderStatus(orderId, status) {
  const order = DB.orders.find(function (candidate) { return candidate.id === orderId; });
  if (!order) {
    toast("Order not found.", "error");
    return;
  }

  const transitions = {
    Pending: ["Accepted"],
    Accepted: ["Preparing"],
    Preparing: ["Ready"],
    Ready: ["Served"],
    Served: ["Completed"]
  };

  if (!(transitions[order.status] || []).includes(status)) {
    toast("That status change is not allowed from " + order.status + ".", "error");
    return;
  }

  if (status === "Completed") {
    completeOrder(order);
    return;
  }

  if ((status === "Accepted" || status === "Preparing" || status === "Ready") && !can("kitchenCook")) {
    toast("Your role cannot move orders through the kitchen queue.", "error");
    return;
  }
  if (status === "Served" && !can("kitchenServe")) {
    toast("Your role cannot mark orders as served.", "error");
    return;
  }

  order.status = status;
  order.updatedAt = new Date().toISOString();
  order.history = Array.isArray(order.history) ? order.history : [];
  order.history.push({ status: status, at: order.updatedAt, by: currentUser.name });
  const messages = {
    Accepted: "Order " + order.id + " accepted by the kitchen.",
    Preparing: "Kitchen started preparing " + order.id + ".",
    Ready: "Order " + order.id + " is ready to serve.",
    Served: "Order " + order.id + " has been served."
  };
  addActivity(messages[status] || ("Order " + order.id + " → " + status), "order");
  saveDB();
  refreshApp();
  toast(messages[status] || ("Order updated to " + status + "."));
}

/* =========================================================
   Kitchen display
   ========================================================= */

function kitchenCard(order) {
  const wastedMinutes = Math.max(0, Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000));
  const urgent = wastedMinutes >= 20 && order.status !== "Ready" && order.status !== "Served";
  let actions = "";
  if (order.status === "Pending" && can("kitchenCook")) {
    actions += `<button class="btn btn-primary" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Accepted">${icon("check")} Accept Order</button>`;
  }
  if (order.status === "Accepted" && can("kitchenCook")) {
    actions += `<button class="btn btn-primary" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Preparing">${icon("kitchen")} Start Preparing</button>`;
  }
  if (order.status === "Preparing" && can("kitchenCook")) {
    actions += `<button class="btn btn-primary" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Ready">${icon("check")} Mark Ready</button>`;
  }
  if (order.status === "Ready" && can("kitchenServe")) {
    actions += `<button class="btn btn-primary" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Served">${icon("arrowRight")} Mark Served</button>`;
  }
  if (order.status === "Served" && can("kitchenServe")) {
    actions += `<button class="btn btn-primary" data-action="status-order" data-id="${escapeHTML(order.id)}" data-status="Completed">${icon("check")} Complete Order</button>`;
  }
  if ((order.status === "Pending" || order.status === "Accepted") && can("manageOrders")) {
    actions += `<button class="btn btn-danger-soft" data-action="cancel-order" data-id="${escapeHTML(order.id)}">${icon("x")} Cancel</button>`;
  }
  if (!actions) {
    actions = `<span class="status-indicator text-muted">${order.status === "Pending" ? "Waiting for kitchen" : order.status === "Ready" ? "Waiting for waiter" : "In progress"}</span>`;
  }

  return `
    <article class="kitchen-card ${urgent ? "urgent" : ""} ${order.allergy ? "has-allergy" : ""}">
      <div class="kitchen-card-top">
        <strong>${escapeHTML(order.id)}</strong>
        ${statusBadge(order.status)}
      </div>
      <h4>Table ${escapeHTML(order.table)} • ${escapeHTML(order.customerName)}</h4>
      <span class="table-tag">Waiter: ${escapeHTML(order.waiterName)}</span>
      <div class="kitchen-card-items">
        ${order.items.map(function (item) {
          return `<div class="kitchen-line"><span>${escapeHTML(item.name)}</span><strong>× ${item.qty}</strong></div>`;
        }).join("")}
      </div>
      ${order.specialInstructions ? `<div class="kitchen-instruction"><strong>Note:</strong> ${escapeHTML(order.specialInstructions)}</div>` : ""}
      ${order.allergy ? `<div class="kitchen-allergy">Allergy: ${escapeHTML(order.allergy)}</div>` : ""}
      <div class="kitchen-meta">
        <span>Placed ${formatTime(order.createdAt)}</span>
        <span>${wastedMinutes < 1 ? "Just now" : wastedMinutes + " min ago"}</span>
      </div>
      <div class="kitchen-actions">${actions}</div>
    </article>
  `;
}

function renderKitchen() {
  const newOrders = DB.orders.filter(function (order) { return order.status === "Pending" || order.status === "Accepted"; })
    .sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); });
  const preparing = DB.orders.filter(function (order) { return order.status === "Preparing"; })
    .sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); });
  const ready = DB.orders.filter(function (order) { return order.status === "Ready" || order.status === "Served"; })
    .sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); });

  function column(title, tone, count, orders, emptyText) {
    return `
      <section class="kitchen-column ${tone}">
        <div class="kitchen-column-head">
          <span class="legend-dot" style="background:${tone === "new" ? "var(--orange)" : tone === "preparing" ? "var(--blue)" : "var(--green)"}"></span>
          <h3>${title}</h3>
          <span class="count">${count}</span>
        </div>
        <div class="kitchen-column-body">
          ${orders.length ? orders.map(kitchenCard).join("") : `<div class="kitchen-empty">${icon("check")}<div>${emptyText}</div></div>`}
        </div>
      </section>
    `;
  }

  return `
    <div class="page-head">
      <div>
        <h2>Kitchen Display</h2>
        <p>Accept tickets, prepare dishes and keep the pass moving.</p>
      </div>
      <div class="page-actions">
        <span class="badge badge-completed">${icon("clock")} Live board</span>
        ${can("manageOrders") ? `<button class="btn btn-primary" data-action="open-order-modal">${icon("plus")} New Order</button>` : ""}
      </div>
    </div>

    <div class="kitchen-top">
      <div class="kitchen-legend">
        <span class="legend-item"><span class="legend-dot" style="background:var(--orange)"></span>New tickets</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--blue)"></span>On the pass</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--green)"></span>Ready to serve</span>
      </div>
      <span class="fs-11 text-muted">Signed in as ${escapeHTML(currentUser.name)} • ${roleLabel(currentUser.role)}</span>
    </div>

    <div class="kitchen-board">
      ${column("New Orders", "new", newOrders.length, newOrders, "No new tickets right now.")}
      ${column("Preparing", "preparing", preparing.length, preparing, "Nothing is on the stove.")}
      ${column("Ready", "ready", ready.length, ready, "No orders waiting at the pass.")}
    </div>
    <div class="card card-pad mt-16">
      <div class="flex-between wrap">
        <div><strong class="fs-11">How the kitchen flow works</strong><p class="fs-11 text-muted mt-0">Accept → Start Preparing → Mark Ready → Mark Served → Complete. Stock is deducted only when the order is completed.</p></div>
        ${hasAccess("orders") ? `<button class="btn btn-outline btn-sm" data-nav="orders">${icon("orders")} View Orders</button>` : ""}
      </div>
    </div>
  `;
}

/* =========================================================
   Menu management and recipes
   ========================================================= */

function getFilteredMenu() {
  const search = uiState.menuSearch.trim().toLowerCase();
  return DB.menu.filter(function (item) {
    const categoryMatch = uiState.menuCategory === "All" || item.category === uiState.menuCategory;
    const haystack = [item.name, item.category, item.description].join(" ").toLowerCase();
    return categoryMatch && (!search || haystack.includes(search));
  });
}

function menuCardHTML(item) {
  const recipe = getRecipe(item.id);
  const recipeCount = recipe ? recipe.items.length : 0;
  return `
    <article class="menu-card">
      <div class="menu-image">
        <img src="${escapeHTML(item.image || "images/default-food.svg")}" alt="${escapeHTML(item.name)}" onerror="this.src='images/default-food.svg'">
        <span class="menu-availability ${item.available ? "" : "unavailable"}">${item.available ? "Available" : "Unavailable"}</span>
        <span class="menu-category-chip">${escapeHTML(item.category)}</span>
      </div>
      <div class="menu-body">
        <div class="menu-title-row">
          <h3>${escapeHTML(item.name)}</h3>
          <span class="menu-price">${formatMoney(item.price)}</span>
        </div>
        <div class="menu-meta">
          <span>${icon("clock")} ${item.prepTime} min</span>
          <span>${icon("menu")} ${recipeCount} recipe ingredient${recipeCount === 1 ? "" : "s"}</span>
        </div>
        <p class="menu-desc">${escapeHTML(item.description || "No description added.")}</p>
        ${can("manageMenu") ? `
          <div class="menu-actions">
            <button class="icon-btn" data-action="toggle-availability" data-id="${escapeHTML(item.id)}" title="${item.available ? "Mark unavailable" : "Mark available"}">${icon(item.available ? "check" : "x")}</button>
            <button class="icon-btn" data-action="edit-menu" data-id="${escapeHTML(item.id)}" title="Edit item">${icon("edit")}</button>
            <button class="icon-btn" data-action="delete-menu" data-id="${escapeHTML(item.id)}" title="Delete item">${icon("trash")}</button>
            <button class="icon-btn" data-action="edit-recipe" data-id="${escapeHTML(item.id)}" title="Edit recipe">${icon("inventory")}</button>
            <button class="btn btn-soft recipe-btn" data-action="edit-recipe" data-id="${escapeHTML(item.id)}">Recipe</button>
          </div>
        ` : ""}
      </div>
    </article>
  `;
}

function menuGridHTML() {
  const items = getFilteredMenu();
  if (!items.length) {
    return `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">${icon("menu")}</div><h3>No menu items found</h3><p>Try another search or category, or add a new dish.</p></div>`;
  }
  return items.map(menuCardHTML).join("");
}

function renderMenu() {
  const available = DB.menu.filter(function (item) { return item.available; }).length;
  const missingRecipes = DB.menu.filter(function (item) { return !getRecipe(item.id); }).length;
  const categories = ["All", "Starters", "Main Course", "Desserts", "Beverages"];
  return `
    <div class="page-head">
      <div><h2>Menu Management</h2><p>Dishes, prices, availability and linked recipes.</p></div>
      <div class="page-actions">
        ${can("manageMenu") ? `<button class="btn btn-primary" data-action="open-menu-modal">${icon("plus")} Add Food Item</button>` : ""}
      </div>
    </div>

    <div class="stats-grid">
      ${statCard("Total Dishes", DB.menu.length, "menu", "green", "Across all categories")}
      ${statCard("Available", available, "check", "teal", "Visible for new orders")}
      ${statCard("Unavailable", DB.menu.length - available, "x", "orange", "Hidden from new orders")}
      ${statCard("Without Recipe", missingRecipes, "inventory", "red", "No inventory deduction", missingRecipes ? "warning" : "positive")}
    </div>

    <div class="toolbar">
      <div class="search-field">${icon("search")}<input type="text" id="menuSearch" placeholder="Search dishes…" value="${escapeHTML(uiState.menuSearch)}"></div>
      <select id="menuCategoryFilter" class="filter-select">
        ${categories.map(function (category) {
          return `<option value="${category}" ${uiState.menuCategory === category ? "selected" : ""}>${category === "All" ? "All categories" : category}</option>`;
        }).join("")}
      </select>
      <span class="fs-11 text-muted" id="menuResultCount">${getFilteredMenu().length} item(s)</span>
    </div>

    <div class="menu-grid" id="menuGrid">${menuGridHTML()}</div>
  `;
}

function fillMenuGrid() {
  const grid = document.getElementById("menuGrid");
  if (grid) grid.innerHTML = menuGridHTML();
  const count = document.getElementById("menuResultCount");
  if (count) count.textContent = getFilteredMenu().length + " item(s)";
}

function openMenuModal(menuId) {
  const item = menuId ? getMenuItem(menuId) : null;
  if (!can("manageMenu")) {
    toast("Your role cannot edit the menu.", "error");
    return;
  }
  const categories = ["Starters", "Main Course", "Desserts", "Beverages"];
  const currentImage = item ? item.image : MENU_IMAGES[0].path;
  const imageOptions = MENU_IMAGES.map(function (image) {
    return `<option value="${image.path}" ${currentImage === image.path ? "selected" : ""}>${image.name}</option>`;
  }).join("");

  openModal({
    title: item ? "Edit Food Item" : "Add Food Item",
    subtitle: item ? "Update dish details and availability." : "New dishes become available for orders immediately.",
    size: "large",
    body: `
      <form id="menuForm" data-id="${item ? escapeHTML(item.id) : ""}" novalidate>
        <div class="form-grid">
          <div class="form-group">
            <label for="menuName">Food Name <span class="required">*</span></label>
            <input type="text" id="menuName" placeholder="e.g. Paneer Butter Masala" value="${escapeHTML(item ? item.name : "")}" required>
          </div>
          <div class="form-group">
            <label for="menuCategory">Category <span class="required">*</span></label>
            <select id="menuCategory" required>
              ${categories.map(function (category) {
                return `<option value="${category}" ${item && item.category === category ? "selected" : ""}>${category}</option>`;
              }).join("")}
            </select>
          </div>
          <div class="form-group">
            <label for="menuPrice">Price (₹) <span class="required">*</span></label>
            <input type="number" id="menuPrice" min="1" step="1" placeholder="e.g. 280" value="${item ? item.price : ""}" required>
          </div>
          <div class="form-group">
            <label for="menuPrep">Preparation Time (minutes) <span class="required">*</span></label>
            <input type="number" id="menuPrep" min="1" max="240" step="1" placeholder="e.g. 20" value="${item ? item.prepTime : ""}" required>
          </div>
          <div class="form-group full">
            <label for="menuImage">Food Image</label>
            <select id="menuImage">${imageOptions}</select>
            <span class="form-hint">Images are stored locally in the images folder.</span>
          </div>
          <div class="form-group full">
            <label for="menuDescription">Description</label>
            <textarea id="menuDescription" placeholder="A short description for the menu card">${escapeHTML(item ? item.description : "")}</textarea>
          </div>
          <div class="form-group full">
            <label class="toggle"><input type="checkbox" id="menuAvailable" ${!item || item.available ? "checked" : ""}><span class="toggle-track"></span> Available for new orders</label>
          </div>
        </div>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" class="btn btn-primary" form="menuForm">${item ? "Save Changes" : "Add Food Item"}</button>
    `
  });
}

function saveMenu(form) {
  if (!can("manageMenu")) {
    toast("Your role cannot edit the menu.", "error");
    return;
  }
  const editingId = form.dataset.id;
  const existing = editingId ? getMenuItem(editingId) : null;
  const name = document.getElementById("menuName").value.trim();
  const category = document.getElementById("menuCategory").value;
  const price = Number(document.getElementById("menuPrice").value);
  const prepTime = Number(document.getElementById("menuPrep").value);
  const image = document.getElementById("menuImage").value;
  const description = document.getElementById("menuDescription").value.trim();
  const available = document.getElementById("menuAvailable").checked;

  if (!name) {
    toast("Food name is required.", "error");
    return;
  }
  if (DB.menu.some(function (item) { return item.name.toLowerCase() === name.toLowerCase() && item.id !== editingId; })) {
    toast("A menu item with that name already exists.", "error");
    return;
  }
  if (!Number.isFinite(price) || price <= 0) {
    toast("Price must be greater than zero.", "error");
    return;
  }
  if (!Number.isInteger(prepTime) || prepTime <= 0) {
    toast("Preparation time must be a positive number of minutes.", "error");
    return;
  }

  if (existing) {
    existing.name = name;
    existing.category = category;
    existing.price = price;
    existing.prepTime = prepTime;
    existing.image = image;
    existing.description = description;
    existing.available = available;
    addActivity("Menu item " + name + " was updated.", "menu");
    saveDB();
    closeModal();
    refreshApp();
    toast("Menu item updated.");
    return;
  }

  DB.menu.push({
    id: uid("MENU"),
    name: name,
    category: category,
    price: price,
    prepTime: prepTime,
    image: image,
    description: description,
    available: available
  });
  addActivity("New menu item " + name + " was added.", "menu");
  saveDB();
  closeModal();
  refreshApp();
  toast(name + " added to the menu.");
}

function toggleMenuAvailability(menuId) {
  if (!can("manageMenu")) {
    toast("Your role cannot change menu availability.", "error");
    return;
  }
  const item = getMenuItem(menuId);
  if (!item) return;
  item.available = !item.available;
  addActivity(item.name + " was marked " + (item.available ? "available" : "unavailable") + ".", "menu");
  saveDB();
  refreshApp();
  toast(item.name + " is now " + (item.available ? "available" : "unavailable") + ".");
}

function deleteMenuItem(menuId) {
  if (!can("manageMenu")) {
    toast("Your role cannot delete menu items.", "error");
    return;
  }
  const item = getMenuItem(menuId);
  if (!item) return;
  openConfirm("Delete Food Item", "Delete " + item.name + " from the menu? Existing orders will keep their saved item details.", "Delete Item", function () {
    DB.menu = DB.menu.filter(function (candidate) { return candidate.id !== menuId; });
    DB.recipes = DB.recipes.filter(function (recipe) { return recipe.menuId !== menuId; });
    addActivity("Menu item " + item.name + " was deleted.", "warning");
    saveDB();
    refreshApp();
    toast("Menu item deleted.");
  });
}

function openRecipeModal(menuId) {
  if (!can("manageMenu")) {
    toast("Your role cannot edit recipes.", "error");
    return;
  }
  const item = getMenuItem(menuId);
  if (!item) return;
  const recipe = getRecipe(menuId);
  const recipeMap = {};
  if (recipe) {
    recipe.items.forEach(function (recipeItem) { recipeMap[recipeItem.ingredientId] = recipeItem.quantity; });
  }

  openModal({
    title: "Recipe for " + item.name,
    subtitle: "Define how much of each ingredient one dish uses.",
    size: "large",
    body: `
      <form id="recipeForm" data-menu-id="${escapeHTML(menuId)}">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Ingredient</th><th>Current Stock</th><th style="width:150px">Qty per Dish</th></tr></thead>
            <tbody>
              ${DB.ingredients.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (ingredient) {
                return `<tr>
                  <td><span class="primary-cell">${escapeHTML(ingredient.name)}</span><span class="sub-cell">Unit: ${escapeHTML(ingredient.unit)}</span></td>
                  <td>${formatQty(ingredient.quantity)} ${escapeHTML(ingredient.unit)}</td>
                  <td><input type="number" class="recipe-qty" data-ingredient-id="${escapeHTML(ingredient.id)}" min="0" step="0.001" value="${recipeMap[ingredient.id] !== undefined ? recipeMap[ingredient.id] : 0}" aria-label="${escapeHTML(ingredient.name)} quantity"></td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
        <p class="form-hint mt-8">Enter 0 for ingredients not used in this dish. Stock is deducted only when an order is completed.</p>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" class="btn btn-primary" form="recipeForm">Save Recipe</button>
    `
  });
}

function saveRecipe(form) {
  if (!can("manageMenu")) {
    toast("Your role cannot edit recipes.", "error");
    return;
  }
  const menuId = form.dataset.menuId;
  const item = getMenuItem(menuId);
  const inputs = Array.from(document.querySelectorAll(".recipe-qty"));
  const items = [];
  for (const input of inputs) {
    const quantity = Number(input.value);
    if (!Number.isFinite(quantity) || quantity < 0) {
      toast("Recipe quantities cannot be negative.", "error");
      return;
    }
    if (quantity > 0) {
      items.push({ ingredientId: input.dataset.ingredientId, quantity: roundQty(quantity) });
    }
  }
  DB.recipes = DB.recipes.filter(function (recipe) { return recipe.menuId !== menuId; });
  if (items.length) {
    DB.recipes.push({ menuId: menuId, items: items, updatedAt: new Date().toISOString() });
  }
  addActivity("Recipe for " + (item ? item.name : "a menu item") + " was updated.", "menu");
  saveDB();
  closeModal();
  refreshApp();
  toast(items.length ? "Recipe saved. Ingredients will deduct when orders are completed." : "Recipe cleared for this menu item.");
}

/* =========================================================
   Inventory management
   ========================================================= */

function stockStatus(ingredient) {
  if (ingredient.quantity <= 0) return "Out of Stock";
  if (ingredient.quantity <= ingredient.reorderLevel) return "Low Stock";
  if (daysUntil(ingredient.expiryDate) <= LOW_STOCK_DAYS) return "Expiring Soon";
  return "In Stock";
}

function getFilteredIngredients() {
  const search = uiState.inventorySearch.trim().toLowerCase();
  return DB.ingredients.slice().sort(function (a, b) {
    return a.name.localeCompare(b.name);
  }).filter(function (ingredient) {
    const matchesSearch = !search || ingredient.name.toLowerCase().includes(search);
    const status = stockStatus(ingredient);
    const matchesFilter = uiState.inventoryFilter === "All" || status === uiState.inventoryFilter;
    return matchesSearch && matchesFilter;
  });
}

function ingredientRowsHTML() {
  const ingredients = getFilteredIngredients();
  if (!ingredients.length) {
    return `<tr><td colspan="8"><div class="table-empty">${icon("inventory")}<strong>No ingredients found</strong><span>Try another search or stock filter.</span></div></td></tr>`;
  }
  return ingredients.map(function (ingredient) {
    const status = stockStatus(ingredient);
    const percent = Math.max(0, Math.min(100, (ingredient.quantity / Math.max(ingredient.reorderLevel * 3, 1)) * 100));
    const expiryDays = daysUntil(ingredient.expiryDate);
    return `
      <tr>
        <td>
          <div class="ingredient-name">
            <span class="ingredient-avatar">${escapeHTML(initials(ingredient.name))}</span>
            <div><span class="primary-cell">${escapeHTML(ingredient.name)}</span><span class="sub-cell">₹${formatQty(ingredient.costPerUnit)} / ${escapeHTML(ingredient.unit)}</span></div>
          </div>
        </td>
        <td>
          <div class="stock-bar">
            <div class="bar-track"><div class="bar-fill ${status === "Low Stock" ? "orange" : status === "Out of Stock" ? "red" : ""}" style="width:${percent}%"></div></div>
            <small>${formatQty(ingredient.quantity)} ${escapeHTML(ingredient.unit)}</small>
          </div>
        </td>
        <td>${formatQty(ingredient.reorderLevel)} ${escapeHTML(ingredient.unit)}</td>
        <td>
          <span class="${expiryDays <= LOW_STOCK_DAYS ? "text-orange fw-600" : ""}">${formatDate(ingredient.expiryDate)}</span>
          <span class="sub-cell">${expiryDays <= LOW_STOCK_DAYS ? "Expires in " + Math.max(expiryDays, 0) + " day(s)" : "OK"}</span>
        </td>
        <td>${statusBadge(status)}</td>
        <td>
          ${can("manageInventory") ? `<div class="table-actions">
            <button class="icon-btn" data-action="update-stock" data-id="${escapeHTML(ingredient.id)}" title="Update stock">${icon("refresh")}</button>
            <button class="icon-btn" data-action="edit-ingredient" data-id="${escapeHTML(ingredient.id)}" title="Edit ingredient">${icon("edit")}</button>
            <button class="icon-btn" data-action="open-purchase" data-id="${escapeHTML(ingredient.id)}" title="Record purchase">${icon("suppliers")}</button>
            <button class="icon-btn" data-action="delete-ingredient" data-id="${escapeHTML(ingredient.id)}" title="Delete ingredient">${icon("trash")}</button>
          </div>` : `<span class="text-muted fs-11">View only</span>`}
        </td>
      </tr>
    `;
  }).join("");
}

function renderInventory() {
  const total = DB.ingredients.length;
  const available = DB.ingredients.filter(function (ingredient) { return stockStatus(ingredient) === "In Stock"; }).length;
  const low = DB.ingredients.filter(function (ingredient) { return stockStatus(ingredient) === "Low Stock"; }).length;
  const out = DB.ingredients.filter(function (ingredient) { return stockStatus(ingredient) === "Out of Stock"; }).length;
  const expiring = DB.ingredients.filter(function (ingredient) { return daysUntil(ingredient.expiryDate) <= LOW_STOCK_DAYS; }).length;

  return `
    <div class="page-head">
      <div><h2>Inventory Management</h2><p>Stock levels, expiry dates, purchases and recipe consumption.</p></div>
      <div class="page-actions">
        ${can("manageInventory") ? `<button class="btn btn-primary" data-action="open-ingredient-modal">${icon("plus")} Add Ingredient</button>` : ""}
        ${can("manageInventory") ? `<button class="btn btn-outline" data-action="open-purchase">${icon("suppliers")} Record Purchase</button>` : ""}
        ${can("manageWastage") ? `<button class="btn btn-outline" data-action="open-wastage-modal">${icon("wastage")} Record Wastage</button>` : ""}
      </div>
    </div>

    <div class="stats-grid five">
      ${statCard("Total Ingredients", total, "inventory", "green", "Tracked items")}
      ${statCard("Available", available, "check", "teal", "Healthy stock levels")}
      ${statCard("Low Stock", low, "alert", "orange", "At or below reorder", low ? "warning" : "positive")}
      ${statCard("Out of Stock", out, "x", "red", "Needs a purchase", out ? "danger" : "positive")}
      ${statCard("Expiring Soon", expiring, "clock", "purple", "Within 7 days", expiring ? "warning" : "positive")}
    </div>

    <section class="card">
      <div class="panel-head">
        <div><h3>Ingredient Stock</h3><p>All quantities are updated from purchases, wastage and completed recipes.</p></div>
        <span class="badge badge-neutral badge-plain">${DB.ingredients.length} ingredients</span>
      </div>
      <div class="panel-body" style="padding-bottom:0">
        <div class="toolbar">
          <div class="search-field">${icon("search")}<input type="text" id="inventorySearch" placeholder="Search ingredients…" value="${escapeHTML(uiState.inventorySearch)}"></div>
          <select id="inventoryFilter" class="filter-select">
            ${["All", "In Stock", "Low Stock", "Out of Stock", "Expiring Soon"].map(function (filter) {
              return `<option value="${filter}" ${uiState.inventoryFilter === filter ? "selected" : ""}>${filter === "All" ? "All stock statuses" : filter}</option>`;
            }).join("")}
          </select>
          <span class="fs-11 text-muted" id="inventoryResultCount">${getFilteredIngredients().length} shown</span>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Ingredient</th><th>Stock Level</th><th>Reorder Level</th><th>Expiry</th><th>Status</th><th></th></tr></thead>
          <tbody id="inventoryTableBody">${ingredientRowsHTML()}</tbody>
        </table>
      </div>
    </section>

    <div class="card card-pad mt-16">
      <div class="flex-between wrap">
        <div>
          <strong class="fs-11">Recipe-based deduction formula</strong>
          <p class="fs-11 text-muted mt-0">New Stock = Current Stock − (Ingredient Quantity Required × Number of Dishes). Stock never goes below zero and is deducted only once per completed order.</p>
        </div>
        <span class="badge badge-completed">Automatic</span>
      </div>
    </div>
  `;
}

function fillInventoryRows() {
  const body = document.getElementById("inventoryTableBody");
  if (!body) return;
  body.innerHTML = ingredientRowsHTML();
  const count = document.getElementById("inventoryResultCount");
  if (count) count.textContent = getFilteredIngredients().length + " shown";
}

function openIngredientModal(ingredientId) {
  if (!can("manageInventory")) {
    toast("Your role cannot edit inventory.", "error");
    return;
  }
  const ingredient = ingredientId ? getIngredient(ingredientId) : null;
  const units = ["kg", "g", "L", "ml", "pcs", "pack"];
  openModal({
    title: ingredient ? "Edit Ingredient" : "Add Ingredient",
    subtitle: "Keep stock units and expiry dates accurate for recipe deductions.",
    body: `
      <form id="ingredientForm" data-id="${ingredient ? escapeHTML(ingredient.id) : ""}" novalidate>
        <div class="form-grid">
          <div class="form-group full">
            <label for="ingredientName">Ingredient Name <span class="required">*</span></label>
            <input type="text" id="ingredientName" placeholder="e.g. Paneer" value="${escapeHTML(ingredient ? ingredient.name : "")}" required>
          </div>
          <div class="form-group">
            <label for="ingredientQuantity">Available Quantity <span class="required">*</span></label>
            <input type="number" id="ingredientQuantity" min="0" step="0.001" value="${ingredient ? ingredient.quantity : ""}" required>
          </div>
          <div class="form-group">
            <label for="ingredientUnit">Measurement Unit</label>
            <select id="ingredientUnit">
              ${units.map(function (unit) { return `<option value="${unit}" ${ingredient && ingredient.unit === unit ? "selected" : ""}>${unit}</option>`; }).join("")}
            </select>
          </div>
          <div class="form-group">
            <label for="ingredientReorder">Reorder Level <span class="required">*</span></label>
            <input type="number" id="ingredientReorder" min="0" step="0.001" value="${ingredient ? ingredient.reorderLevel : ""}" required>
          </div>
          <div class="form-group">
            <label for="ingredientCost">Cost per Unit (₹) <span class="required">*</span></label>
            <input type="number" id="ingredientCost" min="0" step="0.01" value="${ingredient ? ingredient.costPerUnit : ""}" required>
          </div>
          <div class="form-group full">
            <label for="ingredientExpiry">Expiry Date <span class="required">*</span></label>
            <input type="date" id="ingredientExpiry" value="${ingredient ? ingredient.expiryDate : todayISO()}" required>
          </div>
        </div>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" class="btn btn-primary" form="ingredientForm">${ingredient ? "Save Changes" : "Add Ingredient"}</button>
    `
  });
}

function saveIngredient(form) {
  if (!can("manageInventory")) {
    toast("Your role cannot edit inventory.", "error");
    return;
  }
  const editingId = form.dataset.id;
  const existing = editingId ? getIngredient(editingId) : null;
  const name = document.getElementById("ingredientName").value.trim();
  const quantity = Number(document.getElementById("ingredientQuantity").value);
  const unit = document.getElementById("ingredientUnit").value;
  const reorderLevel = Number(document.getElementById("ingredientReorder").value);
  const costPerUnit = Number(document.getElementById("ingredientCost").value);
  const expiryDate = document.getElementById("ingredientExpiry").value;

  if (!name) {
    toast("Ingredient name is required.", "error");
    return;
  }
  if (DB.ingredients.some(function (ingredient) { return ingredient.name.toLowerCase() === name.toLowerCase() && ingredient.id !== editingId; })) {
    toast("An ingredient with that name already exists.", "error");
    return;
  }
  if (!Number.isFinite(quantity) || quantity < 0) {
    toast("Available quantity cannot be negative.", "error");
    return;
  }
  if (!Number.isFinite(reorderLevel) || reorderLevel < 0) {
    toast("Reorder level must be zero or greater.", "error");
    return;
  }
  if (!Number.isFinite(costPerUnit) || costPerUnit < 0) {
    toast("Cost per unit must be zero or greater.", "error");
    return;
  }
  if (!expiryDate) {
    toast("Expiry date is required.", "error");
    return;
  }

  if (existing) {
    existing.name = name;
    existing.quantity = roundQty(quantity);
    existing.unit = unit;
    existing.reorderLevel = roundQty(reorderLevel);
    existing.costPerUnit = costPerUnit;
    existing.expiryDate = expiryDate;
    addActivity("Ingredient " + name + " was updated.", "inventory");
    saveDB();
    closeModal();
    refreshApp();
    toast("Ingredient updated.");
    return;
  }

  DB.ingredients.push({
    id: uid("ING"),
    name: name,
    quantity: roundQty(quantity),
    unit: unit,
    reorderLevel: roundQty(reorderLevel),
    costPerUnit: costPerUnit,
    expiryDate: expiryDate
  });
  addActivity("New ingredient " + name + " was added to inventory.", "inventory");
  saveDB();
  closeModal();
  refreshApp();
  toast(name + " added to inventory.");
}

function openStockModal(ingredientId) {
  if (!can("manageInventory")) {
    toast("Your role cannot update stock.", "error");
    return;
  }
  const ingredient = getIngredient(ingredientId);
  if (!ingredient) return;
  openModal({
    title: "Update Stock",
    subtitle: "Set the current physical quantity for " + ingredient.name + ".",
    size: "small",
    body: `
      <form id="stockForm" data-id="${escapeHTML(ingredient.id)}" novalidate>
        <div class="detail-box mb-16"><span>Current stock</span><strong>${formatQty(ingredient.quantity)} ${escapeHTML(ingredient.unit)}</strong></div>
        <div class="form-group">
          <label for="stockQuantity">New Quantity (${escapeHTML(ingredient.unit)}) <span class="required">*</span></label>
          <input type="number" id="stockQuantity" min="0" step="0.001" value="${ingredient.quantity}" required>
          <span class="form-hint">Negative quantities are not allowed.</span>
        </div>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" class="btn btn-primary" form="stockForm">Update Stock</button>
    `
  });
}

function saveStock(form) {
  if (!can("manageInventory")) {
    toast("Your role cannot update stock.", "error");
    return;
  }
  const ingredient = getIngredient(form.dataset.id);
  if (!ingredient) return;
  const quantity = Number(document.getElementById("stockQuantity").value);
  if (!Number.isFinite(quantity) || quantity < 0) {
    toast("Stock quantity must be zero or greater.", "error");
    return;
  }
  const oldQuantity = ingredient.quantity;
  ingredient.quantity = roundQty(quantity);
  addActivity(ingredient.name + " stock updated from " + formatQty(oldQuantity) + " to " + formatQty(quantity) + " " + ingredient.unit + ".", "inventory");
  saveDB();
  closeModal();
  refreshApp();
  toast("Stock updated for " + ingredient.name + ".");
}

function deleteIngredient(ingredientId) {
  if (!can("manageInventory")) {
    toast("Your role cannot delete ingredients.", "error");
    return;
  }
  const ingredient = getIngredient(ingredientId);
  if (!ingredient) return;
  openConfirm("Delete Ingredient", "Delete " + ingredient.name + "? It will also be removed from every recipe. Historical purchases and wastage records will remain.", "Delete Ingredient", function () {
    DB.ingredients = DB.ingredients.filter(function (candidate) { return candidate.id !== ingredientId; });
    DB.recipes.forEach(function (recipe) {
      recipe.items = recipe.items.filter(function (recipeItem) { return recipeItem.ingredientId !== ingredientId; });
    });
    DB.recipes = DB.recipes.filter(function (recipe) { return recipe.items.length > 0; });
    addActivity("Ingredient " + ingredient.name + " was deleted.", "warning");
    saveDB();
    refreshApp();
    toast("Ingredient deleted.");
  });
}

function openPurchaseModal(prefilledIngredientId, prefilledSupplierId) {
  if (!can("manageInventory")) {
    toast("Your role cannot record purchases.", "error");
    return;
  }
  if (!DB.suppliers.length) {
    toast("Add a supplier before recording a purchase.", "warning");
    return;
  }
  if (!DB.ingredients.length) {
    toast("Add an ingredient before recording a purchase.", "warning");
    return;
  }
  const ingredient = prefilledIngredientId ? getIngredient(prefilledIngredientId) : DB.ingredients[0];
  openModal({
    title: "Record Purchase",
    subtitle: "Purchased quantities are added to ingredient stock immediately.",
    body: `
      <form id="purchaseForm" novalidate>
        <div class="form-grid">
          <div class="form-group full">
            <label for="purchaseSupplier">Supplier <span class="required">*</span></label>
            <select id="purchaseSupplier">
              ${DB.suppliers.map(function (supplier) {
                return `<option value="${escapeHTML(supplier.id)}" ${prefilledSupplierId === supplier.id ? "selected" : ""}>${escapeHTML(supplier.name)}</option>`;
              }).join("")}
            </select>
          </div>
          <div class="form-group full">
            <label for="purchaseIngredient">Ingredient <span class="required">*</span></label>
            <select id="purchaseIngredient">
              ${DB.ingredients.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (item) {
                return `<option value="${escapeHTML(item.id)}" ${ingredient && ingredient.id === item.id ? "selected" : ""}>${escapeHTML(item.name)} (${formatQty(item.quantity)} ${escapeHTML(item.unit)} in stock)</option>`;
              }).join("")}
            </select>
          </div>
          <div class="form-group">
            <label for="purchaseQuantity">Quantity <span class="required">*</span></label>
            <input type="number" id="purchaseQuantity" min="0.001" step="0.001" placeholder="e.g. 10" required>
          </div>
          <div class="form-group">
            <label for="purchaseUnitCost">Unit Cost (₹) <span class="required">*</span></label>
            <input type="number" id="purchaseUnitCost" min="0" step="0.01" value="${ingredient ? ingredient.costPerUnit : ""}" required>
          </div>
          <div class="form-group full">
            <label for="purchaseDate">Purchase Date <span class="required">*</span></label>
            <input type="date" id="purchaseDate" value="${todayISO()}" required>
          </div>
        </div>
        <div class="order-total-box">
          <span>Purchase total</span>
          <strong id="purchaseTotal">₹0</strong>
        </div>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" class="btn btn-primary" form="purchaseForm">Save Purchase</button>
    `
  });
  updatePurchaseTotal();
}

function updatePurchaseTotal() {
  const quantity = Number((document.getElementById("purchaseQuantity") || {}).value) || 0;
  const unitCost = Number((document.getElementById("purchaseUnitCost") || {}).value) || 0;
  const total = document.getElementById("purchaseTotal");
  if (total) total.textContent = formatMoney(quantity * unitCost);
}

function savePurchase(form) {
  if (!can("manageInventory")) {
    toast("Your role cannot record purchases.", "error");
    return;
  }
  const supplierId = document.getElementById("purchaseSupplier").value;
  const ingredientId = document.getElementById("purchaseIngredient").value;
  const quantity = Number(document.getElementById("purchaseQuantity").value);
  const unitCost = Number(document.getElementById("purchaseUnitCost").value);
  const date = document.getElementById("purchaseDate").value;
  const supplier = DB.suppliers.find(function (candidate) { return candidate.id === supplierId; });
  const ingredient = getIngredient(ingredientId);

  if (!supplier) {
    toast("Please choose a supplier.", "error");
    return;
  }
  if (!ingredient) {
    toast("Please choose an ingredient.", "error");
    return;
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    toast("Purchase quantity must be greater than zero.", "error");
    return;
  }
  if (!Number.isFinite(unitCost) || unitCost < 0) {
    toast("Unit cost cannot be negative.", "error");
    return;
  }
  if (!date) {
    toast("Purchase date is required.", "error");
    return;
  }

  const total = Math.round(quantity * unitCost * 100) / 100;
  ingredient.quantity = roundQty(ingredient.quantity + quantity);
  ingredient.costPerUnit = unitCost;
  DB.purchases.push({
    id: uid("PUR"),
    supplierId: supplier.id,
    supplierName: supplier.name,
    ingredientId: ingredient.id,
    ingredientName: ingredient.name,
    quantity: roundQty(quantity),
    unit: ingredient.unit,
    unitCost: unitCost,
    total: total,
    date: date
  });
  if (!supplier.ingredients.includes(ingredient.name)) {
    supplier.ingredients.push(ingredient.name);
  }
  addActivity("Purchase recorded: " + formatQty(quantity) + " " + ingredient.unit + " of " + ingredient.name + " from " + supplier.name + ".", "inventory");
  saveDB();
  closeModal();
  refreshApp();
  toast("Purchase recorded and stock updated.");
}

/* =========================================================
   Supplier management
   ========================================================= */

function renderSuppliers() {
  const totalSpend = DB.purchases.reduce(function (sum, purchase) { return sum + Number(purchase.total || 0); }, 0);
  return `
    <div class="page-head">
      <div><h2>Supplier Management</h2><p>Contacts, supplied ingredients and purchase history.</p></div>
      <div class="page-actions">
        ${can("manageSuppliers") ? `<button class="btn btn-primary" data-action="open-supplier-modal">${icon("plus")} Add Supplier</button>` : ""}
        ${can("manageInventory") ? `<button class="btn btn-outline" data-action="open-purchase">${icon("suppliers")} Record Purchase</button>` : ""}
      </div>
    </div>

    <div class="stats-grid">
      ${statCard("Suppliers", DB.suppliers.length, "suppliers", "green", "Active vendor contacts")}
      ${statCard("Purchase Records", DB.purchases.length, "receipt", "blue", "All recorded purchases")}
      ${statCard("Total Spend", formatMoney(totalSpend), "rupee", "purple", "Across all suppliers")}
      ${statCard("Ingredients Supplied", new Set(DB.suppliers.flatMap(function (supplier) { return supplier.ingredients; })).size, "inventory", "teal", "Unique ingredient names")}
    </div>

    <div class="supplier-grid">
      ${DB.suppliers.length ? DB.suppliers.map(function (supplier) {
        const supplierPurchases = DB.purchases.filter(function (purchase) { return purchase.supplierId === supplier.id; });
        const spend = supplierPurchases.reduce(function (sum, purchase) { return sum + Number(purchase.total || 0); }, 0);
        return `
          <article class="supplier-card">
            <div class="supplier-top">
              <span class="supplier-icon">${icon("suppliers")}</span>
              <div style="flex:1;min-width:0">
                <h3>${escapeHTML(supplier.name)}</h3>
                <span>${supplierPurchases.length} purchase${supplierPurchases.length === 1 ? "" : "s"} • ${formatMoney(spend)} spend</span>
              </div>
            </div>
            <div class="supplier-detail">${icon("phone")}<span>${escapeHTML(supplier.phone)}</span></div>
            <div class="supplier-detail">${icon("pin")}<span>${escapeHTML(supplier.address)}</span></div>
            <div class="supplier-tags">
              ${supplier.ingredients.slice(0, 6).map(function (ingredient) { return `<span class="supplier-tag">${escapeHTML(ingredient)}</span>`; }).join("")}
              ${supplier.ingredients.length > 6 ? `<span class="supplier-tag">+${supplier.ingredients.length - 6} more</span>` : ""}
            </div>
            <div class="supplier-actions">
              <button class="btn btn-outline btn-xs" data-action="view-supplier" data-id="${escapeHTML(supplier.id)}">${icon("eye")} Details</button>
              ${can("manageInventory") ? `<button class="btn btn-soft btn-xs" data-action="open-purchase" data-supplier-id="${escapeHTML(supplier.id)}">${icon("plus")} Purchase</button>` : ""}
              ${can("manageSuppliers") ? `<button class="btn btn-ghost btn-xs" data-action="edit-supplier" data-id="${escapeHTML(supplier.id)}" title="Edit supplier">${icon("edit")}</button>
              <button class="btn btn-ghost btn-xs" data-action="delete-supplier" data-id="${escapeHTML(supplier.id)}" title="Delete supplier">${icon("trash")}</button>` : ""}
            </div>
          </article>
        `;
      }).join("") : `<div class="empty-state card" style="grid-column:1/-1"><div class="empty-icon">${icon("suppliers")}</div><h3>No suppliers yet</h3><p>Add your first supplier to start recording purchases.</p></div>`}
    </div>
  `;
}

function openSupplierModal(supplierId) {
  if (!can("manageSuppliers")) {
    toast("Your role cannot edit suppliers.", "error");
    return;
  }
  const supplier = supplierId ? DB.suppliers.find(function (candidate) { return candidate.id === supplierId; }) : null;
  openModal({
    title: supplier ? "Edit Supplier" : "Add Supplier",
    subtitle: "Supplier contact details and the ingredients they provide.",
    body: `
      <form id="supplierForm" data-id="${supplier ? escapeHTML(supplier.id) : ""}" novalidate>
        <div class="form-grid">
          <div class="form-group full">
            <label for="supplierName">Supplier Name <span class="required">*</span></label>
            <input type="text" id="supplierName" placeholder="e.g. FreshFarm Dairy" value="${escapeHTML(supplier ? supplier.name : "")}" required>
          </div>
          <div class="form-group">
            <label for="supplierPhone">Phone Number <span class="required">*</span></label>
            <input type="tel" id="supplierPhone" placeholder="+91 98765 43210" value="${escapeHTML(supplier ? supplier.phone : "")}" required>
          </div>
          <div class="form-group">
            <label for="supplierAddress">Address <span class="required">*</span></label>
            <input type="text" id="supplierAddress" placeholder="Market / city" value="${escapeHTML(supplier ? supplier.address : "")}" required>
          </div>
          <div class="form-group full">
            <label for="supplierIngredients">Ingredients Supplied <span class="required">*</span></label>
            <input type="text" id="supplierIngredients" placeholder="Paneer, Milk, Cream" value="${escapeHTML(supplier ? supplier.ingredients.join(", ") : "")}" required>
            <span class="form-hint">Separate ingredient names with commas.</span>
          </div>
        </div>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" class="btn btn-primary" form="supplierForm">${supplier ? "Save Changes" : "Add Supplier"}</button>
    `
  });
}

function saveSupplier(form) {
  if (!can("manageSuppliers")) {
    toast("Your role cannot edit suppliers.", "error");
    return;
  }
  const editingId = form.dataset.id;
  const existing = editingId ? DB.suppliers.find(function (supplier) { return supplier.id === editingId; }) : null;
  const name = document.getElementById("supplierName").value.trim();
  const phone = document.getElementById("supplierPhone").value.trim();
  const address = document.getElementById("supplierAddress").value.trim();
  const ingredients = document.getElementById("supplierIngredients").value.split(",").map(function (item) { return item.trim(); }).filter(Boolean);

  if (!name) {
    toast("Supplier name is required.", "error");
    return;
  }
  if (phone.replace(/\D/g, "").length < 7) {
    toast("Please enter a valid phone number.", "error");
    return;
  }
  if (!address) {
    toast("Supplier address is required.", "error");
    return;
  }
  if (!ingredients.length) {
    toast("Add at least one supplied ingredient.", "error");
    return;
  }

  if (existing) {
    existing.name = name;
    existing.phone = phone;
    existing.address = address;
    existing.ingredients = ingredients;
    addActivity("Supplier " + name + " was updated.", "supplier");
    saveDB();
    closeModal();
    refreshApp();
    toast("Supplier updated.");
    return;
  }

  DB.suppliers.push({
    id: uid("SUP"),
    name: name,
    phone: phone,
    address: address,
    ingredients: ingredients
  });
  addActivity("New supplier " + name + " was added.", "supplier");
  saveDB();
  closeModal();
  refreshApp();
  toast("Supplier added.");
}

function viewSupplierModal(supplierId) {
  const supplier = DB.suppliers.find(function (candidate) { return candidate.id === supplierId; });
  if (!supplier) return;
  const purchases = DB.purchases.filter(function (purchase) { return purchase.supplierId === supplierId; })
    .sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  const spend = purchases.reduce(function (sum, purchase) { return sum + Number(purchase.total || 0); }, 0);
  openModal({
    title: supplier.name,
    subtitle: "Supplier details and purchase history",
    size: "large",
    body: `
      <div class="order-detail-grid">
        <div class="detail-box"><span>Phone</span><strong>${escapeHTML(supplier.phone)}</strong></div>
        <div class="detail-box"><span>Address</span><strong>${escapeHTML(supplier.address)}</strong></div>
        <div class="detail-box"><span>Total purchases</span><strong>${purchases.length}</strong></div>
        <div class="detail-box"><span>Total spend</span><strong>${formatMoney(spend)}</strong></div>
        <div class="detail-box full"><span>Ingredients supplied</span><strong style="font-weight:500;line-height:1.6">${escapeHTML(supplier.ingredients.join(", "))}</strong></div>
      </div>
      <div class="fieldset-title">Purchase History</div>
      <div class="table-wrap mt-8">
        <table class="data-table">
          <thead><tr><th>Date</th><th>Ingredient</th><th>Qty</th><th>Total</th></tr></thead>
          <tbody>
            ${purchases.length ? purchases.map(function (purchase) {
              return `<tr><td>${formatDate(purchase.date)}</td><td class="primary-cell">${escapeHTML(purchase.ingredientName)}</td><td>${formatQty(purchase.quantity)} ${escapeHTML(purchase.unit)}</td><td class="primary-cell">${formatMoney(purchase.total)}</td></tr>`;
            }).join("") : `<tr><td colspan="4"><div class="table-empty"><span>No purchase records for this supplier yet.</span></div></td></tr>`}
          </tbody>
        </table>
      </div>
    `,
    footer: `
      <button class="btn btn-outline" data-action="close-modal">Close</button>
      ${can("manageInventory") ? `<button class="btn btn-primary" data-action="open-purchase" data-supplier-id="${escapeHTML(supplier.id)}">Record Purchase</button>` : ""}
    `
  });
}

function deleteSupplier(supplierId) {
  if (!can("manageSuppliers")) {
    toast("Your role cannot delete suppliers.", "error");
    return;
  }
  const supplier = DB.suppliers.find(function (candidate) { return candidate.id === supplierId; });
  if (!supplier) return;
  openConfirm("Delete Supplier", "Delete " + supplier.name + "? Historical purchase records will be kept.", "Delete Supplier", function () {
    DB.suppliers = DB.suppliers.filter(function (candidate) { return candidate.id !== supplierId; });
    addActivity("Supplier " + supplier.name + " was deleted.", "warning");
    saveDB();
    refreshApp();
    toast("Supplier deleted.");
  });
}

/* =========================================================
   Wastage management
   ========================================================= */

function getFilteredWastage() {
  const search = uiState.wastageSearch.trim().toLowerCase();
  return DB.wastage.slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); }).filter(function (record) {
    return !search || [record.ingredientName, record.reason].join(" ").toLowerCase().includes(search);
  });
}

function wastageRowsHTML() {
  const records = getFilteredWastage();
  if (!records.length) {
    return `<tr><td colspan="6"><div class="table-empty">${icon("wastage")}<strong>No wastage records</strong><span>Record waste to understand ingredient loss.</span></div></td></tr>`;
  }
  return records.map(function (record) {
    return `
      <tr>
        <td class="primary-cell">${escapeHTML(record.ingredientName)}</td>
        <td>${formatQty(record.quantity)} ${escapeHTML(record.unit)}</td>
        <td>${escapeHTML(record.reason)}</td>
        <td>${formatDate(record.date)}</td>
        <td class="primary-cell">${formatMoney(record.cost)}</td>
        <td>
          ${can("manageWastage") ? `<div class="table-actions">
            <button class="icon-btn" data-action="edit-wastage" data-id="${escapeHTML(record.id)}" title="Edit record">${icon("edit")}</button>
            <button class="icon-btn" data-action="delete-wastage" data-id="${escapeHTML(record.id)}" title="Delete record">${icon("trash")}</button>
          </div>` : `<span class="text-muted fs-11">View only</span>`}
        </td>
      </tr>
    `;
  }).join("");
}

function renderWastage() {
  const totalCost = DB.wastage.reduce(function (sum, record) { return sum + Number(record.cost || 0); }, 0);
  const monthCost = DB.wastage.filter(function (record) {
    return new Date(record.date + "T12:00:00") >= startOfMonth();
  }).reduce(function (sum, record) { return sum + Number(record.cost || 0); }, 0);
  const reasonTotals = {};
  DB.wastage.forEach(function (record) {
    reasonTotals[record.reason] = (reasonTotals[record.reason] || 0) + Number(record.cost || 0);
  });
  const reasons = Object.keys(reasonTotals).map(function (reason) {
    return { reason: reason, cost: reasonTotals[reason] };
  }).sort(function (a, b) { return b.cost - a.cost; }).slice(0, 5);
  const maxReason = reasons.length ? reasons[0].cost : 1;

  const ingredientTotals = {};
  DB.wastage.forEach(function (record) {
    ingredientTotals[record.ingredientName] = (ingredientTotals[record.ingredientName] || 0) + Number(record.cost || 0);
  });
  const topIngredients = Object.keys(ingredientTotals).map(function (name) {
    return { name: name, cost: ingredientTotals[name] };
  }).sort(function (a, b) { return b.cost - a.cost; }).slice(0, 5);

  return `
    <div class="page-head">
      <div><h2>Wastage Management</h2><p>Record ingredient loss and see where money is being wasted.</p></div>
      <div class="page-actions">
        ${can("manageWastage") ? `<button class="btn btn-primary" data-action="open-wastage-modal">${icon("plus")} Record Wastage</button>` : ""}
      </div>
    </div>

    <div class="stats-grid">
      ${statCard("Total Wastage Cost", formatMoney(totalCost), "wastage", "red", "All recorded waste")}
      ${statCard("Wastage Records", DB.wastage.length, "receipt", "orange", "Entries in history")}
      ${statCard("This Month", formatMoney(monthCost), "calendar", "blue", "Current month cost")}
      ${statCard("Affected Ingredients", Object.keys(ingredientTotals).length, "inventory", "purple", "Unique ingredients wasted")}
    </div>

    <div class="wastage-summary-grid">
      <section class="card">
        <div class="panel-head"><div><h3>Wastage Summary by Reason</h3><p>Where ingredient loss is coming from</p></div></div>
        <div class="panel-body wastage-reasons">
          ${reasons.length ? reasons.map(function (entry, index) {
            return `<div class="reason-row">
              <span>${escapeHTML(entry.reason)}</span>
              <div class="bar-track"><div class="bar-fill ${index === 0 ? "red" : "orange"}" style="width:${Math.max(5, (entry.cost / maxReason) * 100)}%"></div></div>
              <strong>${formatMoney(entry.cost)}</strong>
            </div>`;
          }).join("") : `<div class="empty-state"><p>No wastage summary yet.</p></div>`}
        </div>
      </section>
      <section class="card">
        <div class="panel-head"><div><h3>Top Wasted Ingredients</h3><p>Ranked by estimated cost</p></div></div>
        <div class="panel-body">
          ${topIngredients.length ? `<div class="mini-list">${topIngredients.map(function (entry) {
            return `<div class="mini-item"><span class="mini-icon red">${escapeHTML(initials(entry.name))}</span><div class="mini-main"><strong>${escapeHTML(entry.name)}</strong><span>Estimated loss</span></div><div class="mini-side"><strong>${formatMoney(entry.cost)}</strong></div></div>`;
          }).join("")}</div>` : `<div class="empty-state"><p>No ingredient losses recorded.</p></div>`}
        </div>
      </section>
      <section class="card">
        <div class="panel-head"><div><h3>Total Wastage</h3><p>All-time estimated value</p></div></div>
        <div class="panel-body">
          <div class="sales-highlight" style="background:linear-gradient(135deg,#8f372f,#cf493f)">
            <span>Estimated loss</span>
            <strong>${formatMoney(totalCost)}</strong>
            <small>${DB.wastage.length} wastage record${DB.wastage.length === 1 ? "" : "s"}</small>
          </div>
          <p class="fs-11 text-muted">Recording wastage immediately reduces the available ingredient stock. Editing or deleting a record adjusts stock back accordingly.</p>
        </div>
      </section>
    </div>

    <section class="card mt-16">
      <div class="panel-head">
        <div><h3>Wastage History</h3><p>Every recorded loss, newest first</p></div>
        <span class="badge badge-neutral badge-plain">${DB.wastage.length} records</span>
      </div>
      <div class="panel-body" style="padding-bottom:0">
        <div class="toolbar">
          <div class="search-field">${icon("search")}<input type="text" id="wastageSearch" placeholder="Search ingredient or reason…" value="${escapeHTML(uiState.wastageSearch)}"></div>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Ingredient</th><th>Wasted Qty</th><th>Reason</th><th>Date</th><th>Estimated Cost</th><th></th></tr></thead>
          <tbody id="wastageTableBody">${wastageRowsHTML()}</tbody>
        </table>
      </div>
    </section>
  `;
}

function fillWastageRows() {
  const body = document.getElementById("wastageTableBody");
  if (body) body.innerHTML = wastageRowsHTML();
}

function openWastageModal(wastageId) {
  if (!can("manageWastage")) {
    toast("Your role cannot record wastage.", "error");
    return;
  }
  if (!DB.ingredients.length) {
    toast("Add an ingredient before recording wastage.", "warning");
    return;
  }
  const record = wastageId ? DB.wastage.find(function (candidate) { return candidate.id === wastageId; }) : null;
  const selectedIngredient = (record ? getIngredient(record.ingredientId) : null) || DB.ingredients[0];
  const reasons = ["Expired", "Spoiled", "Overripe", "Overcooked", "Dropped / Damaged", "Customer Return", "Other"];
  openModal({
    title: record ? "Edit Wastage Record" : "Record Wastage",
    subtitle: "Wasted quantities are deducted from inventory immediately.",
    body: `
      <form id="wastageForm" data-id="${record ? escapeHTML(record.id) : ""}" novalidate>
        <div class="form-grid">
          <div class="form-group full">
            <label for="wastageIngredient">Ingredient <span class="required">*</span></label>
            <select id="wastageIngredient">
              ${DB.ingredients.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (ingredient) {
                return `<option value="${escapeHTML(ingredient.id)}" ${record && record.ingredientId === ingredient.id ? "selected" : ""}>${escapeHTML(ingredient.name)} (${formatQty(ingredient.quantity)} ${escapeHTML(ingredient.unit)} in stock)</option>`;
              }).join("")}
            </select>
            <span class="form-hint" id="wastageUnitHint">Unit: ${escapeHTML(selectedIngredient.unit)}</span>
          </div>
          <div class="form-group">
            <label for="wastageQuantity">Wasted Quantity <span class="required">*</span></label>
            <input type="number" id="wastageQuantity" min="0.001" step="0.001" value="${record ? record.quantity : ""}" required>
          </div>
          <div class="form-group">
            <label for="wastageReason">Reason <span class="required">*</span></label>
            <select id="wastageReason">
              ${reasons.map(function (reason) {
                return `<option value="${reason}" ${record && record.reason === reason ? "selected" : ""}>${reason}</option>`;
              }).join("")}
            </select>
          </div>
          <div class="form-group">
            <label for="wastageDate">Date <span class="required">*</span></label>
            <input type="date" id="wastageDate" value="${record ? record.date : todayISO()}" required>
          </div>
          <div class="form-group">
            <label for="wastageCost">Estimated Cost (₹) <span class="required">*</span></label>
            <input type="number" id="wastageCost" min="0" step="0.01" value="${record ? record.cost : 0}" required>
          </div>
        </div>
        <p class="form-hint mt-8">Cost is pre-filled from quantity × cost per unit. You can adjust it if needed.</p>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" class="btn btn-primary" form="wastageForm">${record ? "Save Changes" : "Record Wastage"}</button>
    `
  });
  if (!record) {
    updateWastageCost(true);
  } else {
    updateWastageCost(false);
    const savedCost = document.getElementById("wastageCost");
    if (savedCost) savedCost.value = record.cost;
  }
}

function updateWastageCost(force) {
  const ingredientSelect = document.getElementById("wastageIngredient");
  const quantityInput = document.getElementById("wastageQuantity");
  const costInput = document.getElementById("wastageCost");
  const hint = document.getElementById("wastageUnitHint");
  if (!ingredientSelect || !quantityInput || !costInput) return;
  const ingredient = getIngredient(ingredientSelect.value);
  if (!ingredient) return;
  if (hint) hint.textContent = "Unit: " + ingredient.unit + " • " + formatQty(ingredient.quantity) + " available";
  if (force || document.activeElement !== costInput) {
    const quantity = Number(quantityInput.value) || 0;
    costInput.value = Math.round(quantity * Number(ingredient.costPerUnit || 0) * 100) / 100;
  }
}

function saveWastage(form) {
  if (!can("manageWastage")) {
    toast("Your role cannot record wastage.", "error");
    return;
  }
  const editingId = form.dataset.id;
  const existing = editingId ? DB.wastage.find(function (record) { return record.id === editingId; }) : null;
  const ingredientId = document.getElementById("wastageIngredient").value;
  const quantity = Number(document.getElementById("wastageQuantity").value);
  const reason = document.getElementById("wastageReason").value;
  const date = document.getElementById("wastageDate").value;
  const cost = Number(document.getElementById("wastageCost").value);
  const ingredient = getIngredient(ingredientId);
  const oldIngredient = existing ? getIngredient(existing.ingredientId) : null;

  if (!ingredient) {
    toast("Please select a valid ingredient.", "error");
    return;
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    toast("Wasted quantity must be greater than zero.", "error");
    return;
  }
  if (!date) {
    toast("Wastage date is required.", "error");
    return;
  }
  if (!Number.isFinite(cost) || cost < 0) {
    toast("Estimated cost cannot be negative.", "error");
    return;
  }

  const availableAfterRestore = (oldIngredient && oldIngredient.id === ingredient.id ? ingredient.quantity + existing.quantity : ingredient.quantity);
  if (quantity > availableAfterRestore + 0.0001) {
    toast("Not enough stock. Only " + formatQty(availableAfterRestore) + " " + ingredient.unit + " of " + ingredient.name + " is available.", "error");
    return;
  }

  if (existing && oldIngredient) {
    oldIngredient.quantity = roundQty(oldIngredient.quantity + existing.quantity);
  }
  ingredient.quantity = Math.max(0, roundQty(ingredient.quantity - quantity));

  if (existing) {
    existing.ingredientId = ingredient.id;
    existing.ingredientName = ingredient.name;
    existing.quantity = roundQty(quantity);
    existing.unit = ingredient.unit;
    existing.reason = reason;
    existing.date = date;
    existing.cost = cost;
    addActivity("Wastage record for " + ingredient.name + " was updated.", "wastage");
    saveDB();
    closeModal();
    refreshApp();
    toast("Wastage record updated and inventory adjusted.");
    return;
  }

  DB.wastage.push({
    id: uid("WST"),
    ingredientId: ingredient.id,
    ingredientName: ingredient.name,
    quantity: roundQty(quantity),
    unit: ingredient.unit,
    reason: reason,
    date: date,
    cost: cost
  });
  addActivity("Wastage recorded: " + formatQty(quantity) + " " + ingredient.unit + " of " + ingredient.name + " (" + reason + ").", "wastage");
  saveDB();
  closeModal();
  refreshApp();
  toast("Wastage recorded and stock updated.");
}

function deleteWastage(wastageId) {
  if (!can("manageWastage")) {
    toast("Your role cannot delete wastage records.", "error");
    return;
  }
  const record = DB.wastage.find(function (candidate) { return candidate.id === wastageId; });
  if (!record) return;
  openConfirm("Delete Wastage Record", "Delete this " + record.ingredientName + " wastage record? The quantity will be restored to stock.", "Delete Record", function () {
    const ingredient = getIngredient(record.ingredientId);
    if (ingredient) {
      ingredient.quantity = roundQty(ingredient.quantity + record.quantity);
    }
    DB.wastage = DB.wastage.filter(function (candidate) { return candidate.id !== wastageId; });
    addActivity("Wastage record for " + record.ingredientName + " was deleted and stock restored.", "wastage");
    saveDB();
    refreshApp();
    toast("Wastage record deleted and stock restored.");
  });
}

/* =========================================================
   Reports and analytics
   ========================================================= */

function revenueSince(startDate) {
  return completedOrders().filter(function (order) {
    return startOfDay(completedDate(order)) >= startDate;
  }).reduce(function (sum, order) { return sum + Number(order.total || 0); }, 0);
}

function reportPopularItems() {
  const totals = {};
  completedOrders().forEach(function (order) {
    order.items.forEach(function (item) {
      if (!totals[item.menuId]) {
        totals[item.menuId] = { name: item.name, qty: 0, revenue: 0 };
      }
      totals[item.menuId].qty += item.qty;
      totals[item.menuId].revenue += item.qty * item.price;
    });
  });
  return Object.keys(totals).map(function (key) { return totals[key]; }).sort(function (a, b) { return b.qty - a.qty; }).slice(0, 6);
}

function reportIngredientConsumption() {
  const totals = {};
  completedOrders().forEach(function (order) {
    const requirements = recipeRequirements(order);
    Object.keys(requirements).forEach(function (ingredientId) {
      totals[ingredientId] = roundQty((totals[ingredientId] || 0) + requirements[ingredientId]);
    });
  });
  return Object.keys(totals).map(function (ingredientId) {
    const ingredient = getIngredient(ingredientId);
    return {
      name: ingredient ? ingredient.name : "Unknown ingredient",
      quantity: totals[ingredientId],
      unit: ingredient ? ingredient.unit : "",
      cost: ingredient ? totals[ingredientId] * ingredient.costPerUnit : 0
    };
  }).sort(function (a, b) { return b.cost - a.cost; }).slice(0, 8);
}

function salesChartHTML() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const date = startOfDay(new Date());
    date.setDate(date.getDate() - i);
    const revenue = completedOrders().filter(function (order) {
      return startOfDay(completedDate(order)).getTime() === date.getTime();
    }).reduce(function (sum, order) { return sum + Number(order.total || 0); }, 0);
    days.push({ label: date.toLocaleDateString("en-IN", { weekday: "short" }), date: date.getDate(), value: revenue, today: i === 0 });
  }
  const maximum = Math.max.apply(null, days.map(function (day) { return day.value; }).concat([1]));
  return `
    <div class="chart-bars">
      ${days.map(function (day) {
        const height = day.value ? Math.max(14, (day.value / maximum) * 155) : 4;
        return `<div class="chart-bar-col ${day.today ? "today" : ""}" title="${formatMoney(day.value)}">
          <span class="chart-bar-value">${day.value ? formatMoney(day.value) : ""}</span>
          <div class="chart-bar" style="height:${height}px"></div>
          <span class="chart-bar-label">${day.label}<br>${day.date}</span>
        </div>`;
      }).join("")}
    </div>
    <div class="chart-legend">
      <span><i style="background:var(--green)"></i>Completed order revenue</span>
      <span><i style="background:var(--orange)"></i>Today</span>
    </div>
  `;
}

function statusDonutHTML() {
  const counts = [
    { label: "Pending / Accepted", value: pendingOrders().length, color: "#e58a1f" },
    { label: "Preparing", value: preparingOrders().length, color: "#2f7de1" },
    { label: "Ready / Served", value: readyOrders().length, color: "#168b86" },
    { label: "Completed", value: completedOrders().length, color: "#237a50" },
    { label: "Cancelled", value: DB.orders.filter(function (order) { return order.status === "Cancelled"; }).length, color: "#cf493f" }
  ];
  const total = counts.reduce(function (sum, entry) { return sum + entry.value; }, 0);
  let cursor = 0;
  const gradient = total ? counts.map(function (entry) {
    const start = cursor;
    cursor += (entry.value / total) * 100;
    return entry.color + " " + start + "% " + cursor + "%";
  }).join(", ") : "#e7e4dc 0% 100%";
  return `
    <div class="donut-wrap">
      <div class="donut" style="background:conic-gradient(${gradient})">
        <div class="donut-center"><strong>${total}</strong><span>orders</span></div>
      </div>
      <div class="donut-legend">
        ${counts.map(function (entry) {
          return `<div><i style="background:${entry.color}"></i><span>${escapeHTML(entry.label)}</span><strong>${entry.value}</strong></div>`;
        }).join("")}
      </div>
    </div>
  `;
}

function renderReports() {
  const todayRevenue = revenueSince(startOfDay(new Date()));
  const weekRevenue = revenueSince(startOfWeek());
  const monthRevenue = revenueSince(startOfMonth());
  const allCompleted = completedOrders();
  const cancelledCount = DB.orders.filter(function (order) { return order.status === "Cancelled"; }).length;
  const wastageCost = DB.wastage.reduce(function (sum, record) { return sum + Number(record.cost || 0); }, 0);
  const popular = reportPopularItems();
  const consumption = reportIngredientConsumption();
  const maxPopular = popular.length ? popular[0].qty : 1;
  const completedWithTime = allCompleted.filter(function (order) { return order.completedAt && order.createdAt; });
  const averagePrep = completedWithTime.length ? completedWithTime.reduce(function (sum, order) {
    return sum + Math.max(0, (new Date(order.completedAt) - new Date(order.createdAt)) / 60000);
  }, 0) / completedWithTime.length : 0;
  const cancelRate = DB.orders.length ? (cancelledCount / DB.orders.length) * 100 : 0;
  const activeCount = pendingOrders().length + preparingOrders().length + readyOrders().length;
  const wastedTop = DB.wastage.slice().sort(function (a, b) { return Number(b.cost) - Number(a.cost); }).slice(0, 5);

  return `
    <div class="page-head">
      <div><h2>Reports & Analytics</h2><p>Real numbers from saved orders, recipes, inventory and wastage.</p></div>
      <div class="page-actions">
        <button class="btn btn-primary" data-action="download-csv">${icon("download")} Download CSV</button>
      </div>
    </div>

    <div class="stats-grid seven">
      ${statCard("Daily Sales", formatMoney(todayRevenue), "rupee", "green", "Completed today")}
      ${statCard("Weekly Sales", formatMoney(weekRevenue), "reports", "blue", "Since Monday")}
      ${statCard("Monthly Sales", formatMoney(monthRevenue), "calendar", "purple", "Current month")}
      ${statCard("Total Orders", DB.orders.length, "orders", "teal", "All statuses")}
      ${statCard("Completed", allCompleted.length, "check", "green", "Stock deducted")}
      ${statCard("Cancelled", cancelledCount, "x", "red", cancelRate.toFixed(1) + "% of orders", cancelledCount ? "danger" : "positive")}
      ${statCard("Wastage Cost", formatMoney(wastageCost), "wastage", "orange", DB.wastage.length + " records", wastageCost ? "warning" : "positive")}
    </div>

    <div class="report-grid">
      <section class="card chart-card">
        <div class="chart-head">
          <div><h3>Sales — Last 7 Days</h3><p>Revenue from completed orders, by completion date</p></div>
          <span class="badge badge-completed">${formatMoney(revenueSince(startOfDay(new Date(Date.now() - 6 * 86400000))))} in 7 days</span>
        </div>
        ${salesChartHTML()}
      </section>
      <section class="card chart-card">
        <div class="chart-head">
          <div><h3>Order Status Mix</h3><p>Current distribution across the workflow</p></div>
        </div>
        ${statusDonutHTML()}
      </section>
    </div>

    <div class="dashboard-grid equal">
      <section class="card">
        <div class="panel-head"><div><h3>Popular Menu Items</h3><p>Ranked by quantity sold in completed orders</p></div><span class="badge badge-plain badge-neutral">${allCompleted.length} completed</span></div>
        <div class="panel-body">
          ${popular.length ? popular.map(function (item, index) {
            return `<div class="popular-item">
              <span class="popular-rank">${String(index + 1).padStart(2, "0")}</span>
              <div class="popular-info">
                <div class="popular-info-head"><span>${escapeHTML(item.name)}</span><small>${item.qty} sold • ${formatMoney(item.revenue)}</small></div>
                <div class="bar-track"><div class="bar-fill" style="width:${Math.max(5, (item.qty / maxPopular) * 100)}%"></div></div>
              </div>
            </div>`;
          }).join("") : `<div class="empty-state"><p>No completed orders yet.</p></div>`}
        </div>
      </section>

      <section class="card">
        <div class="panel-head"><div><h3>Ingredient Consumption</h3><p>Calculated from recipes of completed orders</p></div></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Ingredient</th><th>Consumed</th><th>Est. Cost</th></tr></thead>
            <tbody>
              ${consumption.length ? consumption.map(function (item) {
                return `<tr><td class="primary-cell">${escapeHTML(item.name)}</td><td>${formatQty(item.quantity)} ${escapeHTML(item.unit)}</td><td>${formatMoney(item.cost)}</td></tr>`;
              }).join("") : `<tr><td colspan="3"><div class="table-empty"><span>No recipe consumption recorded yet.</span></div></td></tr>`}
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <div class="dashboard-grid equal">
      <section class="card">
        <div class="panel-head"><div><h3>Food Wastage</h3><p>Highest-cost loss records</p></div><button class="panel-link" data-nav="wastage">Manage ${icon("arrowRight")}</button></div>
        <div class="panel-body">
          ${wastedTop.length ? `<div class="mini-list">${wastedTop.map(function (record) {
            return `<div class="mini-item">
              <span class="mini-icon red">${escapeHTML(initials(record.ingredientName))}</span>
              <div class="mini-main"><strong>${escapeHTML(record.ingredientName)} • ${formatQty(record.quantity)} ${escapeHTML(record.unit)}</strong><span>${escapeHTML(record.reason)} • ${formatDate(record.date)}</span></div>
              <div class="mini-side"><strong>${formatMoney(record.cost)}</strong></div>
            </div>`;
          }).join("")}</div>` : `<div class="empty-state"><p>No wastage recorded.</p></div>`}
        </div>
      </section>

      <section class="card">
        <div class="panel-head"><div><h3>Kitchen Performance</h3><p>Operational snapshot from live data</p></div></div>
        <div class="panel-body performance-list">
          <div class="performance-row"><span>Average preparation time</span><strong>${Math.round(averagePrep)} min</strong></div>
          <div class="performance-row"><span>Orders completed today</span><strong>${allCompleted.filter(function (order) { return isToday(completedDate(order)); }).length}</strong></div>
          <div class="performance-row"><span>Active tickets</span><strong>${activeCount}</strong></div>
          <div class="performance-row"><span>Completion rate</span><strong>${DB.orders.length ? ((allCompleted.length / DB.orders.length) * 100).toFixed(1) : "0.0"}%</strong></div>
          <div class="performance-row"><span>Cancellation rate</span><strong>${cancelRate.toFixed(1)}%</strong></div>
          <div class="performance-row"><span>Ingredients tracked</span><strong>${DB.ingredients.length}</strong></div>
        </div>
      </section>
    </div>
  `;
}

function csvCell(value) {
  return '"' + String(value === null || value === undefined ? "" : value).replace(/"/g, '""') + '"';
}

function downloadOrdersCSV() {
  const orders = DB.orders.slice().sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); });
  const rows = [["Order ID", "Date", "Time", "Table", "Customer", "Waiter", "Items", "Total (INR)", "Status", "Special Instructions", "Allergy"]];
  orders.forEach(function (order) {
    rows.push([
      order.id,
      dateOnly(order.createdAt),
      formatTime(order.createdAt),
      order.table,
      order.customerName,
      order.waiterName,
      order.items.map(function (item) { return item.name + " x" + item.qty; }).join("; "),
      order.total,
      order.status,
      order.specialInstructions || "",
      order.allergy || ""
    ]);
  });
  const csv = "\ufeff" + rows.map(function (row) { return row.map(csvCell).join(","); }).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "kitchenflow-orders-report-" + todayISO() + ".csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  toast("Orders report downloaded as CSV.");
}

/* =========================================================
   Settings
   ========================================================= */

function renderSettings() {
  return `
    <div class="page-head">
      <div><h2>Settings</h2><p>Restaurant information, your profile and demo data controls.</p></div>
    </div>

    <div class="settings-layout">
      <aside class="settings-profile-card">
        <span class="avatar">${escapeHTML(initials(currentUser.name))}</span>
        <h3>${escapeHTML(currentUser.name)}</h3>
        <span class="role-label">${escapeHTML(roleLabel(currentUser.role))}</span>
        <p>Signed in as <strong style="color:#d8efe2">@${escapeHTML(currentUser.username)}</strong>. Your session stays active after refresh until you log out.</p>
        <button class="btn" data-action="logout">${icon("logout")} Logout</button>
      </aside>

      <div class="settings-sections">
        <section class="card settings-block">
          <div class="settings-block-head">
            <div><h3>Restaurant Details</h3><p>Shown throughout your KitchenFlow workspace.</p></div>
            <span class="stat-icon green">${icon("settings")}</span>
          </div>
          <form id="restaurantForm">
            <div class="form-grid">
              <div class="form-group">
                <label for="restaurantName">Restaurant Name</label>
                <input type="text" id="restaurantName" value="${escapeHTML(DB.meta.restaurantName)}" required>
              </div>
              <div class="form-group">
                <label for="restaurantContact">Restaurant Contact</label>
                <input type="text" id="restaurantContact" value="${escapeHTML(DB.meta.restaurantContact)}" required>
              </div>
              <div class="form-group">
                <label for="restaurantCurrency">Currency</label>
                <select id="restaurantCurrency">
                  <option value="INR" selected>₹ INR — Indian Rupee</option>
                </select>
              </div>
            </div>
            <div class="settings-actions">
              <button type="submit" class="btn btn-primary">${icon("check")} Save Restaurant Details</button>
            </div>
          </form>
        </section>

        <section class="card settings-block">
          <div class="settings-block-head">
            <div><h3>User Profile</h3><p>Update the display name and login username for this account.</p></div>
            <span class="stat-icon blue">${icon("user")}</span>
          </div>
          <form id="profileForm">
            <div class="form-grid">
              <div class="form-group">
                <label for="profileName">Full Name</label>
                <input type="text" id="profileName" value="${escapeHTML(currentUser.name)}" required>
              </div>
              <div class="form-group">
                <label for="profileUsername">Username</label>
                <input type="text" id="profileUsername" value="${escapeHTML(currentUser.username)}" required>
              </div>
            </div>
            <div class="settings-actions">
              <button type="submit" class="btn btn-primary">${icon("check")} Save Profile</button>
            </div>
          </form>
        </section>

        <section class="card settings-block">
          <div class="settings-block-head">
            <div><h3>Change Password</h3><p>Demo passwords are stored in browser LocalStorage only.</p></div>
            <span class="stat-icon purple">${icon("settings")}</span>
          </div>
          <form id="passwordForm">
            <div class="form-grid three">
              <div class="form-group">
                <label for="currentPassword">Current Password</label>
                <input type="password" id="currentPassword" placeholder="Current password" required>
              </div>
              <div class="form-group">
                <label for="newPassword">New Password</label>
                <input type="password" id="newPassword" placeholder="At least 6 characters" required>
              </div>
              <div class="form-group">
                <label for="confirmPassword">Confirm New Password</label>
                <input type="password" id="confirmPassword" placeholder="Repeat new password" required>
              </div>
            </div>
            <div class="settings-actions">
              <button type="submit" class="btn btn-primary">${icon("check")} Change Password</button>
            </div>
          </form>
        </section>

        <section class="card settings-block">
          <div class="settings-block-head">
            <div><h3>Data & Storage</h3><p>Everything is stored locally in this browser using LocalStorage.</p></div>
            <span class="stat-icon teal">${icon("inventory")}</span>
          </div>
          <div class="form-grid">
            <div class="detail-box"><span>Orders saved</span><strong>${DB.orders.length}</strong></div>
            <div class="detail-box"><span>Last saved</span><strong>${DB.meta.lastSaved ? formatDateTime(DB.meta.lastSaved) : "—"}</strong></div>
            <div class="detail-box"><span>Menu items</span><strong>${DB.menu.length}</strong></div>
            <div class="detail-box"><span>Ingredients</span><strong>${DB.ingredients.length}</strong></div>
          </div>
        </section>

        ${can("resetData") ? `
          <section class="card settings-block danger-zone">
            <div class="settings-block-head">
              <div><h3>Reset Demo Data</h3><p>Restore the original sample restaurant data. This deletes all changes and orders.</p></div>
              <span class="stat-icon red">${icon("alert")}</span>
            </div>
            <div class="settings-actions">
              <button class="btn btn-danger" data-action="reset-demo-data">${icon("refresh")} Reset Demo Data</button>
            </div>
          </section>
        ` : ""}
      </div>
    </div>
  `;
}

function saveRestaurantSettings(form) {
  const name = document.getElementById("restaurantName").value.trim();
  const contact = document.getElementById("restaurantContact").value.trim();
  const currency = document.getElementById("restaurantCurrency").value;
  if (!name) {
    toast("Restaurant name is required.", "error");
    return;
  }
  if (!contact) {
    toast("Restaurant contact is required.", "error");
    return;
  }
  DB.meta.restaurantName = name;
  DB.meta.restaurantContact = contact;
  DB.meta.currency = currency;
  saveDB();
  refreshApp();
  toast("Restaurant details saved.");
}

function saveProfile(form) {
  const name = document.getElementById("profileName").value.trim();
  const username = document.getElementById("profileUsername").value.trim().toLowerCase();
  if (!name) {
    toast("Your full name is required.", "error");
    return;
  }
  if (!username) {
    toast("Username is required.", "error");
    return;
  }
  if (DB.users.some(function (user) { return user.username.toLowerCase() === username && user.id !== currentUser.id; })) {
    toast("That username is already in use.", "error");
    return;
  }
  currentUser.name = name;
  currentUser.username = username;
  saveDB();
  updateUserChrome();
  refreshApp();
  toast("Profile updated.");
}

function changePassword(form) {
  const currentPassword = document.getElementById("currentPassword").value;
  const newPassword = document.getElementById("newPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  if (currentPassword !== currentUser.password) {
    toast("Current password is incorrect.", "error");
    return;
  }
  if (newPassword.length < 6) {
    toast("New password must be at least 6 characters.", "error");
    return;
  }
  if (newPassword !== confirmPassword) {
    toast("New password and confirmation do not match.", "error");
    return;
  }
  currentUser.password = newPassword;
  saveDB();
  form.reset();
  toast("Password changed successfully.");
}

function resetDemoData() {
  if (!can("resetData")) {
    toast("Only an administrator can reset demo data.", "error");
    return;
  }
  openConfirm("Reset Demo Data", "This will permanently delete all current orders, menu edits, inventory changes and wastage records, then restore the original sample data.", "Reset Everything", function () {
    localStorage.removeItem(STORAGE_KEY);
    DB = seedData();
    saveDB();
    const refreshedUser = DB.users.find(function (user) { return user.username === currentUser.username; }) || DB.users[0];
    currentUser = refreshedUser;
    localStorage.setItem(SESSION_KEY, currentUser.id);
    updateUserChrome();
    navigate("dashboard");
    renderDemoAccounts();
    toast("Demo data reset to the original sample restaurant.");
  });
}

/* =========================================================
   Event binding and application start
   ========================================================= */

function openActionFromDataset(element) {
  const action = element.dataset.action;
  const id = element.dataset.id;
  const supplierId = element.dataset.supplierId;

  switch (action) {
    case "fill-demo":
      document.getElementById("loginUsername").value = element.dataset.username || "";
      document.getElementById("loginPassword").value = element.dataset.password || "";
      document.getElementById("loginError").classList.add("hidden");
      document.getElementById("loginPassword").focus();
      break;
    case "logout":
      logout();
      break;
    case "close-modal":
      closeModal();
      break;
    case "run-confirm":
      runConfirm();
      break;
    case "open-order-modal":
      openOrderModal();
      break;
    case "view-order":
      viewOrderModal(id);
      break;
    case "edit-order":
      openOrderModal(id);
      break;
    case "cancel-order":
      cancelOrder(id);
      break;
    case "delete-order":
      deleteOrder(id);
      break;
    case "add-order-item":
      addOrderItemRow();
      break;
    case "remove-order-item":
      removeOrderItemRow(element);
      break;
    case "status-order":
      setOrderStatus(id, element.dataset.status);
      break;
    case "open-menu-modal":
      openMenuModal();
      break;
    case "edit-menu":
      openMenuModal(id);
      break;
    case "toggle-availability":
      toggleMenuAvailability(id);
      break;
    case "delete-menu":
      deleteMenuItem(id);
      break;
    case "edit-recipe":
      openRecipeModal(id);
      break;
    case "open-ingredient-modal":
      openIngredientModal();
      break;
    case "edit-ingredient":
      openIngredientModal(id);
      break;
    case "update-stock":
      openStockModal(id);
      break;
    case "delete-ingredient":
      deleteIngredient(id);
      break;
    case "open-purchase":
      openPurchaseModal(id, supplierId);
      break;
    case "open-supplier-modal":
      openSupplierModal();
      break;
    case "edit-supplier":
      openSupplierModal(id);
      break;
    case "delete-supplier":
      deleteSupplier(id);
      break;
    case "view-supplier":
      viewSupplierModal(id);
      break;
    case "open-wastage-modal":
      openWastageModal();
      break;
    case "edit-wastage":
      openWastageModal(id);
      break;
    case "delete-wastage":
      deleteWastage(id);
      break;
    case "download-csv":
      downloadOrdersCSV();
      break;
    case "reset-demo-data":
      resetDemoData();
      break;
    default:
      break;
  }
}

function handleClick(event) {
  const nav = event.target.closest("[data-nav]");
  if (nav) {
    navigate(nav.dataset.nav);
    return;
  }

  const actionElement = event.target.closest("[data-action]");
  if (actionElement) {
    event.preventDefault();
    openActionFromDataset(actionElement);
  }
}

function handleInput(event) {
  const target = event.target;
  if (target.id === "orderSearch") {
    uiState.orderSearch = target.value;
    fillOrderRows();
  } else if (target.id === "menuSearch") {
    uiState.menuSearch = target.value;
    fillMenuGrid();
  } else if (target.id === "inventorySearch") {
    uiState.inventorySearch = target.value;
    fillInventoryRows();
  } else if (target.id === "wastageSearch") {
    uiState.wastageSearch = target.value;
    fillWastageRows();
  } else if (target.classList.contains("order-item-qty")) {
    calculateOrderTotal();
  } else if (target.id === "purchaseQuantity" || target.id === "purchaseUnitCost") {
    updatePurchaseTotal();
  } else if (target.id === "wastageQuantity") {
    updateWastageCost(false);
  }
}

function handleChange(event) {
  const target = event.target;
  if (target.id === "orderStatusFilter") {
    uiState.orderStatus = target.value;
    fillOrderRows();
  } else if (target.id === "menuCategoryFilter") {
    uiState.menuCategory = target.value;
    fillMenuGrid();
  } else if (target.id === "inventoryFilter") {
    uiState.inventoryFilter = target.value;
    fillInventoryRows();
  } else if (target.classList.contains("order-item-select")) {
    calculateOrderTotal();
  } else if (target.id === "purchaseIngredient") {
    const ingredient = getIngredient(target.value);
    const cost = document.getElementById("purchaseUnitCost");
    if (ingredient && cost) cost.value = ingredient.costPerUnit;
    updatePurchaseTotal();
  } else if (target.id === "wastageIngredient") {
    updateWastageCost(true);
  }
}

function handleSubmit(event) {
  const form = event.target;
  if (!form.id) return;
  event.preventDefault();
  switch (form.id) {
    case "loginForm":
      login(document.getElementById("loginUsername").value, document.getElementById("loginPassword").value);
      break;
    case "orderForm":
      saveOrder(form);
      break;
    case "menuForm":
      saveMenu(form);
      break;
    case "recipeForm":
      saveRecipe(form);
      break;
    case "ingredientForm":
      saveIngredient(form);
      break;
    case "stockForm":
      saveStock(form);
      break;
    case "purchaseForm":
      savePurchase(form);
      break;
    case "supplierForm":
      saveSupplier(form);
      break;
    case "wastageForm":
      saveWastage(form);
      break;
    case "restaurantForm":
      saveRestaurantSettings(form);
      break;
    case "profileForm":
      saveProfile(form);
      break;
    case "passwordForm":
      changePassword(form);
      break;
    default:
      break;
  }
}

function bindStaticEvents() {
  document.addEventListener("click", handleClick);
  document.addEventListener("input", handleInput);
  document.addEventListener("change", handleChange);
  document.addEventListener("submit", handleSubmit);

  document.getElementById("togglePassword").addEventListener("click", function () {
    const passwordInput = document.getElementById("loginPassword");
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    document.getElementById("eyeOpenIcon").classList.toggle("hidden", isPassword);
    document.getElementById("eyeClosedIcon").classList.toggle("hidden", !isPassword);
    this.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });

  document.getElementById("mobileMenuBtn").addEventListener("click", openSidebar);
  document.getElementById("closeSidebarBtn").addEventListener("click", closeSidebar);
  document.getElementById("sidebarOverlay").addEventListener("click", closeSidebar);
  document.getElementById("topbarUserBtn").addEventListener("click", function () {
    navigate("settings");
  });
  document.getElementById("modalOverlay").addEventListener("click", function (event) {
    if (event.target === this) closeModal();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (!document.getElementById("modalOverlay").classList.contains("hidden")) {
        closeModal();
      } else {
        closeSidebar();
      }
    }
  });

  setInterval(updateDateChip, 60000);
}

document.addEventListener("DOMContentLoaded", function () {
  bindStaticEvents();
  initData();
});

