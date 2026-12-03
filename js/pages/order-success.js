// NEXUS TECH — Order Success Page Interactivity

function copyOrderCode() {
  const codeEl = document.getElementById("order-code-text");
  const code = codeEl ? codeEl.innerText.trim() : "#NX-20250418-8892";
  const label = document.getElementById("copy-btn-label");
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code).catch(() => {});
  }
  if (label) {
    label.innerText = "Đã sao chép!";
    setTimeout(() => {
      label.innerText = "Sao chép";
    }, 2000);
  }
  window.NexusApp?.toast(`Đã sao chép mã đơn hàng ${code}`, "success");
}

function downloadInvoice() {
  const btnText = document.getElementById("pdf-btn-text");
  const codeEl = document.getElementById("order-code-text");
  const orderCode = (codeEl ? codeEl.innerText.trim() : "#NX-20250418-8892").replace(/^#/, "");
  if (!btnText) return;

  btnText.innerText = "Đang tải xuống hóa đơn...";
  setTimeout(() => {
    btnText.innerText = `Đã tải hóa đơn #${orderCode}.pdf`;
    window.NexusApp?.toast(`Đã xuất hóa đơn VAT điện tử #${orderCode}.pdf`, "success");
    setTimeout(() => {
      btnText.innerText = "Tải hóa đơn VAT điện tử (PDF)";
    }, 2500);
  }, 800);
}

document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;
  const state = store?.getState();

  if (state) {
    // Sync latest order code
    if (state.lastOrder && state.lastOrder.code) {
      const code = "#" + state.lastOrder.code;
      const codeEl = document.getElementById("order-code-text");
      const milestoneEl = document.getElementById("milestone-order-code");
      if (codeEl) codeEl.textContent = code;
      if (milestoneEl) milestoneEl.textContent = code;
    }

    // Sync recipient & VAT pricing from Step 02
    const shipping = state.shipping || {};
    if (shipping.fullName) {
      const el = document.getElementById("success-recipient-name");
      if (el) el.textContent = shipping.fullName;
    }
    if (shipping.phone) {
      const el = document.getElementById("success-recipient-phone");
      if (el) el.textContent = shipping.phone;
    }
    if (shipping.address) {
      const el = document.getElementById("success-recipient-address");
      if (el) el.textContent = shipping.address;
    }

    const BASE_SUBTOTAL = 107286200;
    const vatEnabled = Boolean(shipping.vatEnabled);
    const vatFee = vatEnabled ? Math.round(BASE_SUBTOTAL * 0.1) : 0;
    const grandTotal = BASE_SUBTOTAL + vatFee;

    const vatEl = document.getElementById("success-vat-amount");
    const vatNoteEl = document.getElementById("success-vat-note");
    const totalEl = document.getElementById("success-total-amount");
    if (vatEl) {
      vatEl.textContent = vatEnabled ? `+${store.formatVND(vatFee)}` : "0₫ (Không xuất VAT)";
      vatEl.classList.toggle("text-on-surface", vatEnabled);
      vatEl.classList.toggle("text-outline", !vatEnabled);
    }
    if (vatNoteEl) {
      vatNoteEl.textContent = vatEnabled ? "(Đã bao gồm thuế GTGT VAT 10%)" : "(Chưa bao gồm thuế VAT)";
    }
    if (totalEl) {
      totalEl.textContent = store.formatVND(grandTotal);
    }

    // Sync selected payment method label
    const methodLabels = {
      vietqr: { badge: "Đã thanh toán qua VietQR Pro", short: "VietQR Pro (Đã thanh toán)" },
      "credit-card": { badge: "Đã thanh toán qua Thẻ Quốc Tế", short: "Thẻ Quốc Tế (Đã thanh toán)" },
      wallets: { badge: "Đã thanh toán qua Ví Điện Tử", short: "Ví Điện Tử (Đã thanh toán)" },
      installment: { badge: "Đã duyệt Trả Góp 0%", short: "Trả Góp 0% (Đã duyệt)" },
      cod: { badge: "COD Kèm Đặt Cọc 2.000.000₫", short: "COD (Đã cọc 2.000.000₫)" }
    };
    const m = methodLabels[state.paymentMethod] || methodLabels.vietqr;
    const badgeEl = document.getElementById("success-payment-badge");
    const methodEl = document.getElementById("success-payment-method");
    if (badgeEl) badgeEl.textContent = m.badge;
    if (methodEl) methodEl.textContent = m.short;
  }

  // Wire CTA buttons on confirmation page
  document.querySelectorAll("main button, main a").forEach((el) => {
    const lower = (el.textContent || "").trim().toLowerCase();
    if (lower.includes("theo dõi đơn hàng") || lower.includes("tra cứu đơn hàng") || lower.includes("chi tiết đơn hàng")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("tra-cuu-don-hang"));
      else el.addEventListener("click", () => app.navigate("tra-cuu-don-hang"));
    } else if (lower.includes("tiếp tục mua sắm") || lower.includes("về trang chủ")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("trang-chu"));
      else el.addEventListener("click", () => app.navigate("trang-chu"));
    }
  });
});
