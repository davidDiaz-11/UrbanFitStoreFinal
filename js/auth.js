window.API_URL =
  "https://proyectofinalprogramacionweb-production-e053.up.railway.app/api";

function saveToken(token) {
  localStorage.setItem("token", token);
}

function getToken() {
  return localStorage.getItem("token");
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("userName");
  window.location.href = "login.html";
}

// =====================================================
// LOGIN
// =====================================================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      const res = await fetch(`${window.API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) return alert(data.message);

      saveToken(data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("userName", data.user.name);

      // APLICAR AJUSTES DEL USUARIO (por si existen)
      applyUserSettings();

      alert("Sesión iniciada");
      window.location.href = "index.html";
    } catch (err) {
      console.error(err);
      alert("Error de conexión");
    }
  });
}

// =====================================================
// REGISTRO
// =====================================================
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword)
      return alert("Las contraseñas no coinciden");

    try {
      const res = await fetch(`${window.API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) return alert(data.message);

      saveToken(data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("userName", data.user.name);

      alert("Registro exitoso");
      window.location.href = "index.html";
    } catch (err) {
      console.error(err);
      alert("No se pudo registrar");
    }
  });
}
