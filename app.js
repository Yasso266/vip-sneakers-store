var ACCESS_KEY = "6c71f8d3-52d1-4856-93bd-bba24307fac3";
var SHIPPING = 50;
var SIZES = [41, 42, 43, 44, 45];
var NL = String.fromCharCode(10);
var STORAGE_KEY = "vip_sneakers_cart_v1";

var products = [
  { id: 1, brand: "New Balance", name: "New Balance 530 - White", price: 1250, img: "Images/shoe1.jpeg", pos: "center 80%" },
  { id: 2, brand: "New Balance", name: "New Balance 530 - Black", price: 1250, img: "Images/shoe2.jpeg", pos: "center 80%" },
  { id: 3, brand: "ASICS", name: "ASICS Gel Black", price: 1500, img: "Images/shoe3.jpeg", pos: "center 80%" },
  { id: 4, brand: "ASICS", name: "ASICS Gel Kayano 14", price: 1500, img: "Images/shoe4.jpeg", pos: "center 80%" },
  { id: 5, brand: "ASICS", name: "ASICS Gel NYC - Blue", price: 1500, img: "Images/shoe5.jpeg", pos: "center 80%" },
  { id: 6, brand: "Nike", name: "Nike Air Force 1 - White", price: 1000, img: "Images/shoe6.jpeg", pos: "center" }
];

var cart = loadCart();
var selected = {};
var activeBrand = "all";

var container = document.getElementById("products");
var cartEl = document.getElementById("cart");
var overlay = document.getElementById("overlay");
var itemsEl = document.getElementById("cart-items");
var checkoutEl = document.getElementById("checkout");
var countEl = document.getElementById("cart-count");

function loadCart() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    var parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (e) {}
}

function setBrand(brand, btn) {
  activeBrand = brand;
  var buttons = document.querySelectorAll(".filter-btn");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].classList.remove("active");
  }
  if (btn) btn.classList.add("active");
  renderProducts();
}

function renderProducts() {
  var html = "";
  for (var k = 0; k < products.length; k++) {
    var p = products[k];
    if (activeBrand !== "all" && p.brand !== activeBrand) continue;

    html += '<div class="card">';
    html += '<div class="img-box"><img src="' + p.img + '" alt="' + p.name + '" style="object-position:' + (p.pos || "center") + '"></div>';
    html += '<h3 dir="ltr">' + p.name + '</h3>';
    html += '<div class="price-row"><span class="price">' + p.price + ' جنيه</span></div>';
    html += '<p class="sizes-label">اختار المقاس:</p>';
    html += '<div class="sizes">';
    for (var s = 0; s < SIZES.length; s++) {
      var cls = (selected[p.id] === SIZES[s]) ? "size-btn active" : "size-btn";
      html += '<button class="' + cls + '" onclick="selectSize(' + p.id + ',' + SIZES[s] + ')">' + SIZES[s] + '</button>';
    }
    html += '</div>';
    html += '<button class="add-btn" onclick="addToCart(' + p.id + ')">أضف للسلة</button>';
    html += '</div>';
  }
  container.innerHTML = html;
}

function selectSize(id, size) {
  selected[id] = size;
  renderProducts();
}

function findProduct(id) {
  for (var k = 0; k < products.length; k++) {
    if (products[k].id === id) return products[k];
  }
  return null;
}

function toast(msg) {
  var t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(function () { t.classList.remove("show"); }, 2000);
}

function addToCart(id) {
  var size = selected[id];
  if (!size) {
    toast("اختار المقاس الأول");
    return;
  }
  var found = null;
  for (var k = 0; k < cart.length; k++) {
    if (cart[k].id === id && cart[k].size === size) found = cart[k];
  }
  if (found) {
    found.qty++;
  } else {
    var p = findProduct(id);
    cart.push({ id: p.id, name: p.name, price: p.price, img: p.img, size: size, qty: 1 });
  }
  saveCart();
  renderCart();
  openCart();
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
  renderCart();
}

function getSubtotal() {
  var t = 0;
  for (var k = 0; k < cart.length; k++) {
    t += cart[k].price * cart[k].qty;
  }
  return t;
}

function renderCart() {
  var count = 0;
  if (cart.length === 0) {
    itemsEl.innerHTML = '<p class="empty">السلة فاضية</p>';
    checkoutEl.style.display = "none";
  } else {
    var html = "";
    for (var k = 0; k < cart.length; k++) {
      var i = cart[k];
      count += i.qty;
      html += '<div class="cart-item">';
      html += '<img src="' + i.img + '" alt="">';
      html += '<div class="info">';
      html += '<p dir="ltr">' + i.name + '</p>';
      html += '<p class="meta">المقاس: ' + i.size + '</p>';
      html += '<p class="p-price">' + (i.price * i.qty) + ' جنيه</p>';
      html += '</div>';
      html += '<div class="qty">';
      html += '<button onclick="changeQty(' + k + ', 1)">+</button>';
      html += '<span>' + i.qty + '</span>';
      html += '<button onclick="changeQty(' + k + ', -1)">-</button>';
      html += '</div>';
      html += '</div>';
    }
    itemsEl.innerHTML = html;
    checkoutEl.style.display = "flex";
    var sub = getSubtotal();
    document.getElementById("sum-sub").textContent = sub;
    document.getElementById("sum-ship").textContent = SHIPPING;
    document.getElementById("sum-total").textContent = sub + SHIPPING;
  }
  countEl.textContent = count;
}

function openCart() {
  cartEl.classList.add("open");
  overlay.classList.add("show");
}

function closeCart() {
  cartEl.classList.remove("open");
  overlay.classList.remove("show");
}

function closeSuccess() {
  document.getElementById("success").classList.remove("show");
}

function showError(msg) {
  document.getElementById("form-error").textContent = msg;
}

function submitOrder() {
  showError("");
  if (cart.length === 0) {
    showError("السلة فاضية");
    return;
  }
  var name = document.getElementById("cust-name").value.trim();
  var phone = document.getElementById("cust-phone").value.split(" ").join("");
  var gov = document.getElementById("cust-gov").value;
  var address = document.getElementById("cust-address").value.trim();
  var notes = document.getElementById("cust-notes").value.trim();

  if (!name || !phone || !gov || !address) {
    showError("من فضلك املا كل البيانات المطلوبة");
    return;
  }
  if (name.length < 3 || name.length > 80) {
    showError("الاسم غير صحيح");
    return;
  }
  if (!/^01[0125][0-9]{8}$/.test(phone)) {
    showError("رقم الموبايل غير صحيح (مثال: 01012345678)");
    return;
  }
  if (address.length < 10 || address.length > 200) {
    showError("من فضلك اكتب العنوان بالتفصيل");
    return;
  }
  if (notes.length > 250) {
    showError("الملاحظات طويلة جدًا");
    return;
  }

  var orderNo = "VIP" + Date.now().toString().slice(-6);
  var lines = "";
  for (var k = 0; k < cart.length; k++) {
    var i = cart[k];
    lines += (k + 1) + ") " + i.name + " | مقاس " + i.size + " | الكمية " + i.qty + " | " + (i.price * i.qty) + " جنيه" + NL;
  }
  var sub = getSubtotal();

  var payload = {
    access_key: ACCESS_KEY,
    subject: "طلب جديد " + orderNo,
    from_name: "VIP Sneakers",
    order_number: orderNo,
    name: name,
    phone: phone,
    governorate: gov,
    address: address,
    notes: notes || "لا يوجد",
    order_details: lines,
    subtotal: sub + " جنيه",
    shipping: SHIPPING + " جنيه",
    total: (sub + SHIPPING) + " جنيه",
    payment: "الدفع عند الاستلام"
  };

  var btn = document.getElementById("order-btn");
  btn.disabled = true;
  btn.textContent = "جاري إرسال الطلب...";

  fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(payload)
  })
    .then(function (res) { return res.json(); })
    .then(function (data) {
      btn.disabled = false;
      btn.textContent = "تأكيد الطلب";
      if (data.success) {
        cart = [];
        saveCart();
        renderCart();
        closeCart();
        document.getElementById("order-no").textContent = orderNo;
        document.getElementById("success").classList.add("show");
        document.getElementById("cust-name").value = "";
        document.getElementById("cust-phone").value = "";
        document.getElementById("cust-gov").value = "";
        document.getElementById("cust-address").value = "";
        document.getElementById("cust-notes").value = "";
      } else {
        showError("حصلت مشكلة في إرسال الطلب، حاول تاني");
      }
    })
    .catch(function () {
      btn.disabled = false;
      btn.textContent = "تأكيد الطلب";
      showError("تأكد من الاتصال بالإنترنت وحاول تاني");
    });
}

renderProducts();
renderCart();