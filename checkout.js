window.API_URL =
  "https://proyectofinalprogramacionweb-production-e053.up.railway.app/api";

function getToken() {
  return localStorage.getItem("token");
}

// ------------------------------
// CUPONES VÁLIDOS
// ------------------------------
const validCoupons = ["DESCUENTO10", "URBANFIT10"];
let appliedCoupon = null;
let cartSubtotal = 0;

// ------------------------------
// CARGAR SUBTOTAL DEL CARRITO
// ------------------------------
async function loadCartSubtotal() {
  const token = getToken();
  const res = await fetch(`${window.API_URL}/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();

  cartSubtotal = data.subtotal;
  updateSummary();
}

// ------------------------------
// CALCULAR RESUMEN
// ------------------------------
function updateSummary() {
  const country = document.getElementById("shipping_country").value;

  let taxRate = 0.16;
  let shippingCost = 150;

  if (country === "Estados Unidos") {
    taxRate = 0.1;
    shippingCost = 15;
  }

  if (country === "España") {
    taxRate = 0.21;
    shippingCost = 10;
  }

  let discountAmount = appliedCoupon ? cartSubtotal * 0.1 : 0;

  let taxAmount = (cartSubtotal - discountAmount) * taxRate;

  const total = cartSubtotal - discountAmount + taxAmount + shippingCost;

  document.getElementById(
    "summary-subtotal"
  ).textContent = `Subtotal: $${cartSubtotal.toFixed(2)}`;

  if (appliedCoupon) {
    document.getElementById("summary-discount").style.display = "block";
    document.getElementById(
      "summary-discount"
    ).textContent = `Descuento: -$${discountAmount.toFixed(2)}`;
  } else {
    document.getElementById("summary-discount").style.display = "none";
  }

  document.getElementById(
    "summary-tax"
  ).textContent = `Impuestos: $${taxAmount.toFixed(2)}`;

  document.getElementById(
    "summary-shipping"
  ).textContent = `Envío: $${shippingCost.toFixed(2)}`;

  document.getElementById(
    "summary-total"
  ).textContent = `Total: $${total.toFixed(2)}`;
}

// ======================================================
// 🟦 MOSTRAR SIMULACIÓN DE MÉTODO DE PAGO
// ======================================================
function showPaymentSimulation() {
  const method = document.getElementById("payment_method").value;
  const box = document.getElementById("payment-simulation");

  box.innerHTML = "";

  // PAYPAL
  if (method === "paypal") {
    box.innerHTML = `
      <div class="payment-box">
        <h4>Simulación PayPal</h4>

        <input id="paypal_email" type="email" placeholder="Tu correo de PayPal" class="pay-input">

        <p>Haz clic para simular un pago con PayPal.</p>
        <button type="button" id="btn-paypal" class="btn-principal">Simular Pago PayPal</button>
      </div>
    `;
  }

  // TARJETA
  if (method === "tarjeta") {
    box.innerHTML = `
      <div class="payment-box">
        <h4>Pago con Tarjeta</h4>

        <input id="card_number" type="text" placeholder="Número de Tarjeta (16 dígitos)" maxlength="16" class="pay-input">
        <input id="card_holder" type="text" placeholder="Nombre del Titular" class="pay-input">
        <input id="card_exp" type="text" placeholder="MM/YY" maxlength="5" class="pay-input">
        <input id="card_cvv" type="text" placeholder="CVV" maxlength="3" class="pay-input">

        <p style="font-size:12px;color:#555;">Datos ficticios (solo simulación)</p>
      </div>
    `;
  }

  // OXXO (CORREGIDO)
  if (method === "oxxo") {
    box.innerHTML = `
      <div class="payment-box">
        <h4>Pagar en OXXO</h4>
        <p>Se generará un recibo ficticio con un código de barras.</p>

        <button type="button" id="btn-oxxo" class="btn-principal">Generar Recibo Oxxo</button>

        <input id="oxxo_code" type="text" maxlength="8" 
          placeholder="Código OXXO (8 dígitos)" 
          class="pay-input" style="margin-top:10px;">
      </div>
    `;
  }

  attachPaymentEvents();
}

// ======================================================
// EVENTOS PARA BOTONES DE PAGO
// ======================================================
function attachPaymentEvents() {
  // PAYPAL
  const paypal = document.getElementById("btn-paypal");
  if (paypal) {
    paypal.addEventListener("click", () => {
      const paypalField = document.getElementById("paypal_email");
      if (!paypalField.value.trim()) {
        alert("Debes ingresar tu correo de PayPal antes de simular.");
        return;
      }

      alert("Simulando pago PayPal...\n✔ Pago aceptado.");
      paypal.dataset.done = "true";
    });
  }

  // OXXO
  const oxxo = document.getElementById("btn-oxxo");
  if (oxxo) {
    oxxo.addEventListener("click", () => {
      const codigo = Math.floor(Math.random() * 999999999999);
      alert("Recibo OXXO generado:\nCódigo de barras:\n" + codigo);
      oxxo.dataset.done = "true";
    });
  }
}

// ======================================================
// INICIALIZACIÓN
// ======================================================
document.addEventListener("DOMContentLoaded", () => {
  loadCartSubtotal();

  document
    .getElementById("shipping_country")
    .addEventListener("change", updateSummary);

  document
    .getElementById("payment_method")
    .addEventListener("change", showPaymentSimulation);

  // CUPÓN
  const applyBtn = document.getElementById("apply-coupon-btn");
  const couponInput = document.getElementById("coupon_code");
  const message = document.getElementById("coupon-message");

  applyBtn.addEventListener("click", () => {
    const code = couponInput.value.trim().toUpperCase();

    if (validCoupons.includes(code)) {
      appliedCoupon = code;
      message.style.display = "block";
      message.style.color = "green";
      message.textContent = `✔ Cupón "${code}" aplicado.`;
    } else {
      appliedCoupon = null;
      message.style.display = "block";
      message.style.color = "red";
      message.textContent = `❌ Cupón inválido.`;
    }

    updateSummary();
  });

  // -----------------------------
  // FORM SUBMIT - CHECKOUT
  // -----------------------------
  const form = document.getElementById("checkoutForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = getToken();
    if (!token) {
      alert("Debes iniciar sesión para completar la compra.");
      return;
    }

    const method = document.getElementById("payment_method").value;

    // VALIDAR PAYPAL
    if (method === "paypal") {
      const paypalEmail = document.getElementById("paypal_email")?.value.trim();

      if (!paypalEmail) {
        alert("Debes ingresar tu correo de PayPal.");
        return;
      }

      if (!document.getElementById("btn-paypal")?.dataset.done) {
        alert("Debes simular el pago con PayPal antes de continuar.");
        return;
      }
    }

    // VALIDAR OXXO (CORREGIDO)
    if (method === "oxxo") {
      const code = document.getElementById("oxxo_code")?.value.trim();

      if (!document.getElementById("btn-oxxo")?.dataset.done) {
        alert("Debes generar el recibo OXXO antes de continuar.");
        return;
      }

      if (!/^[0-9]{8}$/.test(code)) {
        alert("Debes ingresar un código OXXO válido de 8 dígitos.");
        return;
      }
    }

    // VALIDAR TARJETA
    if (method === "tarjeta") {
      const num = document.getElementById("card_number");
      const holder = document.getElementById("card_holder");
      const exp = document.getElementById("card_exp");
      const cvv = document.getElementById("card_cvv");

      if (!num.value || !holder.value || !exp.value || !cvv.value) {
        alert("Debes llenar todos los campos de la tarjeta.");
        return;
      }
    }

    const body = {
      shipping_name: document.getElementById("shipping_name").value,
      shipping_address: document.getElementById("shipping_address").value,
      shipping_city: document.getElementById("shipping_city").value,
      shipping_postal: document.getElementById("shipping_postal").value,
      shipping_country: document.getElementById("shipping_country").value,
      payment_method: method,
      coupon_code: appliedCoupon,
    };

    // ENVIAR CHECKOUT
    try {
      const res = await fetch(`${window.API_URL}/orders/checkout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Error en el checkout");
        return;
      }

      alert("Compra realizada con éxito. Revisa tu correo.");
      window.location.href = "index.html";
    } catch (err) {
      console.error("Error en checkout:", err);
      alert("No se pudo finalizar la compra.");
    }
  });
});
