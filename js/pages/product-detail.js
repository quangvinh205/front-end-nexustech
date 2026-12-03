// NEXUS TECH — Product Detail Page Interactivity (extracted & enhanced from Stitch)

// Tab switching interactivity (called by inline onclick in HTML)
function switchTab(tabId, el) {
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.add("d-none");
  });
  const target = document.getElementById("tab-" + tabId);
  if (target) target.classList.remove("d-none");

  document.querySelectorAll(".pdp-tab").forEach((tab) => {
    tab.classList.remove("active", "bg-primary", "text-on-primary", "fw-bold");
    tab.classList.add("bg-surface-low", "text-on-surface-variant", "fw-medium");
  });

  if (el) {
    el.classList.add("active", "bg-primary", "text-on-primary", "fw-bold");
    el.classList.remove("bg-surface-low", "text-on-surface-variant", "fw-medium");
  }
}

// Thumbnail strip interactivity (called by inline onclick in HTML)
function selectThumb(btn) {
  document.querySelectorAll(".thumb-btn").forEach((b) => {
    b.classList.remove("active", "bg-primary-soft", "nx-ring-primary");
  });
  if (btn) {
    btn.classList.add("active", "bg-primary-soft", "nx-ring-primary");
    const thumbImg = btn.querySelector("img");
    const mainImg = document.getElementById("mainProductImage");
    if (thumbImg && mainImg && thumbImg.src) {
      mainImg.src = thumbImg.src;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;

  // 360 degree view visual toggle
  const btn360 = document.getElementById("view360Btn");
  if (btn360) {
    btn360.addEventListener("click", function () {
      const img = document.getElementById("mainProductImage");
      if (!img) return;
      img.classList.add("nx-view-360");
      setTimeout(() => {
        img.classList.remove("nx-view-360");
      }, 600);
    });
  }

  // Variant / option button selection feedback
  const productTitle = document.querySelector("main h1")?.textContent.trim() || "ASUS ROG Zephyrus G16 (2025)";
  let selectedVariant = "32GB RAM • 1TB SSD • Eclipse Gray";

  document.querySelectorAll("main button").forEach((btn) => {
    const txt = btn.textContent.trim();
    const lower = txt.toLowerCase();

    if (lower.includes("mua ngay")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        store.addToCart({
          id: "asus-rog-zephyrus-g16",
          name: productTitle,
          variant: selectedVariant,
          price: 68990000,
          originalPrice: 74990000,
          qty: 1
        });
        app.navigate("gio-hang");
      });
    } else if (lower.includes("thêm vào giỏ")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        store.addToCart({
          id: "asus-rog-zephyrus-g16",
          name: productTitle,
          variant: selectedVariant,
          price: 68990000,
          originalPrice: 74990000,
          qty: 1
        });
        app.toast(`Đã thêm "${productTitle}" vào giỏ hàng`, "success");
      });
    } else if (lower.includes("trả góp")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        store.addToCart({
          id: "asus-rog-zephyrus-g16",
          name: productTitle,
          variant: selectedVariant + " (Trả góp 0%)",
          price: 68990000,
          qty: 1
        });
        app.toast("Đã chọn gói Trả góp 0% — chuyển tới giỏ hàng", "info");
        setTimeout(() => app.navigate("gio-hang"), 600);
      });
    } else if (/\b(16gb|32gb|64gb|512gb|1tb|2tb|rtx|xám|bạc|trắng|đen|eclipse|platinum)\b/i.test(txt) && txt.length < 48) {
      btn.addEventListener("click", () => {
        const siblings = btn.parentElement?.querySelectorAll("button") || [];
        siblings.forEach((s) => s.classList.remove("nx-ring-primary", "border-primary", "bg-primary-soft"));
        btn.classList.add("nx-ring-primary", "border-primary", "bg-primary-soft");
        selectedVariant = txt.replace(/\s+/g, " ");
        app.toast(`Đã chọn phiên bản: ${selectedVariant}`, "info");
      });
    }
  });
});
