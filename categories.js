window.API_URL =
  "https://proyectofinalprogramacionweb-production-e053.up.railway.app/api";

async function loadCategories() {
  const container = document.getElementById("categories-grid");

  if (!container) {
    console.error("❌ No existe el contenedor #categories-grid");
    return;
  }

  try {
    const res = await fetch(`${window.API_URL}/categories`);

    if (!res.ok) {
      console.error("❌ Error al obtener categorías:", res.status);
      return;
    }

    const categories = await res.json();
    console.log("Categorías cargadas:", categories);

    container.innerHTML = "";

    if (categories.length === 0) {
      container.innerHTML = "<p>No hay categorías registradas.</p>";
      return;
    }

    categories.forEach((cat) => {
      const div = document.createElement("div");
      div.classList.add("category-card");

      div.innerHTML = `
        <img src="${cat.image_url}" alt="${cat.name}" class="category-img">
        <h3>${cat.name}</h3>
    `;

      div.addEventListener("click", () => {
        window.location.href = `productos.html?categoria=${cat.id}`;
      });

      container.appendChild(div);
    });
  } catch (err) {
    console.error("❌ Error de red:", err);
  }
}

document.addEventListener("DOMContentLoaded", loadCategories);
