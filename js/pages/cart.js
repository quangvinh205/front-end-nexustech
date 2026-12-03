// NEXUS TECH — Cart Page Interactivity
document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;

  // 1. VAT Collapsible form
  const vatToggle = document.getElementById("vat-toggle");
  const vatForm = document.getElementById("vat-form");
  if (vatToggle && vatForm) {
    vatForm.style.display = vatToggle.checked ? "grid" : "none";
    vatToggle.addEventListener("change", function () {
      vatForm.style.display = this.checked ? "grid" : "none";
    });
  }

  // 2. Select all items checkbox behavior
  const selectAll = document.getElementById("select-all-checkbox");
  if (selectAll) {
    selectAll.addEventListener("change", function () {
      const itemCheckboxes = document.querySelectorAll(
        'input[type="checkbox"]:not(#vat-toggle):not(#select-all-checkbox)'
      );
      itemCheckboxes.forEach((cb) => (cb.checked = selectAll.checked));
    });
  }

  // Identify main cart item rows (those containing an item checkbox and a product heading)
  function getCartRows() {
    return Array.from(document.querySelectorAll("main .group")).filter(
      (el) => el.querySelector('input[type="checkbox"]') && el.querySelector("h3")
    );
  }

  // 3. Interactive Quantity +/-, Upsell +, Remove, Voucher, and Checkout buttons
  document.querySelectorAll("main button").forEach((btn) => {
    const txt = btn.textContent.replace(/\s+/g, " ").trim();
    const lower = txt.toLowerCase();
    const icon = btn.querySelector(".material-symbols-outlined")?.textContent.trim();

    if (txt === "+" || txt === "−" || txt === "-" || icon === "add" || icon === "remove") {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const cartRow = btn.closest(".group");

        // Upsell "+ Add" button (not inside a main cart product row)
        if (!cartRow || !cartRow.querySelector('input[type="checkbox"]')) {
          const upsellCard = btn.parentElement;
          const name = upsellCard?.querySelector(".text-truncate")?.textContent.trim() || "Phụ kiện công nghệ";
          const priceNode = upsellCard?.querySelector(".text-primary");
          const priceText = priceNode ? priceNode.childNodes[0]?.textContent || priceNode.textContent : "";
          const price = store.parseVND(priceText) || 690000;
          store.addToCart({ name, price, qty: 1 });
          app.toast(`Đã thêm "${name}" vào giỏ hàng`, "success");
          return;
        }

        // Quantity stepper button inside a main cart row
        const wrap = btn.parentElement;
        const qtyEl = wrap?.querySelector("input, span:not(.material-symbols-outlined)");
        if (!qtyEl) return;
        const current = parseInt(qtyEl.value ?? qtyEl.textContent, 10) || 1;
        const delta = txt === "+" || icon === "add" ? 1 : -1;
        const next = Math.max(1, current + delta);
        if (qtyEl.tagName === "INPUT") qtyEl.value = next;
        else qtyEl.textContent = next;

        const rowIndex = Math.max(0, getCartRows().indexOf(cartRow));
        store.updateCartQty(rowIndex, delta);
        app.toast(`Đã cập nhật số lượng: ${next}`, "info");
      });
    } else if (icon === "delete" || icon === "delete_outline" || lower === "xóa") {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const cartRow = btn.closest(".group");
        if (cartRow && !cartRow.querySelector("#select-all-checkbox")) {
          const rowIndex = Math.max(0, getCartRows().indexOf(cartRow));
          cartRow.style.transition = "opacity 0.25s ease";
          cartRow.style.opacity = "0";
          setTimeout(() => cartRow.remove(), 250);
          store.removeCartItem(rowIndex);
          app.toast("Đã xóa sản phẩm khỏi giỏ hàng", "info");
        }
      });
    } else if (lower.includes("áp dụng")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const input = btn.parentElement?.querySelector("input");
        const code = input?.value.trim() || "NEXUS500";
        const res = store.applyVoucher(code);
        if (res.ok) {
          app.toast(`Áp dụng mã ${res.code} thành công (-${store.formatVND(res.discount)})`, "success");
        } else {
          app.toast(res.message, "warning");
        }
      });
    } else if (lower.includes("tiến hành đặt hàng") || lower.includes("tiếp tục") || lower.includes("thanh toán ngay")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        if (!app.requireAuth("dia-chi-giao-hang")) return;
        app.navigate("dia-chi-giao-hang");
      });
    } else if (lower.includes("tiếp tục mua sắm")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        app.navigate("danh-muc-san-pham");
      });
    }
  });
});
