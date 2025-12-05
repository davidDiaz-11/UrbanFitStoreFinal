window.API_URL =
  "https://proyectofinalprogramacionweb-production-e053.up.railway.app/api";

function getToken() {
  return localStorage.getItem("token");
}

async function loadCart() {
  const token = getToken();

  if (!token) {
    alert("Debes iniciar sesión para ver tu carrito.");
    window.location.href = "login.html";
    return;
  }

  const res = await fetch(`${window.API_URL}/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();

  // --- BORRA LA LÍNEA DE priceToShow DE AQUÍ ---

  const container = document.getElementById("cart-items");
  const subtotalTag = document.getElementById("subtotal");

  if (!container) return;

  container.innerHTML = "";

  data.items.forEach((item) => {
    // --- PONLA AQUÍ ADENTRO ---
    // Ahora sí 'item' existe porque estamos dentro del bucle
    const priceToShow = Number(item.final_price ?? item.price);

    const div = document.createElement("div");
    div.classList.add("cart-item");

    div.innerHTML = `
      <img src="${item.image_url}">
      <div class="cart-item-details">
        <h4>${item.name}</h4>
        ${
          item.is_on_sale
            ? `
        <p>
          <span class="price-old">$${item.price}</span>
          <span class="price-new">$${priceToShow.toFixed(2)}</span>
        </p>
        `
            : `<p>Precio: $${item.price}</p>`
        }
      </div>
      <div class="cart-item-actions">
        <input type="number" min="1" value="${item.quantity}" 
            class="qty-input" data-id="${item.cart_item_id}">
        <button class="delete-btn" data-id="${
          item.cart_item_id
        }">Eliminar</button>
      </div>
    `;

    container.appendChild(div);
  });

  // Asegúrate de que 'data.subtotal' venga del backend, si no, tendrás que calcularlo.
  subtotalTag.textContent = `Subtotal: $${
    data.subtotal ? data.subtotal.toFixed(2) : "0.00"
  }`;

  setupQuantityListeners();
  setupDeleteButtons();
}

function setupQuantityListeners() {
  document.querySelectorAll(".qty-input").forEach((input) => {
    input.addEventListener("change", async () => {
      let qty = Math.max(1, Number(input.value));

      await fetch(`${window.API_URL}/cart/update/${input.dataset.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity: qty }),
      });

      loadCart();
      updateCartCount();
    });
  });
}

function setupDeleteButtons() {
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await fetch(`${window.API_URL}/cart/delete/${btn.dataset.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      loadCart();
      updateCartCount();
    });
  });
}

document.addEventListener("DOMContentLoaded", loadCart);
