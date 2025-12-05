// frontend/wishlist.js
window.API_URL =
  "https://proyectofinalprogramacionweb-production-e053.up.railway.app/api";

function getToken() {
  return localStorage.getItem("token");
}

async function loadWishlist() {
  const token = getToken();
  if (!token) {
    alert("Debes iniciar sesión para ver tu lista de deseos.");
    window.location.href = "login.html";
    return;
  }

  try {
    const res = await fetch(`${window.API_URL}/wishlist`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      console.error("Error wishlist:", await res.text());
      return;
    }

    const items = await res.json();
    console.log("Wishlist items:", items); // 👈 para que veas en consola

    const container = document.getElementById("wishlist-items");
    if (!container) return;

    container.innerHTML = "";

    if (!items.length) {
      container.innerHTML = "<p>No tienes productos en tu lista de deseos.</p>";
      if (typeof updateWishlistCount === "function") updateWishlistCount();
      return;
    }

    items.forEach((item) => {
      const div = document.createElement("div");
      div.classList.add("wishlist-item");

      const img = item.image_url || "img/logo.jpg";
      const price = Number(item.price || 0).toFixed(2);
      const finalPrice = Number(item.final_price || item.price || 0).toFixed(2);

      div.innerHTML = `
        <img src="${img}" alt="${item.name}">
        <div class="wishlist-details">
          <h3>${item.name}</h3>
          ${
            item.is_on_sale
              ? `
                <p>
                  <span class="price-old">$${price}</span>
                  <span class="price-new">$${finalPrice}</span>
                </p>
              `
              : `<p>$${price}</p>`
          }
          <p class="wishlist-desc">${item.description || ""}</p>
        </div>

        <div class="wishlist-actions">
          <button class="add-from-wishlist" data-product-id="${
            item.product_id
          }">
            Agregar al carrito
          </button>
          <button class="remove-from-wishlist" data-product-id="${
            item.product_id
          }">
            Quitar
          </button>
        </div>
      `;

      container.appendChild(div);
    });

    setupWishlistActions();

    if (typeof updateWishlistCount === "function") updateWishlistCount();
  } catch (err) {
    console.error("Error cargando wishlist:", err);
  }
}

function setupWishlistActions() {
  const token = getToken();

  // AGREGAR AL CARRITO
  document.querySelectorAll(".add-from-wishlist").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const productId = btn.dataset.productId;

      try {
        const res = await fetch(`${window.API_URL}/cart/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ product_id: productId, quantity: 1 }),
        });

        const data = await res.json();

        if (!res.ok) {
          alert(data.message || "No se pudo agregar al carrito.");
          return;
        }

        alert("Producto agregado al carrito desde tu lista de deseos.");

        if (typeof updateCartCount === "function") updateCartCount();
      } catch (err) {
        console.error("Error agregando desde wishlist:", err);
        alert("Error al agregar al carrito.");
      }
    });
  });

  // QUITAR DE WISHLIST
  document.querySelectorAll(".remove-from-wishlist").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const productId = btn.dataset.productId;

      if (!confirm("¿Quitar este producto de tu lista de deseos?")) return;

      try {
        const res = await fetch(
          `${window.API_URL}/wishlist/remove/${productId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = await res.json();

        if (!res.ok) {
          alert(data.message || "No se pudo quitar de la lista.");
          return;
        }

        alert("Producto eliminado de tu lista de deseos.");
        loadWishlist(); // recarga lista
      } catch (err) {
        console.error("Error quitando de wishlist:", err);
        alert("Error al quitar de la lista.");
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", loadWishlist);
