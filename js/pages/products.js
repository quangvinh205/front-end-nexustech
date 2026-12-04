// NEXUS TECH — Product Catalog, Live Filter & Sort Interactivity
document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;
  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim();
  const cat = (params.get("cat") || "").trim();

  const grid = document.getElementById("productsCatalogGrid");
  const productCards = Array.from(document.querySelectorAll("#productsCatalogGrid > .group, main article")).filter(
    (card) => card.querySelector("img") && card.querySelector("h3, h4")
  );
  const originalOrder = [...productCards];
  let activeBrand = "all";

  function extractCardPrice(card) {
    const priceEl = card.querySelector(".nx-price-card, .nx-price-hero, .nx-title-lg.text-secondary, .nx-title-lg.text-primary");
    const match = (priceEl?.textContent || card.textContent).match(/\d{1,3}(?:\.\d{3})+\s*₫/);
    return match ? store.parseVND(match[0]) : 34990000;
  }

  function applyFilters() {
    const checkedLabels = Array.from(document.querySelectorAll('aside input[type="checkbox"]:checked')).map((cb) =>
      (cb.closest("label")?.textContent || cb.parentElement?.textContent || "").trim().toLowerCase()
    );

    let visibleCount = 0;
    productCards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const matchesQuery = !query || text.includes(query.toLowerCase());
      const matchesBrand = activeBrand === "all" || text.includes(activeBrand);
      const matchesCheck =
        checkedLabels.length === 0 ||
        checkedLabels.some((lbl) => {
          const keywords = lbl.split(/[\s,/()-]+/).filter((w) => w.length >= 2);
          return keywords.some((kw) => text.includes(kw));
        });

      const show = matchesQuery && matchesBrand && matchesCheck;
      card.style.display = show ? "" : "none";
      if (show) visibleCount++;
    });

    if (visibleCount === 0 && (query || activeBrand !== "all" || checkedLabels.length > 0)) {
      app.toast("Không tìm thấy sản phẩm khớp bộ lọc — hiển thị toàn bộ sản phẩm.", "info");
      productCards.forEach((card) => (card.style.display = ""));
    }
  }

  // Brand Filter Bar
  const brandBtns = document.querySelectorAll("#brandFilterBar .brand-filter-btn");
  brandBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      brandBtns.forEach((b) => {
        b.classList.remove("active", "bg-primary", "text-on-primary", "fw-bold", "shadow-sm");
        b.classList.add("bg-surface-container", "text-on-surface", "fw-semibold");
      });
      btn.classList.add("active", "bg-primary", "text-on-primary", "fw-bold", "shadow-sm");
      btn.classList.remove("bg-surface-container", "text-on-surface", "fw-semibold");
      activeBrand = btn.getAttribute("data-brand") || "all";
      applyFilters();
    });
  });

  // Sort Pills (Real live price sorting)
  const sortBtns = document.querySelectorAll("#sortPillsBar .sort-pill-btn");
  sortBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      sortBtns.forEach((b) => {
        b.classList.remove("active", "bg-primary", "text-on-primary", "fw-bold", "shadow-sm");
        b.classList.add("bg-surface-container", "text-on-surface");
      });
      btn.classList.add("active", "bg-primary", "text-on-primary", "fw-bold", "shadow-sm");
      btn.classList.remove("bg-surface-container", "text-on-surface");

      const sortMode = btn.getAttribute("data-sort");
      if (!grid) return;
      let sorted = [...originalOrder];
      if (sortMode === "price-asc") {
        sorted.sort((a, b) => extractCardPrice(a) - extractCardPrice(b));
      } else if (sortMode === "price-desc") {
        sorted.sort((a, b) => extractCardPrice(b) - extractCardPrice(a));
      } else if (sortMode === "newest") {
        sorted.reverse();
      }
      sorted.forEach((card) => grid.appendChild(card));
      app.toast(`Đã sắp xếp: ${btn.textContent.trim()}`, "info");
    });
  });

  // Grid / List View Switcher
  const viewGridBtn = document.getElementById("viewGridBtn");
  const viewListBtn = document.getElementById("viewListBtn");
  if (viewGridBtn && viewListBtn && grid) {
    viewGridBtn.addEventListener("click", () => {
      grid.classList.add("nx-cols-md-2", "nx-cols-xl-3");
      viewGridBtn.classList.add("bg-surface-lowest", "text-primary", "shadow-sm");
      viewGridBtn.classList.remove("text-outline");
      viewListBtn.classList.remove("bg-surface-lowest", "text-primary", "shadow-sm");
      viewListBtn.classList.add("text-outline");
    });
    viewListBtn.addEventListener("click", () => {
      grid.classList.remove("nx-cols-md-2", "nx-cols-xl-3");
      viewListBtn.classList.add("bg-surface-lowest", "text-primary", "shadow-sm");
      viewListBtn.classList.remove("text-outline");
      viewGridBtn.classList.remove("bg-surface-lowest", "text-primary", "shadow-sm");
      viewGridBtn.classList.add("text-outline");
    });
  }

  // Listen to sidebar checkboxes
  document.querySelectorAll('aside input[type="checkbox"], aside input[type="radio"]').forEach((input) => {
    input.addEventListener("change", applyFilters);
  });

  // Active filter tag close buttons
  document.querySelectorAll("aside .material-symbols-outlined").forEach((icon) => {
    if (icon.textContent.trim() === "close" && icon.tagName === "BUTTON") {
      icon.addEventListener("click", () => {
        icon.closest("span")?.remove();
        app.toast("Đã gỡ bộ lọc", "info");
      });
    }
  });

  // Reset, Buy, Cart, Compare, Advisory buttons
  document.querySelectorAll("aside button, main button").forEach((btn) => {
    const txt = btn.textContent.trim().toLowerCase();
    if (txt.includes("xóa tất cả") || txt.includes("xóa bộ lọc") || txt.includes("đặt lại") || txt.includes("làm mới")) {
      btn.addEventListener("click", () => {
        activeBrand = "all";
        document.querySelectorAll('aside input[type="checkbox"]').forEach((cb) => (cb.checked = false));
        productCards.forEach((card) => (card.style.display = ""));
        app.toast("Đã đặt lại toàn bộ bộ lọc sản phẩm", "info");
      });
    } else if (txt.includes("thêm vào giỏ") || txt.includes("mua ngay")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = btn.closest("article, .group");
        const name = card?.querySelector("h3, h4")?.textContent.trim() || "Laptop Gaming NEXUS";
        const price = card ? extractCardPrice(card) : 34990000;
        store.addToCart({ name, price });
        if (txt.includes("mua ngay")) {
          app.navigate("gio-hang");
        } else {
          app.toast(`Đã thêm "${name}" vào giỏ hàng`, "success");
        }
      });
    } else if (btn.getAttribute("title") === "So sánh sản phẩm") {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const name = btn.closest(".group")?.querySelector("h3, h4")?.textContent.trim() || "Sản phẩm";
        app.toast(`Đã thêm "${name}" vào danh sách so sánh`, "info");
      });
    } else if (txt.includes("đặt lịch trải nghiệm") || txt.includes("tư vấn kỹ thuật")) {
      btn.addEventListener("click", () => {
        app.toast("Chuyên viên NEXUS TECH sẽ liên hệ tư vấn trong 5 phút!", "success");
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
