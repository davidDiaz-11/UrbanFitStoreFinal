window.API_URL = "https://proyectofinalprogramacionweb-production-e053.up.railway.app/api";

// ===============================
// 🚨 PROTEGER LA PÁGINA DE ADMIN
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user || user.role !== "admin") {
    alert("Acceso denegado. Solo administradores.");
    window.location.href = "index.html";
    return;
  }

  loadAdminProducts();
  loadSalesChart();
  loadTotalSales();
  loadStockReport();
});

// ===============================
// TOKEN
// ===============================
function getToken() {
  return localStorage.getItem("token");
}

// ===============================
// CARGAR PRODUCTOS
// ===============================
async function loadAdminProducts() {
  const token = getToken();

  const res = await fetch(`${window.API_URL}/products/all-admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    console.error("Error cargando productos ADMIN:", await res.text());
    return;
  }

  const products = await res.json();
  const tbody = document.getElementById("admin-products");

  tbody.innerHTML = "";

  products.forEach((prod) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${prod.id}</td>
      <td>${prod.name}</td>
      <td>$${prod.price}</td>

      <td>
        <input type="number" value="${prod.inventory}" 
               class="stock-input" data-id="${prod.id}">
      </td>

      <td>${prod.is_visible ? "Sí" : "No"}</td>

      <td>
        <button class="admin-btn btn-toggle" data-id="${prod.id}">
          ${prod.is_visible ? "Ocultar" : "Mostrar"}
        </button>

        <button class="admin-btn btn-update-stock" data-id="${prod.id}">
          Stock
        </button>

        <button class="admin-btn btn-edit" data-id="${prod.id}">
          Editar
        </button>

        <button class="admin-btn btn-delete" data-id="${prod.id}">
          Eliminar
        </button>
      </td>
    `;

    tbody.appendChild(row);
  });

  // Activar botones después de renderizar la tabla
  setupButtons();
}

// ===============================
// BOTONES PRINCIPALES
// ===============================
function setupButtons() {
  setupToggleButtons();
  setupStockButtons();
  setupEditButtons();
  setupDeleteButtons();
}

// ===============================
// CAMBIAR VISIBILIDAD
// ===============================
function setupToggleButtons() {
  document.querySelectorAll(".btn-toggle").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;

      await fetch(`${window.API_URL}/products/toggle/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      loadAdminProducts();
    });
  });
}

// ===============================
// ACTUALIZAR STOCK
// ===============================
function setupStockButtons() {
  document.querySelectorAll(".btn-update-stock").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const stockInput = document.querySelector(
        `.stock-input[data-id="${id}"]`
      );

      await fetch(`${window.API_URL}/products/stock/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inventory: stockInput.value }),
      });

      alert("Stock actualizado");
      loadAdminProducts();
    });
  });
}

// ===============================
// CREAR PRODUCTO
// ===============================
document
  .getElementById("create-product-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const newProduct = {
      name: document.getElementById("new-name").value,
      description: document.getElementById("new-description").value,
      price: document.getElementById("new-price").value,
      inventory: document.getElementById("new-inventory").value,
      image_url: document.getElementById("new-image").value,
      category_id: document.getElementById("new-category").value,
      is_on_sale: document.getElementById("new-sale").value,
    };

    await fetch(`${window.API_URL}/products`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newProduct),
    });

    alert("Producto creado");
    loadAdminProducts();
  });

// ===============================
// EDITAR PRODUCTO — MOSTRAR FORM
// ===============================
function setupEditButtons() {
  document.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;

      const res = await fetch(`${window.API_URL}/products/${id}`);
      const product = await res.json();

      document.getElementById("edit-id").value = product.id;
      document.getElementById("edit-name").value = product.name;
      document.getElementById("edit-description").value = product.description;
      document.getElementById("edit-price").value = product.price;
      document.getElementById("edit-inventory").value = product.inventory;
      document.getElementById("edit-image").value = product.image_url;
      document.getElementById("edit-category").value = product.category_id;
      document.getElementById("edit-sale").value = product.is_on_sale;

      document.getElementById("edit-section").style.display = "block";
      window.scrollTo(0, 0);
    });
  });
}

// ===============================
// GUARDAR CAMBIOS EN PRODUCTO
// ===============================
document
  .getElementById("edit-product-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("edit-id").value;

    const updatedProduct = {
      name: document.getElementById("edit-name").value,
      description: document.getElementById("edit-description").value,
      price: document.getElementById("edit-price").value,
      inventory: document.getElementById("edit-inventory").value,
      image_url: document.getElementById("edit-image").value,
      category_id: document.getElementById("edit-category").value,
      is_on_sale: document.getElementById("edit-sale").value,
    };

    await fetch(`${window.API_URL}/products/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedProduct),
    });

    alert("Producto actualizado");
    document.getElementById("edit-section").style.display = "none";
    loadAdminProducts();
  });

// ===============================
// ELIMINAR PRODUCTO
// ===============================
function setupDeleteButtons() {
  document.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;

      if (!confirm("¿Seguro que deseas eliminar este producto?")) return;

      await fetch(`${window.API_URL}/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      alert("Producto eliminado");
      loadAdminProducts();
    });
  });
}

async function loadSalesChart() {
  const res = await fetch(`${window.API_URL}/admin/sales-by-category`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  const data = await res.json();

  const labels = data.map((x) => x.category_name);
  const totals = data.map((x) => x.total_sales);

  const ctx = document.getElementById("salesChart").getContext("2d");

  new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Ventas por Categoría (MXN)",
          data: totals,
          backgroundColor: "rgba(54, 162, 235, 0.7)",
        },
      ],
    },
  });
}

async function loadTotalSales() {
  const res = await fetch(`${window.API_URL}/admin/total-sales`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  const data = await res.json();

  document.getElementById("total-sales").textContent = `$${Number(
    data.total_sales || 0
  ).toFixed(2)} MXN`;
}

async function loadStockReport() {
  const res = await fetch(`${window.API_URL}/admin/inventory`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  const data = await res.json();
  const tbody = document.getElementById("stock-report");

  tbody.innerHTML = "";

  data.forEach((row) => {
    tbody.innerHTML += `
      <tr>
        <td>${row.category_name}</td>
        <td>${row.total_stock}</td>
      </tr>
    `;
  });
}
