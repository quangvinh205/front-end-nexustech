// NEXUS TECH — Checkout Step 03: Secure Payment Interactivity (extracted & enhanced from Stitch)

// Tab Accordion Switching Logic (called by inline onclick in HTML)
function selectPaymentMethod(methodKey) {
  const panels = ["vietqr", "credit-card", "wallets", "installment", "cod"];

  panels.forEach((key) => {
    const panelEl = document.getElementById("panel-" + key);
    const radioEl = document.getElementById("method-" + (key === "credit-card" ? "card" : key));
    const parentItem = panelEl ? panelEl.closest(".payment-method-item") : null;

    if (key === methodKey) {
      if (panelEl) panelEl.classList.remove("d-none");
      if (radioEl) radioEl.checked = true;
      if (parentItem) parentItem.classList.add("nx-ring-primary", "border-primary");
    } else {
      if (panelEl) panelEl.classList.add("d-none");
      if (parentItem) parentItem.classList.remove("nx-ring-primary", "border-primary");
    }
  });

  if (window.NexusStore) {
    window.NexusStore.setPaymentMethod(methodKey);
  }
}

// Copy to clipboard helper (called by inline onclick in HTML)
function copyToClipboard(text, label) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => {});
  } else {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
    } catch (err) {}
    document.body.removeChild(textArea);
  }

  if (window.NexusApp) {
    window.NexusApp.toast("Đã sao chép " + label + ": " + text, "success");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;

  if (!app.requireAuth("thanh-toan-bao-mat")) return;

  // Dynamic Countdown Timer (14:59 down to 00:00)
  (function initTimer() {
    let duration = 14 * 60 + 59;
    const timerDisplay = document.getElementById("countdown-timer");
    if (!timerDisplay) return;

    const interval = setInterval(() => {
      const minutes = Math.floor(duration / 60);
      const seconds = duration % 60;
      timerDisplay.textContent =
        (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;

      if (--duration < 0) {
        clearInterval(interval);
        timerDisplay.textContent = "00:00 (Hết hạn)";
      }
    }, 1000);
  })();

  // Wire "Hoàn tất thanh toán" / "Xác nhận đặt hàng" & back buttons
  document.querySelectorAll("main button, main a").forEach((el) => {
    const lower = (el.textContent || "").trim().toLowerCase();
    if (
      lower.includes("hoàn tất") ||
      lower.includes("xác nhận thanh toán") ||
      lower.includes("xác nhận đặt hàng") ||
      lower.includes("đặt hàng ngay") ||
      lower.includes("thanh toán ngay")
    ) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const order = store.placeOrder();
        app.toast(`Đặt hàng thành công! Mã đơn: #${order.code}`, "success");
        setTimeout(() => app.navigate("xac-nhan-dat-hang"), 650);
      });
    } else if (lower.includes("quay lại") || lower.includes("bước 02") || lower.includes("thay đổi địa chỉ")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("dia-chi-giao-hang"));
      else el.addEventListener("click", () => app.navigate("dia-chi-giao-hang"));
    }
  });
});
