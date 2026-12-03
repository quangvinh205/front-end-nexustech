// NEXUS TECH — Checkout Step 02: Shipping Address Interactivity
document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;

  if (!app.requireAuth("dia-chi-giao-hang")) return;

  // Highlight selected address / delivery cards
  document.querySelectorAll('main input[type="radio"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const name = radio.name;
      if (name) {
        document.querySelectorAll(`input[name="${name}"]`).forEach((r) => {
          const card = r.closest("label, [class*='rounded-4']");
          if (card) card.classList.remove("nx-ring-primary", "border-primary");
        });
      }
      const selectedCard = radio.closest("label, [class*='rounded-4']");
      if (selectedCard) selectedCard.classList.add("nx-ring-primary", "border-primary");
    });
  });

  // Wire checkout step navigation & CTA buttons
  document.querySelectorAll("main button, main a").forEach((el) => {
    const lower = (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();

    if (
      lower.includes("tiếp tục đến bước thanh toán") ||
      lower.includes("tiếp tục thanh toán") ||
      lower.includes("tiếp tục đến thanh toán") ||
      lower.includes("chọn phương thức thanh toán") ||
      lower.includes("bước 03") ||
      lower.includes("xác nhận & tiếp tục")
    ) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        // Save form values if user typed into inputs
        const inputs = Array.from(document.querySelectorAll("main input[type='text'], main input[type='tel'], main input[type='email']"));
        const shippingData = {};
        inputs.forEach((inp) => {
          const ph = (inp.placeholder || "").toLowerCase();
          if (inp.value.trim()) {
            if (ph.includes("họ") || ph.includes("tên")) shippingData.fullName = inp.value.trim();
            else if (ph.includes("điện thoại") || inp.type === "tel") shippingData.phone = inp.value.trim();
            else if (ph.includes("email") || inp.type === "email") shippingData.email = inp.value.trim();
            else if (ph.includes("địa chỉ") || ph.includes("số nhà")) shippingData.address = inp.value.trim();
          }
        });
        store.saveShipping(shippingData);
        app.navigate("thanh-toan-bao-mat");
      });
    } else if (lower.includes("quay lại giỏ hàng") || lower.includes("bước 01")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("gio-hang"));
      else el.addEventListener("click", () => app.navigate("gio-hang"));
    } else if (lower.includes("lưu địa chỉ")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        app.toast("Đã lưu địa chỉ giao hàng vào sổ địa chỉ!", "success");
      });
    }
  });
});
