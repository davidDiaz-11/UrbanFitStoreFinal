document
  .getElementById("subscribe-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("subscribe-email").value;

    const res = await fetch("https://proyectofinalprogramacionweb-production-e053.up.railway.app/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const json = await res.json();
    alert(json.message);
  });
