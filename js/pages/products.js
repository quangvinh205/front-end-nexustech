// NEXUS TECH — Product Catalog & Filter Interactivity
document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;
  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim();
  const cat = (params.get("cat") || "").trim();

  // Find product cards in main grid
  const productCards = Array.from(document.querySelectorAll("main article, main .group")).filter(
    (card) => card.querySelector("img") && card.querySelector("h3, h4")
  );

  function applyFilters() {
    const checkedLabels = Array.from(document.querySelectorAll('aside input[type="checkbox"]:checked')).map((cb) =>
      (cb.closest("label")?.textContent || cb.parentElement?.textContent || "").trim().toLowerCase()
    );

    let visibleCount = 0;
    productCards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      let matchesQuery = !query || text.includes(query.toLowerCase());
      let matchesCheck =
        checkedLabels.length === 0 ||
        checkedLabels.some((lbl) => {
          const keywords = lbl.split(/[\s,/()-]+/).filter((w) => w.length >= 2);
          return keywords.some((kw) => text.includes(kw));
        });

      const show = matchesQuery && matchesCheck;
      card.style.display = show ? "" : "none";
      if (show) visibleCount++;
    });

    // If strict filter hid everything when coming from a broad category, keep all visible & show notice
    if (visibleCount === 0 && (query || checkedLabels.length > 0)) {
      app.toast(`Không tìm thấy sản phẩm khớp "${query || checkedLabels.join(", ")}". Hiển thị tất cả sản phẩm.`, "info");
      productCards.forEach((card) => (card.style.display = ""));
    }
  }

  // Listen to sidebar checkboxes
  document.querySelectorAll('aside input[type="checkbox"], aside input[type="radio"]').forEach((input) => {
    input.addEventListener("change", applyFilters);
  });

  // Reset filter buttons
  document.querySelectorAll("aside button, main button").forEach((btn) => {
    const txt = btn.textContent.trim().toLowerCase();
    if (txt.includes("xóa bộ lọc") || txt.includes("đặt lại") || txt.includes("làm mới")) {
      btn.addEventListener("click", () => {
        document.querySelectorAll('aside input[type="checkbox"]').forEach((cb) => (cb.checked = false));
        productCards.forEach((card) => (card.style.display = ""));
        app.toast("Đã đặt lại bộ lọc sản phẩm", "info");
      });
    } else if (txt.includes("thêm vào giỏ") || txt.includes("mua ngay")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = btn.closest("article, .group");
        const name = card?.querySelector("h3, h4")?.textContent.trim() || "Laptop Gaming NEXUS";
        const priceEl = card?.querySelector(".nx-price-card, .nx-price-hero, .nx-title-lg.text-secondary, .nx-title-lg.text-primary");
        const priceText =
          priceEl?.textContent.match(/\d{1,3}(?:\.\d{3})+\s*₫/)?.[0] ||
          card?.textContent.match(/\d{1,3}(?:\.\d{3})+\s*₫/)?.[0] ||
          "34.990.000₫";
        store.addToCart({ name, price: store.parseVND(priceText) });
        if (txt.includes("mua ngay")) {
          app.navigate("gio-hang");
        } else {
          app.toast(`Đã thêm "${name}" vào giỏ hàng`, "success");
        }
      });
    }
  });

  // Click card to open detail page
  productCards.forEach((card) => {
    card.style.cursor = "pointer";
    card.addEventListener("click", (e) => {
      if (e.target.closest("button, a, input")) return;
      app.navigate("chi-tiet-san-pham");
    });
  });

  if (query) {
    applyFilters();
  } else if (cat) {
    const catNames = {
      "dien-thoai": "Điện thoại",
      laptop: "Laptop Gaming & AI",
      "phu-kien": "Phụ kiện công nghệ",
      smartwatch: "Smartwatch",
      tablet: "Tablet",
      "man-hinh": "Màn hình & Máy in",
      "thu-cu": "Thu cũ đổi mới",
      "khuyen-mai": "Khuyến mãi hot"
    };
    if (catNames[cat]) {
      app.toast(`Đang xem danh mục: ${catNames[cat]}`, "info");
    }
  }
});
