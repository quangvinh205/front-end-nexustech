// NEXUS TECH — Checkout Step 02: Shipping Address Interactivity
document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;

  if (!app.requireAuth("dia-chi-giao-hang")) return;

  // Fulfillment Mode Tabs (Home Delivery vs Showroom Pickup)
  const fulfillmentBtns = document.querySelectorAll("#fulfillmentTabs [data-fulfillment]");
  fulfillmentBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      fulfillmentBtns.forEach((b) => {
        b.classList.remove("active");
        const icon = b.querySelector(".fulfillment-radio");
        if (icon) {
          icon.textContent = "radio_button_unchecked";
          icon.classList.remove("text-primary");
          icon.classList.add("text-outline");
        }
      });
      btn.classList.add("active");
      const activeIcon = btn.querySelector(".fulfillment-radio");
      if (activeIcon) {
        activeIcon.textContent = "radio_button_checked";
        activeIcon.classList.remove("text-outline");
        activeIcon.classList.add("text-primary");
      }
      const mode = btn.getAttribute("data-fulfillment");
      app.toast(
        mode === "showroom"
          ? "Đã chọn Nhận tại Showroom NEXUS — Giữ máy miễn phí 48 giờ"
          : "Đã chọn Giao hàng tận nơi — Miễn phí giao hỏa tốc 2H",
        "info"
      );
    });
  });

  // Saved Address Cards Selection (updates active state + auto-fills form)
  const addrCards = document.querySelectorAll("#savedAddressesGrid .saved-addr-card");
  addrCards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("button") && !e.target.closest(".select-addr-btn")) return;
      addrCards.forEach((c) => {
        c.classList.remove("active");
        const icon = c.querySelector(".addr-check");
        if (icon) {
          icon.textContent = "radio_button_unchecked";
          icon.classList.remove("text-primary");
          icon.classList.add("text-outline");
        }
      });
      card.classList.add("active");
      const activeIcon = card.querySelector(".addr-check");
      if (activeIcon) {
        activeIcon.textContent = "check_circle";
        activeIcon.classList.remove("text-outline");
        activeIcon.classList.add("text-primary");
      }

      const nameEl = document.getElementById("shipFullName");
      const phoneEl = document.getElementById("shipPhone");
      const streetEl = document.getElementById("shipStreet");
      if (nameEl && card.dataset.name) nameEl.value = card.dataset.name;
      if (phoneEl && card.dataset.phone) phoneEl.value = card.dataset.phone;
      if (streetEl && card.dataset.street) streetEl.value = card.dataset.street;
      app.toast("Đã chọn địa chỉ giao hàng từ sổ địa chỉ", "success");
    });
  });

  // Radio Option Cards (Address Type & Delivery Time)
  document.querySelectorAll('main input[type="radio"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const name = radio.name;
      if (name) {
        document.querySelectorAll(`input[name="${name}"]`).forEach((r) => {
          const card = r.closest(".nx-option-card, label");
          if (card) card.classList.remove("active");
        });
      }
      const selectedCard = radio.closest(".nx-option-card, label");
      if (selectedCard) selectedCard.classList.add("active");
    });
  });

  // VAT 10% Toggle — dynamically recalculate order total
  const BASE_SUBTOTAL = 107286200;
  const vatToggle = document.getElementById("vatToggle");
  const vatFields = document.getElementById("vatFields");
  const vatAmountEl = document.getElementById("shipVatAmount");
  const vatNoteEl = document.getElementById("shipVatNote");
  const totalAmountEl = document.getElementById("shipTotalAmount");

  function syncVatPricing() {
    const enabled = Boolean(vatToggle?.checked);
    const vatFee = enabled ? Math.round(BASE_SUBTOTAL * 0.1) : 0;
    const grandTotal = BASE_SUBTOTAL + vatFee;
    if (vatFields) vatFields.classList.toggle("d-none", !enabled);
    if (vatAmountEl) {
      vatAmountEl.textContent = enabled ? `+${store.formatVND(vatFee)}` : "0₫ (Không xuất VAT)";
      vatAmountEl.classList.toggle("text-on-surface", enabled);
      vatAmountEl.classList.toggle("text-outline", !enabled);
    }
    if (vatNoteEl) {
      vatNoteEl.textContent = enabled ? "(Đã bao gồm thuế VAT 10%)" : "(Chưa bao gồm thuế VAT)";
    }
    if (totalAmountEl) {
      totalAmountEl.textContent = store.formatVND(grandTotal);
    }
  }

  if (vatToggle) {
    vatToggle.addEventListener("change", () => {
      syncVatPricing();
      app.toast(
        vatToggle.checked
          ? "Đã bật xuất hóa đơn VAT (+10% thuế GTGT)"
          : "Đã tắt xuất hóa đơn VAT — đã cập nhật tổng thanh toán",
        "info"
      );
    });
    syncVatPricing();
  }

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
        const fullName = document.getElementById("shipFullName")?.value.trim() || "";
        const phone = document.getElementById("shipPhone")?.value.trim() || "";
        const street = document.getElementById("shipStreet")?.value.trim() || "";
        const city = document.getElementById("shipCity")?.value || "";
        const district = document.getElementById("shipDistrict")?.value || "";
        const ward = document.getElementById("shipWard")?.value || "";

        if (!fullName || !phone || !street) {
          app.toast("Vui lòng nhập đầy đủ Họ tên, Số điện thoại và Địa chỉ cụ thể.", "warning");
          document.getElementById("newAddressForm")?.scrollIntoView({ behavior: "smooth" });
          return;
        }

        store.saveShipping({
          fullName,
          phone,
          address: `${street}, ${ward}, ${district}, ${city}`,
          vatEnabled: Boolean(vatToggle?.checked),
          vatFee: vatToggle?.checked ? Math.round(BASE_SUBTOTAL * 0.1) : 0
        });
        app.navigate("thanh-toan-bao-mat");
      });
    } else if (lower.includes("quay lại") || lower.includes("bước 01")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("gio-hang"));
      else el.addEventListener("click", () => app.navigate("gio-hang"));
    }
  });
});
