window.API_URL =
  "https://proyectofinalprogramacionweb-production-e053.up.railway.app/api";

function getToken() {
  return localStorage.getItem("token");
}

const productsContainer = document.getElementById("products-container");

async function loadProducts() {
  if (!productsContainer) return;

  // Leer parámetros desde la URL (?categoria=3)
  const params = new URLSearchParams(window.location.search);
  const categoryId = params.get("categoria") || "";

  // Leer filtros desde interfaz
  const filterCategory = document.getElementById("filter-category");
  const minPrice = document.getElementById("min-price")?.value || "";
  const maxPrice = document.getElementById("max-price")?.value || "";
  const onSale = document.getElementById("filter-sale")?.checked ? "1" : "";

  // ---------------------------
  //  NUEVO → URL ROBUSTA
  // ---------------------------
  let url = new URL(`${window.API_URL}/products`);
  let query = url.searchParams;

  if (categoryId) query.set("category_id", categoryId);
  if (filterCategory && filterCategory.value)
    query.set("category_id", filterCategory.value);

  if (minPrice) query.set("min_price", minPrice);
  if (maxPrice) query.set("max_price", maxPrice);
  if (onSale) query.set("on_sale", 1);

  url = url.toString();
  // ----------------------------

  try {
    const res = await fetch(url);
    const products = await res.json();

    productsContainer.innerHTML = "";

    if (products.length === 0) {
      productsContainer.innerHTML = "<p>No hay productos con esos filtros.</p>";
      return;
    }

    products.forEach((product) => {
      const card = document.createElement("div");
      card.classList.add("product-card");

      const soldOut =
        product.inventory <= 0 ? `<span class="sold-out">AGOTADO</span>` : "";

      const button =
        product.inventory > 0
          ? `<button class="add-cart-btn" data-id="${product.id}">
               Agregar al carrito
             </button>`
          : `<button class="add-cart-btn" disabled style="background:#666;">
               Sin stock
             </button>`;

      let priceHTML = "";

      if (product.is_on_sale) {
        priceHTML = `
          <p class="price">
            <span class="price-old">$${product.price}</span>
            <span class="price-new">$${product.final_price}</span>
          </p>
          <span class="discount-badge">DESCUENTO 20%</span>
        `;
      } else {
        priceHTML = `<p class="price">$${product.price}</p>`;
      }

      card.innerHTML = `
        <img src="${product.image_url}">
        ${soldOut}
        <h3>${product.name}</h3>
        <p>${product.description}</p>

        ${priceHTML}

        ${button}
        <button class="wishlist-btn" data-id="${product.id}">
          ❤️ Lista de deseos
        </button>
      `;

      productsContainer.appendChild(card);
    });

    setupAddToCartButtons();
    setupWishlistButtons();
  } catch (err) {
    console.error("Error cargando productos:", err);
    productsContainer.innerHTML = "<p>Error al cargar productos.</p>";
  }
}

// ============ CARRITO ============
function setupAddToCartButtons() {
  const buttons = document.querySelectorAll(".add-cart-btn");

  buttons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (btn.disabled) return;

      const id = btn.dataset.id;
      const token = getToken();

      if (!token) {
        alert("Debes iniciar sesión para agregar al carrito.");
        window.location.href = "login.html";
        return;
      }

      const res = await fetch(`${window.API_URL}/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ product_id: id, quantity: 1 }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        return;
      }

      alert("Producto agregado al carrito");
      updateCartCount();
    });
  });
}

// ============ WISHLIST ============
function setupWishlistButtons() {
  const buttons = document.querySelectorAll(".wishlist-btn");

  buttons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const token = getToken();

      if (!token) {
        alert("Debes iniciar sesión para agregar a tu lista de deseos.");
        window.location.href = "login.html";
        return;
      }

      try {
        const res = await fetch(`${window.API_URL}/wishlist/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ product_id: id }),
        });

        const data = await res.json();

        if (!res.ok) {
          alert(data.message);
          return;
        }

        alert("Producto agregado a tu lista de deseos ❤️");

        if (typeof updateWishlistCount === "function") {
          updateWishlistCount();
        }
      } catch (err) {
        console.error("Error al agregar a wishlist:", err);
        alert("No se pudo agregar a la lista de deseos.");
      }
    });
  });
}

// ========= CARGAR FILTROS =========
async function loadFilterCategories() {
  const select = document.getElementById("filter-category");
  if (!select) return;

  const res = await fetch(`${window.API_URL}/categories`);
  const categories = await res.json();

  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.id;
    option.textContent = cat.name;
    select.appendChild(option);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadFilterCategories();
  loadProducts();

  const filterBtn = document.getElementById("apply-filters");
  if (filterBtn) filterBtn.addEventListener("click", loadProducts);
});
