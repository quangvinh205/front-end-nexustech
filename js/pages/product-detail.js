// NEXUS TECH — Product Detail Page Interactivity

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
    b.classList.remove("active", "bg-primary-soft");
  });
  if (btn) {
    btn.classList.add("active", "bg-primary-soft");
    const thumbImg = btn.querySelector("img");
    const mainImg = document.getElementById("mainProductImage");
    if (thumbImg && mainImg && thumbImg.src) {
      mainImg.src = thumbImg.src;
    } else if (!thumbImg && window.NexusApp) {
      window.NexusApp.toast("Video Review 4K ASUS ROG Zephyrus G16 đang mở...", "info");
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;

  // 360 degree view visual toggle
  const btn360 = document.getElementById("view360Btn");
  if (btn360) {
    btn360.addEventListener("click", () => {
      const img = document.getElementById("mainProductImage");
      if (!img) return;
      img.classList.add("nx-view-360");
      setTimeout(() => img.classList.remove("nx-view-360"), 600);
    });
  }

  // Live Configurator State (CPU / GPU / RAM-SSD / Color)
  const productTitle = document.querySelector("main h1")?.textContent.trim() || "ASUS ROG Zephyrus G16 OLED (2025)";
  const BASE_PRICE = 74990000;
  const BASE_ORIGINAL = 84990000;
  const configState = {
    cpu: { label: "Intel Core Ultra 9 185H", delta: 0 },
    gpu: { label: "RTX 4080 12GB", delta: 0 },
    ram: { label: "32GB RAM + 1TB SSD", delta: 0 },
    color: { label: "Eclipse Gray", delta: 0 }
  };

  const priceEl = document.getElementById("pdp-main-price");
  const origEl = document.getElementById("pdp-original-price");
  const cpuLabelEl = document.getElementById("pdp-cpu-label");
  const gpuLabelEl = document.getElementById("pdp-gpu-label");

  function getCurrentPrice() {
    return BASE_PRICE + configState.cpu.delta + configState.gpu.delta + configState.ram.delta;
  }

  function getCurrentOriginalPrice() {
    return BASE_ORIGINAL + configState.cpu.delta + configState.gpu.delta + configState.ram.delta;
  }

  function getVariantSummary() {
    return `${configState.cpu.label} • ${configState.gpu.label} • ${configState.ram.label} • ${configState.color.label}`;
  }

  function updateDisplayedPrice() {
    const price = getCurrentPrice();
    const orig = getCurrentOriginalPrice();
    if (priceEl) priceEl.textContent = store.formatVND(price);
    if (origEl) origEl.textContent = store.formatVND(orig);
    if (cpuLabelEl) cpuLabelEl.textContent = configState.cpu.label;
    if (gpuLabelEl) gpuLabelEl.textContent = configState.gpu.label;
  }

  // Bind configurator groups
  document.querySelectorAll("[data-config-group]").forEach((group) => {
    const groupKey = group.getAttribute("data-config-group");
    const buttons = group.querySelectorAll("button");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        configState[groupKey] = {
          label: btn.getAttribute("data-label") || btn.textContent.trim(),
          delta: parseInt(btn.getAttribute("data-delta") || "0", 10)
        };
        updateDisplayedPrice();
        app.toast(`Đã chọn: ${configState[groupKey].label} — ${store.formatVND(getCurrentPrice())}`, "info");
      });
    });
  });

  // Cross-sell accessory quick-add buttons
  document.querySelectorAll(".pdp-addon-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const card = btn.closest(".group");
      const name = card?.querySelector("h4")?.textContent.trim() || "Phụ kiện NEXUS TECH";
      const price = store.parseVND(card?.querySelector(".nx-price-card")?.textContent) || 1990000;
      store.addToCart({
        id: "addon-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24),
        name,
        variant: "Ưu đãi mua kèm (-20%)",
        price,
        qty: 1
      });
      app.toast(`Đã thêm phụ kiện "${name}" vào giỏ hàng`, "success");
    });
  });

  // Primary Buy / Cart / Installment / Store / Review / Q&A buttons
  document.querySelectorAll("main button").forEach((btn) => {
    const lower = (btn.textContent || "").trim().toLowerCase();

    if (lower.includes("mua ngay")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        store.addToCart({
          id: "asus-rog-zephyrus-g16",
          name: productTitle,
          variant: getVariantSummary(),
          price: getCurrentPrice(),
          originalPrice: getCurrentOriginalPrice(),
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
          variant: getVariantSummary(),
          price: getCurrentPrice(),
          originalPrice: getCurrentOriginalPrice(),
          qty: 1
        });
        app.toast(`Đã thêm "${productTitle}" (${store.formatVND(getCurrentPrice())}) vào giỏ hàng`, "success");
      });
    } else if (lower.includes("trả góp")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        store.addToCart({
          id: "asus-rog-zephyrus-g16",
          name: productTitle,
          variant: getVariantSummary() + " (Trả góp 0%)",
          price: getCurrentPrice(),
          qty: 1
        });
        app.toast("Đã chọn gói Trả góp 0% — chuyển tới giỏ hàng", "info");
        setTimeout(() => app.navigate("gio-hang"), 600);
      });
    } else if (lower.includes("kiểm tra cửa hàng")) {
      btn.addEventListener("click", () => {
        app.openModal(
          "Hệ thống showroom còn hàng",
          `<ul class="list-unstyled d-flex flex-column gap-2 mb-0 small">
            <li class="p-3 rounded-3 bg-surface-low d-flex justify-content-between"><span><strong>NEXUS Q.1</strong> — 128 Nguyễn Thị Minh Khai, TP.HCM</span><span class="text-success fw-bold">Còn 5 máy</span></li>
            <li class="p-3 rounded-3 bg-surface-low d-flex justify-content-between"><span><strong>NEXUS Q.10</strong> — 312 Lý Thường Kiệt, TP.HCM</span><span class="text-success fw-bold">Còn 3 máy</span></li>
            <li class="p-3 rounded-3 bg-surface-low d-flex justify-content-between"><span><strong>NEXUS Cầu Giấy</strong> — 88 Xuân Thủy, Hà Nội</span><span class="text-success fw-bold">Còn 4 máy</span></li>
          </ul>`
        );
      });
    } else if (lower.includes("viết đánh giá")) {
      btn.addEventListener("click", () => {
        app.openModal(
          "Viết đánh giá sản phẩm",
          `<form id="pdp-review-form" class="d-flex flex-column gap-3">
            <div>
              <label class="form-label small fw-bold">Cảm nhận của bạn về ASUS ROG Zephyrus G16</label>
              <textarea class="form-control rounded-3" rows="3" placeholder="Chia sẻ trải nghiệm màn hình, hiệu năng, pin..." required></textarea>
            </div>
            <button type="submit" class="btn btn-primary rounded-3 fw-bold">Gửi đánh giá</button>
          </form>`
        );
        document.getElementById("pdp-review-form")?.addEventListener("submit", (ev) => {
          ev.preventDefault();
          app.closeModal();
          app.toast("Cảm ơn bạn đã gửi đánh giá! Đánh giá đang chờ duyệt.", "success");
        });
      });
    } else if (lower.includes("đặt câu hỏi")) {
      btn.addEventListener("click", () => {
        app.openModal(
          "Đặt câu hỏi cho Chuyên gia NEXUS",
          `<form id="pdp-qa-form" class="d-flex flex-column gap-3">
            <div>
              <label class="form-label small fw-bold">Câu hỏi kỹ thuật của bạn</label>
              <textarea class="form-control rounded-3" rows="3" placeholder="VD: Máy có hỗ trợ sạc Type-C 100W khi chơi game không?" required></textarea>
            </div>
            <button type="submit" class="btn btn-primary rounded-3 fw-bold">Gửi câu hỏi</button>
          </form>`
        );
        document.getElementById("pdp-qa-form")?.addEventListener("submit", (ev) => {
          ev.preventDefault();
          app.closeModal();
          app.toast("Đã gửi câu hỏi tới kỹ sư NEXUS TECH! Phản hồi trong 15 phút.", "success");
        });
      });
    } else if (lower === "so sánh") {
      btn.addEventListener("click", () => {
        const card = btn.closest(".group");
        const other = card?.querySelector("h3")?.textContent.trim() || "Sản phẩm tương đương";
        app.toast(`Đã thêm "${other}" vào danh sách so sánh với Zephyrus G16`, "info");
      });
    } else if (lower.startsWith("hữu ích")) {
      btn.addEventListener("click", () => {
        const span = btn.querySelector("span:last-child");
        if (!span || btn.dataset.liked) return;
        const m = span.textContent.match(/\d+/);
        if (m) {
          span.textContent = `Hữu ích (${parseInt(m[0], 10) + 1})`;
          btn.dataset.liked = "1";
          btn.classList.add("text-primary", "fw-bold");
        }
      });
    }
  });
});
