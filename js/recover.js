// recover.js
window.API_URL =
  "https://proyectofinalprogramacionweb-production-e053.up.railway.app/api";

document.getElementById("recoverForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;

  const res = await fetch(`${window.API_URL}/auth/recover`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.message || "Error al recuperar contraseña.");
    return;
  }

  alert("Se envió la contraseña a tu correo.");
  window.location.href = "login.html";
});
