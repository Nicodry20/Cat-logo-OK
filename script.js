/* ----------- SIMULADO: cargar productos desde productos.json o localStorage ----------- */

let products = [];
let cart = [];

const CART_KEY = "catalogo_express_cart";
const PRODUCT_KEY = "catalogo_express_products";
const ROLE_KEY = "catalogo_express_role";

/* Cargar productos */
async function loadProducts() {
  const local = localStorage.getItem(PRODUCT_KEY);
  if (local) {
    products = JSON.parse(local);
  } else {
    const res = await fetch("productos.json");
    products = await res.json();
    localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
  }
}

/* Guardar productos */
function saveProducts() {
  localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
}

/* -------- Cargar carrito -------- */
function loadCart() {
  const raw = localStorage.getItem(CART_KEY);
  cart = raw ? JSON.parse(raw) : [];
}
function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

/* -------- Render catálogo -------- */
function renderProducts() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = "";

  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.img}">
      <h4>${p.title}</h4>
      <p>${p.description}</p>
      <div class="card-footer">
        <span>$${p.price}</span>
        <button class="primary" onclick="addToCart(${p.id})">Agregar</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

/* -------- Carrito -------- */
function addToCart(id) {
  let item = cart.find(x => x.id === id);
  if (item) item.qty++;
  else cart.push({ id, qty: 1 });

  saveCart();
  renderCart();
  updateCartCount();
}

function renderCart() {
  const cont = document.getElementById("cart-container");
  if (cart.length === 0) {
    cont.innerHTML = "<p>Carrito vacío</p>";
    return;
  }

  cont.innerHTML = "";
  cart.forEach(it => {
    const p = products.find(x => x.id === it.id);
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src="${p.img}">
      <div class="item-info"><b>${p.title}</b><br>$${p.price}</div>
      <div>
        <button onclick="changeQty(${p.id}, ${it.qty - 1})">-</button>
        <span>${it.qty}</span>
        <button onclick="changeQty(${p.id}, ${it.qty + 1})">+</button>
        <button onclick="removeFromCart(${p.id})">Eliminar</button>
      </div>
    `;
    cont.appendChild(div);
  });
}

function changeQty(id, qty) {
  if (qty <= 0) return removeFromCart(id);
  const item = cart.find(x => x.id === id);
  item.qty = qty;
  saveCart();
  renderCart();
  updateCartCount();
}

function removeFromCart(id) {
  cart = cart.filter(x => x.id !== id);
  saveCart();
  renderCart();
  updateCartCount();
}

function updateCartCount() {
  const n = cart.reduce((t, i) => t + i.qty, 0);
  document.getElementById("cart-count").textContent = n;
}

/* ---------- LOGIN PIN ---------- */

document.getElementById("pin-submit").addEventListener("click", () => {
  const val = document.getElementById("pin-input").value;

  if (val === "123") {
    /* ADMIN */
    localStorage.setItem(ROLE_KEY, "admin");
    document.getElementById("admin-btn").classList.remove("hidden");
    document.getElementById("logout-btn").classList.remove("hidden");
    document.getElementById("pin-modal").style.display = "none";
  }
  else if (val === "000") {
    /* USUARIO NORMAL */
    localStorage.setItem(ROLE_KEY, "user");
    document.getElementById("admin-btn").classList.add("hidden");  // 🔒 OCULTA PANEL ADMIN
    document.getElementById("logout-btn").classList.remove("hidden");
    document.getElementById("pin-modal").style.display = "none";
  }
  else {
    document.getElementById("pin-error").textContent = "PIN incorrecto";
  }
});


/* ---------- CERRAR SESIÓN ---------- */

document.getElementById("logout-btn").addEventListener("click", () => {
  localStorage.removeItem(ROLE_KEY);
  document.getElementById("admin-btn").classList.add("hidden");
  document.getElementById("logout-btn").classList.add("hidden");
  document.getElementById("pin-modal").style.display = "flex";
});

/* ---------- PANEL ADMIN ---------- */

function renderAdminList() {
  const box = document.getElementById("admin-product-list");
  box.innerHTML = "";

  products.forEach(p => {
    const div = document.createElement("div");
    div.className = "admin-product";

    div.innerHTML = `
      <div>
        <b>${p.title}</b><br>
        $${p.price}<br>
        <img src="${p.img}" width="80">
      </div>
      <div>
        <button onclick="editProduct(${p.id})">Editar</button>
        <button onclick="deleteProduct(${p.id})">Eliminar</button>
      </div>
    `;
    box.appendChild(div);
  });
}

/* AGREGAR PRODUCTO */
document.getElementById("add-product-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("new-title").value;
  const desc = document.getElementById("new-desc").value;
  const price = Number(document.getElementById("new-price").value);
  const img = document.getElementById("new-img").value;

  const newProduct = {
    id: Date.now(),
    title,
    description: desc,
    price,
    img
  };

  products.push(newProduct);
  saveProducts();
  renderProducts();
  renderAdminList();

  e.target.reset();
});

/* EDITAR PRODUCTO (INCLUYE IMAGEN) */
function editProduct(id) {
  const p = products.find(x => x.id === id);

  const nuevoTitulo = prompt("Nuevo título:", p.title);
  const nuevaDesc = prompt("Nueva descripción:", p.description);
  const nuevoPrecio = prompt("Nuevo precio:", p.price);
  const nuevaImg = prompt("URL nueva imagen:", p.img);

  if (nuevoTitulo) p.title = nuevoTitulo;
  if (nuevaDesc) p.description = nuevaDesc;
  if (nuevoPrecio) p.price = Number(nuevoPrecio);
  if (nuevaImg) p.img = nuevaImg;

  saveProducts();
  renderProducts();
  renderAdminList();
}

/* ELIMINAR PRODUCTO */
function deleteProduct(id) {
  if (!confirm("¿Eliminar producto?")) return;

  products = products.filter(x => x.id !== id);
  saveProducts();
  renderProducts();
  renderAdminList();
}

/* ---------- Navegación ---------- */

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const t = btn.dataset.target;
    if (!t) return;

    const role = localStorage.getItem(ROLE_KEY);

    // 🚫 Bloqueo: si NO es admin, no puede entrar al panel admin
    if (t === "admin" && role !== "admin") {
      alert("No tenés permiso para acceder al panel administrador.");
      return;
    }

    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    document.getElementById(t).classList.add("active");

    if (t === "admin") renderAdminList();
  });
});


document.getElementById("go-catalogo").onclick = () => showSection("catalogo");

function showSection(id) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

/* ---------- INICIO ---------- */

document.addEventListener("DOMContentLoaded", async () => {
  await loadProducts();
  loadCart();
  renderProducts();
  renderCart();
  updateCartCount();

  const role = localStorage.getItem(ROLE_KEY);
  if (role === "admin") {
    document.getElementById("admin-btn").classList.remove("hidden");
    document.getElementById("logout-btn").classList.remove("hidden");
    document.getElementById("pin-modal").style.display = "none";
  } else if (role === "user") {
    document.getElementById("logout-btn").classList.remove("hidden");
    document.getElementById("pin-modal").style.display = "none";
  }
});
