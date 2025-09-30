(function () {
  // ====== Catálogo ======
  const CATALOG = [
    {
      id: "tee-bloodykiss",
      name: "Remera Bloody Kiss",
      category: "remeras",
      featured: true,
      label: "Nuevo",
      price: 18000,
      sizes: ["S", "M", "L", "XL"],
      stock: { S: 10, M: 12, L: 8, XL: 5 },
      img: "assets/img/bloodykiss.png",
    },
    {
      id: "tee-cursed",
      name: "Remera Cursed Vision",
      category: "remeras",
      featured: true,
      price: 18000,
      sizes: ["S", "M", "L", "XL"],
      stock: { S: 9, M: 11, L: 7, XL: 4 },
      img: "assets/img/cursed.png",
    },
    {
      id: "tee-bite",
      name: "Remera Love at First Bite",
      category: "remeras",
      featured: true,
      price: 18000,
      sizes: ["S", "M", "L", "XL"],
      stock: { S: 8, M: 10, L: 6, XL: 3 },
      img: "assets/img/loveatfirstbite.png",
    },
    {
      id: "tee-perritu",
      name: "Remera Que me parta el amor (Perritu)",
      category: "remeras",
      price: 18000,
      sizes: ["S", "M", "L", "XL"],
      stock: { S: 7, M: 9, L: 5, XL: 3 },
      img: "assets/img/perritu.png",
    },
    {
      id: "tee-santos",
      name: "Remera Ni santos ni demonios",
      category: "remeras",
      price: 18000,
      sizes: ["S", "M", "L", "XL"],
      stock: { S: 6, M: 8, L: 5, XL: 2 },
      img: "assets/img/santosdemonios.png",
    },
    {
      id: "tee-fiel",
      name: "Remera Sucio pero fiel",
      category: "remeras",
      price: 18000,
      sizes: ["S", "M", "L", "XL"],
      stock: { S: 6, M: 8, L: 5, XL: 2 },
      img: "assets/img/sucioperofiel.png",
    },
  ];
  const PRODUCTS = CATALOG; // alias
  window.PRODUCTS = PRODUCTS;

  const FALLBACK_IMG = "assets/img/placeholder_square.jpg";
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const money = (n) => "$ " + Number(n || 0).toLocaleString("es-AR");

  // ====== Storage Carrito ======
  const CART_KEY = "ta_cart";
  const getCart = () => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch {
      return [];
    }
  };
  const saveCart = (c) => {
    localStorage.setItem(CART_KEY, JSON.stringify(c));
    document.dispatchEvent(new Event("cart:changed"));
  };

  // ====== Render Productos  ======
  function renderProducts() {
    const grid =
      document.querySelector("#products") ||
      document.querySelector("#product-list");
    if (!grid) return;

    grid.innerHTML = PRODUCTS.map((p) => {
      const sizeOptions = (p.sizes || [])
        .map((s) => `<option value="${s}">${s}</option>`)
        .join("");
      return `
      <div class="col-6 col-md-4 col-lg-3">
        <div class="card product-card h-100">
          <div class="position-relative">
            ${
              p.label
                ? `<span class="badge text-bg-danger position-absolute m-2">${p.label}</span>`
                : ""
            }
            <img src="${
              p.img
            }" onerror="this.src='${FALLBACK_IMG}'" class="card-img-top" alt="${
        p.name
      }">
          </div>
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${p.name}</h5>
            <div class="mb-2">
              <label class="form-label small mb-1">Talle</label>
              <select class="form-select form-select-sm" data-role="size" data-id="${
                p.id
              }">
                ${sizeOptions}
              </select>
            </div>
            <div class="price mb-3 fw-semibold">${money(p.price)}</div>
            <button class="btn btn-dark mt-auto" data-add="${
              p.id
            }">Agregar</button>
          </div>
        </div>
      </div>`;
    }).join("");

    // eventos agregar
    $$("[data-add]", grid).forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.add;
        const sizeSel = grid.querySelector(
          `select[data-role="size"][data-id="${id}"]`
        );
        const size = sizeSel ? sizeSel.value : null;
        addToCart(id, size);
      });
    });
  }

  // ====== Lógica Carrito ======
  function addToCart(id, size) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;

    // controla stock por talle si existe
    if (size && p.stock && p.stock[size] <= 0) return;

    const cart = getCart();
    const it = cart.find((x) => x.id === id && x.size === size);
    if (it) it.qty += 1;
    else
      cart.push({
        id: p.id,
        name: p.name,
        price: p.price,
        qty: 1,
        size: size || null,
      });

    // descuenta stock (visual)
    if (size && p.stock) p.stock[size] = Math.max(0, (p.stock[size] || 0) - 1);

    saveCart(cart);
    renderCart();
  }

  function changeQty(id, size, delta) {
    const cart = getCart();
    const it = cart.find((x) => x.id === id && x.size === size);
    if (!it) return;
    it.qty += delta;
    if (it.qty <= 0) removeItem(id, size);
    else {
      saveCart(cart);
      renderCart();
    }
  }

  function removeItem(id, size) {
    const cart = getCart().filter((x) => !(x.id === id && x.size === size));
    saveCart(cart);
    renderCart();
  }

  function renderCart() {
    const list = $("#cart-items");
    const empty = $("#cart-empty");
    const totalEl = $("#cart-total") || $("#total"); // soporta ambos ids
    if (!list || !empty || !totalEl) return;

    const cart = getCart();
    list.innerHTML = "";

    if (cart.length === 0) {
      empty.style.display = "block";
      totalEl.textContent = "$ 0";
      return;
    }
    empty.style.display = "none";

    let total = 0;

    cart.forEach((i) => {
      const p = PRODUCTS.find((x) => x.id === i.id);
      const img = p?.img || FALLBACK_IMG;
      const name = p?.name || i.id;
      const line = (p?.price ?? i.price) * i.qty;
      total += line;

      const row = document.createElement("div");
      row.className = "list-group-item d-flex align-items-center gap-3";
      row.innerHTML = `
        <img class="cart-thumb" src="${img}" onerror="this.src='${FALLBACK_IMG}'" alt="${name}">
        <div class="me-auto">
          <div class="fw-semibold">${name}</div>
          <div class="text-secondary small">${
            i.size ? `Talle ${i.size} · ` : ""
          }x${i.qty}</div>
        </div>
        <div class="d-flex align-items-center gap-2">
          <button class="btn btn-sm btn-outline-dark" data-dec="${
            i.id
          }" data-size="${i.size || ""}" aria-label="Restar">-</button>
          <button class="btn btn-sm btn-outline-dark" data-inc="${
            i.id
          }" data-size="${i.size || ""}" aria-label="Sumar">+</button>
          <span class="fw-semibold">${money(line)}</span>
          <button class="btn btn-sm btn-danger" data-del="${i.id}" data-size="${
        i.size || ""
      }" aria-label="Quitar">x</button>
        </div>
      `;
      list.appendChild(row);
    });

    totalEl.textContent = money(total);

    // eventos de fila
    $$("[data-dec]", list).forEach((b) =>
      b.addEventListener("click", () =>
        changeQty(b.dataset.dec, b.dataset.size || null, -1)
      )
    );
    $$("[data-inc]", list).forEach((b) =>
      b.addEventListener("click", () =>
        changeQty(b.dataset.inc, b.dataset.size || null, +1)
      )
    );
    $$("[data-del]", list).forEach((b) =>
      b.addEventListener("click", () =>
        removeItem(b.dataset.del, b.dataset.size || null)
      )
    );
  }

  // ====== Init ======
  document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
    renderCart();

    // evita alert(); muestra feedback inline
    const checkout = $("#checkout-btn");
    if (checkout) {
      checkout.addEventListener("click", () => {
        const msg = $("#checkout-msg") || document.createElement("div");
        msg.id = "checkout-msg";
        msg.className = "mt-2 small text-success";
        msg.textContent =
          "¡Gracias! Demo listo. Podés conectar tu pasarela más adelante.";
        checkout.parentElement.appendChild(msg);
      });
    }
  });

  // ====== Badge de carrito ======
  document.addEventListener("cart:changed", () => {
    const el = document.getElementById("cart-count");
    if (!el) return;
    const total = getCart().reduce((a, i) => a + (i.qty || 1), 0);
    el.textContent = total;
  });
})();
