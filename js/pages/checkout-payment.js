// NEXUS TECH — Checkout Step 03: Secure Payment Interactivity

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
      if (parentItem) parentItem.classList.add("active");
    } else {
      if (panelEl) panelEl.classList.add("d-none");
      if (parentItem) parentItem.classList.remove("active");
    }
  });

  if (window.NexusStore) {
    window.NexusStore.setPaymentMethod(methodKey);
  }
}

// Copy to clipboard helper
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

  // Sync Shipping Info & VAT Fee from Step 02
  const state = store.getState();
  const shipping = state.shipping || {};
  const BASE_SUBTOTAL = 107286200;
  const vatEnabled = Boolean(shipping.vatEnabled);
  const vatFee = vatEnabled ? Math.round(BASE_SUBTOTAL * 0.1) : 0;
  let currentTotal = BASE_SUBTOTAL + vatFee;

  if (shipping.fullName) {
    const nameEl = document.getElementById("pay-recipient-name");
    if (nameEl) nameEl.textContent = shipping.fullName;
  }
  if (shipping.phone) {
    const phoneEl = document.getElementById("pay-recipient-phone");
    if (phoneEl) phoneEl.textContent = shipping.phone;
  }
  if (shipping.address) {
    const addrEl = document.getElementById("pay-recipient-address");
    if (addrEl) addrEl.textContent = shipping.address;
  }

  function renderTotals(total) {
    const formatted = store.formatVND(total);
    const totalEl = document.getElementById("checkout-total-price");
    const exactEl = document.getElementById("exact-amount");
    const submitLabel = document.getElementById("submit-payment-label");
    const vatAmountEl = document.getElementById("pay-vat-amount");
    const vatNoteEl = document.getElementById("pay-vat-note");
    const codRemEl = document.getElementById("cod-remaining-amount");
    const badgeMonthly = document.getElementById("installment-badge-monthly");

    if (totalEl) totalEl.textContent = formatted;
    if (exactEl) exactEl.textContent = formatted;
    if (submitLabel) submitLabel.textContent = `XÁC NHẬN THANH TOÁN ${formatted}`;
    if (vatAmountEl) {
      vatAmountEl.textContent = vatEnabled ? `+${store.formatVND(vatFee)}` : "0₫ (Không xuất VAT)";
      vatAmountEl.classList.toggle("text-on-surface", vatEnabled);
      vatAmountEl.classList.toggle("text-outline", !vatEnabled);
    }
    if (vatNoteEl) {
      vatNoteEl.textContent = vatEnabled ? "(Đã bao gồm thuế GTGT VAT 10%)" : "(Chưa bao gồm thuế VAT)";
    }
    if (codRemEl) codRemEl.textContent = store.formatVND(Math.max(0, total - 2000000));
    if (badgeMonthly) badgeMonthly.textContent = `Từ ${store.formatVND(Math.round(total / 12))}/tháng`;

    document.querySelectorAll("#installmentTermsGrid .installment-term-btn").forEach((btn) => {
      const m = parseInt(btn.getAttribute("data-months") || "12", 10);
      const span = btn.querySelector(".term-monthly");
      if (span) span.textContent = `${store.formatVND(Math.round(total / m))}/tháng`;
    });
  }

  renderTotals(currentTotal);

  const copyAmountBtn = document.getElementById("copy-exact-amount-btn");
  if (copyAmountBtn) {
    copyAmountBtn.addEventListener("click", () => {
      copyToClipboard(String(currentTotal), "Số tiền thanh toán");
    });
  }

  // Live Virtual Credit Card Preview
  const cardNumInput = document.getElementById("cardNumberInput");
  const cardHolderInput = document.getElementById("cardHolderInput");
  const cardExpiryInput = document.getElementById("cardExpiryInput");
  const previewNum = document.getElementById("card-preview-number");
  const previewHolder = document.getElementById("card-preview-holder");
  const previewExpiry = document.getElementById("card-preview-expiry");

  if (cardNumInput && previewNum) {
    cardNumInput.addEventListener("input", () => {
      const digits = cardNumInput.value.replace(/\D/g, "").slice(0, 16);
      const formatted = digits.replace(/(.{4})/g, "$1 ").trim();
      cardNumInput.value = formatted;
      const last4 = digits.slice(-4) || "••••";
      const first4 = digits.slice(0, 4) || "••••";
      previewNum.textContent = `${first4} •••• •••• ${last4}`;
    });
  }
  if (cardHolderInput && previewHolder) {
    cardHolderInput.addEventListener("input", () => {
      previewHolder.textContent = (cardHolderInput.value.trim() || "NGUYEN HOANG NAM").toUpperCase();
    });
  }
  if (cardExpiryInput && previewExpiry) {
    cardExpiryInput.addEventListener("input", () => {
      previewExpiry.textContent = cardExpiryInput.value.trim() || "MM/YY";
    });
  }

  // Wallet Option Selection
  const walletBtns = document.querySelectorAll("#walletOptionsGrid .wallet-option-btn");
  walletBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      walletBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const name = btn.getAttribute("data-wallet") || "Ví điện tử";
      app.toast(`Đã chọn thanh toán qua ${name}`, "info");
    });
  });

  // Installment Term Selection
  const termBtns = document.querySelectorAll("#installmentTermsGrid .installment-term-btn");
  termBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      termBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const months = btn.getAttribute("data-months");
      app.toast(`Đã chọn trả góp 0% kỳ hạn ${months} tháng`, "info");
    });
  });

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

  // Wire Submit Payment & Back buttons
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
