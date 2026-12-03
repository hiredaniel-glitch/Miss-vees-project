document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMBER = "256761858494"; // country code + phone number without any symbols or spaces

  const addButtons = document.querySelectorAll(".mvc-add-btn");
  const basketContainer = document.getElementById("mvc-basket-items");
  const totalDisplay = document.getElementById("mvc-order-total");
  const orderForm = document.getElementById("mvc-order-form");
  const feedbackEl = document.getElementById("mvc-form-feedback");

  if (!basketContainer || !totalDisplay || !orderForm) {
    return;
  }

  const basket = new Map();

  function formatUGX(amount) {
    return `UGX ${Number(amount).toLocaleString("en-US")}`;
  }

  function calculateTotal() {
    let total = 0;
    basket.forEach((item) => {
      total += item.price * item.qty;
    });
    return total;
  }

  function renderBasket() {
    basketContainer.innerHTML = "";

    if (basket.size === 0) {
      const emptyMsg = document.createElement("p");
      emptyMsg.id = "mvc-empty-basket-msg";
      emptyMsg.className = "mvc-empty-msg";
      emptyMsg.textContent = "Your basket is waiting for something delicious.";
      basketContainer.appendChild(emptyMsg);
      totalDisplay.textContent = formatUGX(0);
      return;
    }

    basket.forEach((item, id) => {
      const row = document.createElement("div");
      row.className = "mvc-basket-row";

      const title = document.createElement("span");
      title.className = "mvc-basket-item-title";
      title.textContent = item.name;

      const controls = document.createElement("div");
      controls.className = "mvc-basket-controls";

      const decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "mvc-qty-btn";
      decBtn.textContent = "−";
      decBtn.setAttribute("aria-label", `Decrease quantity of ${item.name}`);
      decBtn.addEventListener("click", () => {
        if (item.qty > 1) {
          item.qty -= 1;
        } else {
          basket.delete(id);
        }
        renderBasket();
      });

      const qtySpan = document.createElement("span");
      qtySpan.className = "mvc-qty-count";
      qtySpan.textContent = String(item.qty);

      const incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "mvc-qty-btn";
      incBtn.textContent = "+";
      incBtn.setAttribute("aria-label", `Increase quantity of ${item.name}`);
      incBtn.addEventListener("click", () => {
        item.qty += 1;
        renderBasket();
      });

      const subtotal = document.createElement("span");
      subtotal.className = "mvc-basket-subtotal";
      subtotal.textContent = formatUGX(item.price * item.qty);

      controls.append(decBtn, qtySpan, incBtn, subtotal);
      row.append(title, controls);
      basketContainer.appendChild(row);
    });

    totalDisplay.textContent = formatUGX(calculateTotal());
  }

  addButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.mvcId;
      const name = btn.dataset.mvcName;
      const price = Number(btn.dataset.mvcPrice);

      if (!id || !name || Number.isNaN(price)) return;

      if (basket.has(id)) {
        basket.get(id).qty += 1;
      } else {
        basket.set(id, { name, price, qty: 1 });
      }

      if (feedbackEl) {
        feedbackEl.textContent = "";
      }

      renderBasket();
    });
  });

  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameInput = document.getElementById("mvc-customer-name");
    const phoneInput = document.getElementById("mvc-customer-phone");
    const locationInput = document.getElementById("mvc-delivery-location");
    const dateInput = document.getElementById("mvc-delivery-date");
    const timeInput = document.getElementById("mvc-delivery-time");
    const notesInput = document.getElementById("mvc-extra-notes");

    const customerName = nameInput ? nameInput.value.trim() : "";
    const customerPhone = phoneInput ? phoneInput.value.trim() : "";
    const deliveryLocation = locationInput ? locationInput.value.trim() : "";
    const deliveryDate = dateInput ? dateInput.value : "";
    const deliveryTime = timeInput ? timeInput.value : "";
    const extraNotes = notesInput ? notesInput.value.trim() : "";

    if (basket.size === 0) {
      if (feedbackEl) feedbackEl.textContent = "Please add at least one meal to your basket first.";
      return;
    }

    if (!customerName || !customerPhone || !deliveryLocation || !deliveryDate || !deliveryTime) {
      if (feedbackEl) feedbackEl.textContent = "Please fill in all required delivery details.";
      return;
    }

    const lines = [
      "Hello Miss Vee's Cuisine, I would like to place an order:",
      ""
    ];

    basket.forEach((item) => {
      lines.push(`• ${item.qty}x ${item.name} (${formatUGX(item.price * item.qty)})`);
    });

    lines.push(
      "",
      `Total: ${formatUGX(calculateTotal())}`,
      `Name: ${customerName}`,
      `Phone: ${customerPhone}`,
      `Location: ${deliveryLocation}`,
      `Delivery Date: ${deliveryDate}`,
      `Delivery Time: ${deliveryTime}`
    );

    if (extraNotes) {
      lines.push(`Extra Instructions: ${extraNotes}`);
    }

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });

  renderBasket();
});