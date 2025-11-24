import { auth, db } from './firebase.js';
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-auth.js";
import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

const logoutBtn = document.getElementById('logoutBtn');
logoutBtn.onclick = async () => { await signOut(auth); showAuth(); logAction("logout"); localStorage.removeItem("role"); };

showAuth();

function showAuth() {
  document.getElementById('authSection').style.display = '';
  document.getElementById('adminSection').style.display = 'none';
  document.getElementById('userSection').style.display = 'none';
  logoutBtn.style.display = 'none';
  document.getElementById('authSection').innerHTML = `
    <div class="card"><h2>Login / Register</h2>
      <input id="loginEmail" type="email" placeholder="Email"/>
      <input id="loginPassword" type="password" placeholder="Password"/>
      <select id="roleSel"><option value="user">User</option><option value="admin">Admin</option></select>
      <button id="loginBtn">Login</button><button id="registerBtn">Register</button>
    </div>`;
  document.getElementById("loginBtn").onclick = loginUser;
  document.getElementById("registerBtn").onclick = registerUser;
}

async function loginUser() {
  let email = document.getElementById('loginEmail').value;
  let pwd = document.getElementById('loginPassword').value;
  let role = document.getElementById('roleSel').value;
  try {
    await signInWithEmailAndPassword(auth, email, pwd); localStorage.setItem("role", role);
    showDashboard(); logAction("login");
  } catch (e) { alert(e.message); }
}

async function registerUser() {
  let email = document.getElementById('loginEmail').value;
  let pwd = document.getElementById('loginPassword').value;
  try {
    await createUserWithEmailAndPassword(auth, email, pwd); logAction("register");
    alert('Registered. Please login again.'); showAuth();
  } catch (e) { alert(e.message); }
}

function showDashboard() {
  document.getElementById('authSection').style.display = 'none'; logoutBtn.style.display = '';
  let role = localStorage.getItem("role") || "user";
  auth.onAuthStateChanged(user => {
    if (user) {
      if (role === 'admin') renderAdmin(user.email);
      else renderUser(user.email);
    }
  });
}

// --- ADMIN SECTION ---
function renderAdmin() {
  document.getElementById('adminSection').style.display = '';
  document.getElementById('userSection').style.display = 'none';
  document.getElementById('adminSection').innerHTML = `
    <div class="card">
      <h2>Add New Product</h2>
      <input id="prodName" placeholder="Product name"/>
      <input id="prodDesc" placeholder="Description"/>
      <input id="prodPrice" type="number" placeholder="Price"/>
      <input id="prodImgUrl" placeholder="Image URL"/>
      <button id="addProductBtn">Add Product</button>
      <div id="productList"></div>
    </div>
    <div class="card">
      <h2>All Orders</h2>
      <div id="adminOrderList"></div>
    </div>`;
  document.getElementById("addProductBtn").onclick = addProduct;
  loadProductsAdmin();
  loadOrdersAdmin();
}

async function addProduct() {
  let name = document.getElementById('prodName').value;
  let desc = document.getElementById('prodDesc').value;
  let price = document.getElementById('prodPrice').value;
  let img = document.getElementById('prodImgUrl').value;
  if (!name || !desc || !price) { alert("All fields except image are required!"); return; }
  await addDoc(collection(db, "products"), { name, desc, price, img });
  logAction("add_product");
  loadProductsAdmin();
}

async function loadProductsAdmin() {
  let pList = document.getElementById('productList');
  if (!pList) return;
  let data = await getDocs(collection(db, "products"));
  let html = "";
  data.forEach(d => {
    let p = d.data();
    html += `
      <div class="product-item">
        <img src="${p.img || 'https://via.placeholder.com/110x85?text=No+Image'}" class="product-img" alt="${p.name}" />
        <div class="prod-details">
          <div class="prod-title">${p.name} <span class="prod-price">(₹${p.price})</span></div>
          <div class="prod-desc">${p.desc}</div>
          <div class="prod-actions">
            <button onclick="deleteProduct('${d.id}')">Delete</button>
          </div>
        </div>
      </div>
    `;
  });
  pList.innerHTML = `<div class="product-list">${html}</div>`;
}

window.deleteProduct = async function(id) {
  await deleteDoc(doc(db, "products", id));
  logAction("delete_product");
  loadProductsAdmin();
};

async function loadOrdersAdmin() {
  let oList = document.getElementById('adminOrderList');
  let data = await getDocs(collection(db, "orders"));
  oList.innerHTML = "";
  data.forEach(d => {
    let o = d.data();
    oList.innerHTML += `<div>
      <b>By:</b> ${o.user} | <b>Total:</b> ₹${o.total}<br>
      <b>Items:</b> ${o.items.map(x => x.name + " (" + x.qty + ")").join(", ")}
    </div>`;
  });
}

// --- USER SECTION ---
function renderUser(userEmail) {
  document.getElementById('userSection').style.display = '';
  document.getElementById('adminSection').style.display = 'none';
  document.getElementById('userSection').innerHTML = `
    <div class="card">
      <h2>Our Products</h2>
      <div id="userProductList"></div>
    </div>
    <div class="card">
       <h2>My Cart</h2>
       <div id="cartList"></div>
       <b>Total: ₹<span id="cartTotal">0</span></b>
       <button id="orderBtn">Place Order</button>
    </div>
    <div class="card">
      <h2>My Orders</h2>
      <div id="myOrderList"></div>
    </div>
  `;
  loadUserProducts();
  loadUserOrders(userEmail);
  setupCart(userEmail);
}

let cart = [];
function setupCart(userEmail) {
  cart = []; renderCart();
  document.getElementById("orderBtn").onclick = function () {
    if (cart.length === 0) { alert("Cart empty!"); return; }
    let total = cart.reduce((a, x) => a + x.price * x.qty, 0);
    addDoc(collection(db, "orders"), { user: userEmail, total, items: cart }); cart = []; renderCart();
    alert("Order placed!"); logAction("place_order");
  };
}
function renderCart() {
  let cList = document.getElementById('cartList');
  let cTotal = document.getElementById('cartTotal');
  cList.innerHTML = ''; let total = 0;
  cart.forEach((item, i) => {
    cList.innerHTML += `<div>
      ${item.name} (₹${item.price}) × ${item.qty}
      <button onclick="removeFromCart(${i})">Remove</button>
    </div>`;
    total += item.price * item.qty;
  });
  cTotal.textContent = total;
}
window.removeFromCart = function (idx) { cart.splice(idx, 1); renderCart(); }

async function loadUserProducts() {
  let pList = document.getElementById('userProductList');
  let data = await getDocs(collection(db, "products"));
  let html = "";
  data.forEach(d => {
    let p = d.data();
    html += `
      <div class="product-item">
        <img src="${p.img || 'https://via.placeholder.com/110x85?text=No+Image'}" class="product-img" alt="${p.name}" />
        <div class="prod-details">
          <div class="prod-title">${p.name} <span class="prod-price">(₹${p.price})</span></div>
          <div class="prod-desc">${p.desc}</div>
          <div class="prod-actions">
            <button onclick="addToCart('${d.id}','${p.name}',${p.price})">Add to Cart</button>
          </div>
        </div>
      </div>
    `;
  });
  pList.innerHTML = `<div class="product-list">${html}</div>`;
}
window.addToCart = function (id, name, price) {
  let found = cart.find(x => x.id === id);
  if (found) { found.qty++; } else { cart.push({ id, name, price, qty: 1 }); }
  renderCart();
};

async function loadUserOrders(userEmail) {
  let mList = document.getElementById('myOrderList');
  let data = await getDocs(collection(db, "orders"));
  mList.innerHTML = "";
  data.forEach(d => {
    let o = d.data();
    if (o.user === userEmail) {
      mList.innerHTML += `<div>
        <b>Order:</b> ₹${o.total} | <b>Items:</b> ${o.items.map(x => x.name + " (" + x.qty + ")").join(", ")}
      </div>`;
    }
  });
}

// --- Logging ---
async function logAction(action) {
  await addDoc(collection(db, "logs"), {
    user: auth.currentUser ? auth.currentUser.email : null,
    action, timestamp: new Date().toISOString()
  });
}
