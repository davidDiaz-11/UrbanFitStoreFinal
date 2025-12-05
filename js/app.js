// =====================================================
// CONFIGURACIÓN GLOBAL
// =====================================================
window.API_URL =
  "https://proyectofinalprogramacionweb-production-e053.up.railway.app/api";


const STORAGE_KEYS = {
  theme: "uf_theme",
  fontSize: "uf_font_size",
  fontFamily: "uf_font_family",
};

// =====================================================
// IDENTIFICAR USUARIO ACTUAL
// =====================================================
function getCurrentUserId() {
  const userStr = localStorage.getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr).id;
  } catch {
    return null;
  }
}

function getSettingsKey() {
  const id = getCurrentUserId();
  return id ? `urbanfit_settings_${id}` : null;
}

// =====================================================
// GUARDAR AJUSTES POR USUARIO
// =====================================================
function saveUserSetting(key, value) {
  const keyName = getSettingsKey();
  if (!keyName) return;

  const current = JSON.parse(localStorage.getItem(keyName) || "{}");
  current[key] = value;

  localStorage.setItem(keyName, JSON.stringify(current));
  console.log("💾 GUARDADO:", keyName, current);
}

// =====================================================
// APLICAR AJUSTES POR USUARIO
// =====================================================
function applyUserSettings() {
  const settingsKey = getSettingsKey();
  if (!settingsKey) return;

  const settings = JSON.parse(localStorage.getItem(settingsKey) || "{}");
  console.log("🎨 Aplicando ajustes:", settingsKey, settings);

  // Tema
  if (settings.theme) {
    if (settings.theme === "dark") {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }

  // Tamaño de fuente
  if (settings.fontSize) {
    document.documentElement.style.fontSize =
      settings.fontSize === "small"
        ? "13px"
        : settings.fontSize === "large"
        ? "19px"
        : "16px";
  }

  // Tipo de fuente
  if (settings.fontType) {
    const families = {
      sans: "Segoe UI, sans-serif",
      serif: "Georgia, serif",
      mono: "Courier New, monospace",
    };
    document.body.style.fontFamily =
      families[settings.fontType] || families.sans;
  }
}

// =====================================================
// LOGIN → GUARDAR USUARIO Y APLICAR AJUSTES
// =====================================================
function onLoginSuccess(user, token) {
  localStorage.setItem("user", JSON.stringify(user));
  localStorage.setItem("token", token);
  localStorage.setItem("userName", user.name);

  applyUserSettings();
}

// =====================================================
// LOGOUT
// =====================================================
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("userName");
  window.location.href = "login.html";
}

// =====================================================
// MOSTRAR USUARIO EN HEADER
// =====================================================
function loadUserInfo() {
  const userBox = document.getElementById("userBox");
  if (!userBox) return;

  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    userBox.innerHTML = `<a href="login.html" class="btn-principal">Iniciar sesión</a>`;
    return;
  }

  const isAdmin = user.role === "admin";

  userBox.innerHTML = `
    <p>
      Hola, <strong>${isAdmin ? "Administrador " : ""}${user.name}</strong>
      ${isAdmin ? "(Admin)" : ""}
    </p>
    ${
      isAdmin
        ? `<a href="admin.html" class="btn-principal">Administración</a>`
        : ""
    }
    <button id="logoutBtn">Cerrar sesión</button>
  `;

  document.getElementById("logoutBtn").addEventListener("click", logout);
}

// =============== CONTADOR DEL CARRITO ===============
window.updateCartCount = async function () {
  const token = localStorage.getItem("token");
  const counter = document.getElementById("cart-count");

  if (!counter) return;

  if (!token) {
    counter.classList.add("hidden");
    return;
  }

  try {
    const res = await fetch(`${window.API_URL}/cart`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    const totalItems = data.items.reduce((sum, it) => sum + it.quantity, 0);

    if (totalItems > 0) {
      counter.textContent = totalItems;
      counter.classList.remove("hidden");
    } else {
      counter.classList.add("hidden");
    }

  } catch (err) {
    console.error("Error al actualizar contador del carrito:", err);
  }
};

// =============== CONTADOR DE WISHLIST ===============
window.updateWishlistCount = async function () {
  const token = localStorage.getItem("token");
  const counter = document.getElementById("wishlist-count");

  if (!counter) return;

  if (!token) {
    counter.classList.add("hidden");
    return;
  }

  try {
    const res = await fetch(`${window.API_URL}/wishlist`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      counter.classList.add("hidden");
      return;
    }

    const data = await res.json();

    // asumimos que el backend responde: [{ product_id, name, ... }, ...]
    const totalItems = Array.isArray(data) ? data.length : 0;

    if (totalItems > 0) {
      counter.textContent = totalItems;
      counter.classList.remove("hidden");
    } else {
      counter.classList.add("hidden");
    }
  } catch (err) {
    console.error("Error al actualizar contador de wishlist:", err);
  }
};



// =====================================================
// INICIALIZACIÓN PRINCIPAL
// =====================================================
document.addEventListener("DOMContentLoaded", () => {
  loadUserInfo();
  updateCartCount();
  applyUserSettings();
  updateWishlistCount();

  // -------- ACCESIBILIDAD --------
  const accBtn = document.getElementById("accessibility-btn");
  const accPanel = document.getElementById("accessibility-panel");
  const themeBtn = document.getElementById("theme-toggle");

  if (accBtn && accPanel) {
    accBtn.addEventListener("click", () => {
      accPanel.style.display =
        accPanel.style.display === "flex" ? "none" : "flex";
    });
  }

  // ---- Tema ----
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const isDark = document.body.classList.toggle("dark-mode");
      saveUserSetting("theme", isDark ? "dark" : "light");
    });
  }

  // ---- Tamaño de letra ----
  document.querySelectorAll(".font-size-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const size = btn.dataset.size;
      document.documentElement.style.fontSize =
        size === "small" ? "13px" : size === "large" ? "19px" : "16px";
      saveUserSetting("fontSize", size);
    });
  });

  // ---- Tipo de letra ----
  document.querySelectorAll(".font-type-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.dataset.type;
      const families = {
        sans: "Segoe UI, sans-serif",
        serif: "Georgia, serif",
        mono: "Courier New, monospace",
      };
      document.body.style.fontFamily = families[type];
      saveUserSetting("fontType", type);
    });
  });

  // ---- FAQ ----
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const answer = btn.nextElementSibling;
      answer.style.display =
        answer.style.display === "block" ? "none" : "block";
    });
  });
});
