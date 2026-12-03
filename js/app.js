// NEXUS TECH — Global Application Controller (Bootstrap 5 + Navigation, Header, Modals, Toast)
(function (window, document) {
  const isInsidePagesDir = window.location.pathname.replace(/\\/g, "/").includes("/pages/");
  const ROOT_PREFIX = isInsidePagesDir ? "../" : "./";
  const PAGES_PREFIX = isInsidePagesDir ? "./" : "./pages/";

  const ROUTE_MAP = {
    "trang-chu": ROOT_PREFIX + "index.html",
    home: ROOT_PREFIX + "index.html",
    "danh-muc-san-pham": PAGES_PREFIX + "products.html",
    "san-pham": PAGES_PREFIX + "products.html",
    "dien-thoai": PAGES_PREFIX + "products.html?cat=dien-thoai",
    laptop: PAGES_PREFIX + "products.html?cat=laptop",
    "phu-kien": PAGES_PREFIX + "products.html?cat=phu-kien",
    smartwatch: PAGES_PREFIX + "products.html?cat=smartwatch",
    "dong-ho": PAGES_PREFIX + "products.html?cat=dong-ho",
    tablet: PAGES_PREFIX + "products.html?cat=tablet",
    "man-hinh": PAGES_PREFIX + "products.html?cat=man-hinh",
    "thu-cu-doi-moi": PAGES_PREFIX + "products.html?cat=thu-cu",
    "khuyen-mai": PAGES_PREFIX + "products.html?cat=khuyen-mai",
    "dich-vu": PAGES_PREFIX + "products.html?cat=dich-vu",
    "chi-tiet-san-pham": PAGES_PREFIX + "product-detail.html",
    "dang-nhap": PAGES_PREFIX + "login.html",
    login: PAGES_PREFIX + "login.html",
    "gio-hang": PAGES_PREFIX + "cart.html",
    cart: PAGES_PREFIX + "cart.html",
    "dia-chi-giao-hang": PAGES_PREFIX + "checkout-shipping.html",
    "thanh-toan": PAGES_PREFIX + "checkout-shipping.html",
    "thanh-toan-bao-mat": PAGES_PREFIX + "checkout-payment.html",
    "xac-nhan-dat-hang": PAGES_PREFIX + "order-success.html",
    "tai-khoan": PAGES_PREFIX + "account.html",
    "tong-quan-tai-khoan": PAGES_PREFIX + "account.html",
    "tra-cuu-don-hang": PAGES_PREFIX + "order-tracking.html",
    "lich-su-mua-hang": PAGES_PREFIX + "order-history.html",
    "so-dia-chi": PAGES_PREFIX + "address-book.html"
  };

  function pageUrl(key) {
    return ROUTE_MAP[key] || ROOT_PREFIX + "index.html";
  }

  function navigate(key) {
    window.location.href = pageUrl(key);
  }

  function requireAuth(nextKey = "dia-chi-giao-hang", message = "Vui lòng đăng nhập để tiếp tục đặt hàng!") {
    const user = window.NexusStore?.getState().user;
    if (user) return true;
    toast(message, "warning");
    const loginUrl = pageUrl("dang-nhap") + (nextKey ? `?next=${encodeURIComponent(nextKey)}` : "");
    setTimeout(() => {
      window.location.href = loginUrl;
    }, 650);
    return false;
  }

  // Toast notifications
  function ensureToastContainer() {
    let container = document.getElementById("nexus-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "nexus-toast-container";
      container.setAttribute("role", "status");
      container.setAttribute("aria-live", "polite");
      container.setAttribute("aria-atomic", "true");
      document.body.appendChild(container);
    }
    return container;
  }

  function toast(message, type = "info") {
    const container = ensureToastContainer();
    const icons = {
      success: "check_circle",
      info: "info",
      warning: "local_offer"
    };
    const el = document.createElement("div");
    el.className = `nexus-toast ${type}`;
    const iconEl = document.createElement("span");
    iconEl.className = "material-symbols-outlined nx-icon-20 flex-shrink-0";
    iconEl.textContent = icons[type] || "info";
    const textEl = document.createElement("span");
    textEl.textContent = String(message ?? "");
    el.append(iconEl, textEl);
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  // Reusable Bootstrap 5 Modal
  let bsModalInstance = null;

  function openModal(title, bodyHtml) {
    let modalEl = document.getElementById("nexus-global-modal");
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.id = "nexus-global-modal";
      modalEl.className = "modal fade";
      modalEl.tabIndex = -1;
      modalEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(modalEl);
    }

    modalEl.innerHTML = `
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 rounded-4 shadow-lg">
          <div class="modal-header border-bottom border-surface px-4 pt-4 pb-3">
            <h5 class="modal-title nx-title-lg fw-bold text-on-surface">${title}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
          </div>
          <div class="modal-body px-4 py-3">${bodyHtml}</div>
        </div>
      </div>
    `;

    if (window.bootstrap && window.bootstrap.Modal) {
      bsModalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
      bsModalInstance.show();
    } else {
      modalEl.classList.add("show", "d-block");
      modalEl.style.backgroundColor = "rgba(19, 27, 46, 0.52)";
      modalEl.querySelector(".btn-close")?.addEventListener("click", closeModal);
    }
  }

  function closeModal() {
    const modalEl = document.getElementById("nexus-global-modal");
    if (!modalEl) return;
    if (bsModalInstance) {
      bsModalInstance.hide();
    } else {
      modalEl.classList.remove("show", "d-block");
    }
  }

  function openCityModal() {
    const cities = ["Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Cần Thơ", "Hải Phòng", "Bình Dương"];
    const current = window.NexusStore.getState().city;
    const listHtml = cities
      .map(
        (city) => `
      <button type="button" data-select-city="${city}"
        class="w-100 d-flex align-items-center justify-content-between px-3 py-2 rounded-3 border mb-2 text-start small fw-semibold nx-transition ${
          city === current
            ? "border-primary bg-primary-soft text-primary"
            : "border-outline-variant text-on-surface nx-hover-bg-container"
        }">
        <span class="d-flex align-items-center gap-2">
          <span class="material-symbols-outlined nx-icon-18">location_on</span>
          ${city}
        </span>
        ${city === current ? '<span class="badge bg-primary rounded-pill">Đang chọn</span>' : ""}
      </button>
    `
      )
      .join("");
    openModal(
      "Chọn khu vực giao hàng",
      `<p class="small text-outline mb-3">Giá sản phẩm và tồn kho sẽ hiển thị theo khu vực bạn chọn.</p>${listHtml}`
    );
    document.querySelectorAll("[data-select-city]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const city = btn.getAttribute("data-select-city");
        window.NexusStore.setCity(city);
        syncHeaderState();
        closeModal();
        toast(`Đã chuyển khu vực giao hàng sang ${city}`, "success");
      });
    });
  }

  function openVoucherModal() {
    const vouchers = [
      { code: "NEXUS500", desc: "Giảm 500.000₫ cho đơn từ 10.000.000₫", badge: "Hot" },
      { code: "TECH1000", desc: "Giảm 1.000.000₫ cho Laptop Gaming & AI", badge: "VIP" },
      { code: "AI2026", desc: "Giảm 750.000₫ khi thanh toán qua VietQR", badge: "Mới" }
    ];
    const html = vouchers
      .map(
        (v) => `
      <div class="d-flex align-items-center justify-content-between gap-3 p-3 rounded-3 bg-surface-low border border-outline-variant mb-2">
        <div>
          <div class="d-flex align-items-center gap-2">
            <span class="fw-bold text-primary small">${v.code}</span>
            <span class="badge rounded-pill bg-secondary-container text-white">${v.badge}</span>
          </div>
          <p class="nx-body-sm text-on-surface-variant mt-1 mb-0">${v.desc}</p>
        </div>
        <button type="button" data-apply-voucher="${v.code}" class="btn btn-primary btn-sm rounded-3 fw-bold flex-shrink-0">
          Áp dụng
        </button>
      </div>
    `
      )
      .join("");
    openModal("Kho Voucher NEXUS TECH", html);
    document.querySelectorAll("[data-apply-voucher]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.getAttribute("data-apply-voucher");
        const res = window.NexusStore.applyVoucher(code);
        if (res.ok) {
          closeModal();
          toast(`Đã áp dụng mã ${code} (-${window.NexusStore.formatVND(res.discount)})`, "success");
        }
      });
    });
  }

  // Sync Cart Badge, User Name, and City in Header
  function syncHeaderState() {
    if (!window.NexusStore) return;
    const state = window.NexusStore.getState();
    const count = window.NexusStore.getCartCount();

    document.querySelectorAll('header a[data-path="gio-hang"], header a[href*="cart.html"]').forEach((cartLink) => {
      const iconWrap = cartLink.querySelector(".position-relative") || cartLink;
      let badge = iconWrap.querySelector(".nexus-cart-badge");
      if (!badge) {
        badge = document.createElement("span");
        badge.className =
          "nexus-cart-badge position-absolute top-0 start-100 translate-middle badge rounded-pill bg-primary text-white shadow-sm";
        badge.style.fontSize = "10px";
        iconWrap.style.position = "relative";
        iconWrap.appendChild(badge);
      }
      badge.textContent = count;
      badge.style.display = count > 0 ? "inline-flex" : "none";
      badge.classList.remove("nexus-badge-pulse");
      void badge.offsetWidth;
      badge.classList.add("nexus-badge-pulse");
    });

    document.querySelectorAll("header button").forEach((btn) => {
      const icon = btn.querySelector(".material-symbols-outlined")?.textContent.trim();
      if (icon === "location_on") {
        const span = Array.from(btn.querySelectorAll("span")).pop();
        if (span && span.textContent.trim() !== "location_on") {
          span.textContent = state.city;
        }
      }
      if (icon === "person") {
        const label = Array.from(btn.querySelectorAll("span")).find((s) => !s.classList.contains("material-symbols-outlined"));
        if (label) {
          label.textContent = state.user ? state.user.name.split(" ").slice(-2).join(" ") : "Đăng nhập";
        }
      }
    });
  }

  // Wire all [data-path], header nav, search, and account sidebar links
  function wireGlobalNavigation() {
    document.querySelectorAll("[data-path]").forEach((el) => {
      const pathKey = el.getAttribute("data-path");
      if (!pathKey) return;
      const targetUrl = pageUrl(pathKey);
      if (el.tagName === "A") {
        el.setAttribute("href", targetUrl);
      } else {
        el.style.cursor = "pointer";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          window.location.href = targetUrl;
        });
      }
    });

    const header = document.querySelector("header");
    if (header) {
      header.querySelectorAll("a").forEach((a) => {
        const txt = a.textContent.trim().toLowerCase();
        const href = a.getAttribute("href");
        if ((!href || href === "#") && txt.includes("nexus") && txt.includes("tech")) {
          a.setAttribute("href", pageUrl("trang-chu"));
        }
      });

      const searchInput = header.querySelector('input[type="text"], input[type="search"]');
      if (searchInput) {
        const currentQ = new URLSearchParams(window.location.search).get("q");
        if (currentQ && !searchInput.value) {
          searchInput.value = currentQ;
        }
        const doSearch = () => {
          const q = searchInput.value.trim();
          window.location.href = pageUrl("danh-muc-san-pham") + (q ? `?q=${encodeURIComponent(q)}` : "");
        };
        searchInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            doSearch();
          }
        });
        const searchBtn = searchInput.parentElement?.querySelector("button");
        if (searchBtn) {
          searchBtn.addEventListener("click", (e) => {
            e.preventDefault();
            doSearch();
          });
        }
      }

      header.querySelectorAll("button").forEach((btn) => {
        const iconText = btn.querySelector(".material-symbols-outlined")?.textContent.trim();
        const btnText = btn.textContent.trim().toLowerCase();
        if (iconText === "person" || btnText.includes("đăng nhập") || btnText.includes("tài khoản")) {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            const user = window.NexusStore?.getState().user;
            navigate(user ? "tai-khoan" : "dang-nhap");
          });
        } else if (iconText === "confirmation_number" || btnText.includes("voucher")) {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            openVoucherModal();
          });
        } else if (iconText === "location_on") {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            openCityModal();
          });
        }
      });

      const navCatMap = [
        { match: "điện thoại", key: "dien-thoai" },
        { match: "laptop", key: "laptop" },
        { match: "phụ kiện", key: "phu-kien" },
        { match: "smartwatch", key: "smartwatch" },
        { match: "đồng hồ", key: "dong-ho" },
        { match: "tablet", key: "tablet" },
        { match: "máy cũ", key: "thu-cu-doi-moi" },
        { match: "màn hình", key: "man-hinh" },
        { match: "sim", key: "dich-vu" },
        { match: "dịch vụ", key: "dich-vu" }
      ];
      header.querySelectorAll("nav a").forEach((a) => {
        const href = a.getAttribute("href");
        if (href && href !== "#") return;
        const txt = a.textContent.trim().toLowerCase();
        const found = navCatMap.find((m) => txt.includes(m.match));
        a.setAttribute("href", pageUrl(found ? found.key : "danh-muc-san-pham"));
      });
    }

    const sidebarMap = [
      { match: "tổng quan tài khoản", key: "tai-khoan" },
      { match: "tổng quan", key: "tai-khoan" },
      { match: "tra cứu đơn hàng", key: "tra-cuu-don-hang" },
      { match: "đơn hàng của tôi", key: "tra-cuu-don-hang" },
      { match: "theo dõi đơn hàng", key: "tra-cuu-don-hang" },
      { match: "lịch sử mua hàng", key: "lich-su-mua-hang" },
      { match: "đã giao", key: "lich-su-mua-hang" },
      { match: "sổ địa chỉ", key: "so-dia-chi" },
      { match: "địa chỉ nhận hàng", key: "so-dia-chi" }
    ];
    document.querySelectorAll("aside a, aside button, nav a").forEach((el) => {
      const txt = el.textContent.trim().toLowerCase();
      if (txt.includes("đăng xuất")) {
        el.addEventListener("click", (e) => {
          e.preventDefault();
          window.NexusStore.logout();
          toast("Đã đăng xuất khỏi tài khoản NEXUS TECH", "info");
          setTimeout(() => {
            window.location.href = pageUrl("dang-nhap") + "?logged_out=1";
          }, 500);
        });
        return;
      }
      const href = el.getAttribute("href");
      if (el.tagName === "A" && href && href !== "#") return;
      const found = sidebarMap.find((m) => txt.includes(m.match));
      if (found) {
        if (el.tagName === "A") {
          el.setAttribute("href", pageUrl(found.key));
        } else {
          el.addEventListener("click", (e) => {
            e.preventDefault();
            navigate(found.key);
          });
        }
      }
    });

    document.querySelectorAll('footer a[href="#"], footer a:not([href])').forEach((a) => {
      const txt = a.textContent.trim().toLowerCase();
      if (txt.includes("tra cứu") || txt.includes("đơn hàng")) {
        a.setAttribute("href", pageUrl("tra-cuu-don-hang"));
      } else if (txt.includes("giỏ hàng")) {
        a.setAttribute("href", pageUrl("gio-hang"));
      } else if (txt.includes("tài khoản") || txt.includes("đăng nhập")) {
        a.setAttribute("href", pageUrl("dang-nhap"));
      } else {
        a.setAttribute("href", pageUrl("danh-muc-san-pham"));
      }
    });
  }

  // Fallback HTML when opening pages directly via file://
  const FALLBACK_HEADER_HTML = `<header class="fixed-top w-100 shadow-sm" style="z-index: 1030;"><div class="w-100 nx-header-bar"><div class="container-xl py-2 px-3 px-md-4" data-header-topbar><div class="d-flex align-items-center justify-content-between gap-3"><a class="d-flex align-items-center gap-2 flex-shrink-0 text-decoration-none" data-path="trang-chu" href="#"><div class="nx-box-10 rounded-3 nx-logo-mark d-flex align-items-center justify-content-center flex-shrink-0"><span class="material-symbols-outlined nx-icon-24 nx-icon-fill">bolt</span></div><div class="d-flex flex-column"><span class="fw-bolder fst-italic lh-1 text-on-surface" style="font-size: 21px; letter-spacing: -0.03em;">NEXUS <span class="text-primary">TECH</span></span></div></a><div class="flex-grow-1 mx-2" style="max-width: 34rem;"><div class="nx-search-pill d-flex align-items-center rounded-pill px-3 py-2"><span class="material-symbols-outlined text-outline nx-icon-20 me-2 flex-shrink-0">search</span><input class="w-100 bg-transparent border-0 text-on-surface small" style="outline: none;" placeholder="Bạn tìm gì... (iPhone 16, Laptop AI, RTX 4090)" type="text"><button class="text-primary fw-bold nx-fs-xs flex-shrink-0 ms-2 d-none d-sm-inline" type="button">Tìm kiếm</button></div></div><div class="d-flex align-items-center gap-2 small fw-medium flex-shrink-0"><button class="nx-header-action-pill d-flex align-items-center gap-1" type="button"><span class="material-symbols-outlined nx-icon-20 text-outline">person</span><span class="d-none d-lg-inline">Đăng nhập</span></button><button class="nx-header-action-pill d-flex align-items-center gap-1 position-relative" type="button"><div class="position-relative d-flex align-items-center"><span class="material-symbols-outlined nx-icon-20 text-outline">confirmation_number</span><span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-secondary text-white" style="font-size: 9px; padding: 2px 5px;">1</span></div><span class="d-none d-lg-inline">Voucher</span></button><a class="nx-header-action-pill d-flex align-items-center gap-1 position-relative text-decoration-none" data-path="gio-hang" href="#" title="Xem giỏ hàng"><div class="position-relative d-flex align-items-center"><span class="material-symbols-outlined nx-icon-20 text-outline">shopping_cart</span></div><span class="d-none d-lg-inline">Giỏ hàng</span></a><button class="d-flex align-items-center gap-1 bg-surface-container nx-hover-bg-high px-3 py-1 rounded-pill nx-fs-xs fw-bold text-on-surface border border-outline-variant nx-transition" type="button"><span class="material-symbols-outlined nx-icon-16 text-primary">location_on</span><span>Hồ Chí Minh</span></button></div></div></div><div class="w-100 nx-header-nav-bar" data-header-nav><div class="container-xl px-3 px-md-4"><nav class="d-flex align-items-center justify-content-between py-1 nx-fs-xs overflow-x-auto text-nowrap gap-2"><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="dien-thoai" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">smartphone</span><span>Điện thoại</span></a><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="laptop" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">laptop_chromebook</span><span>Laptop</span></a><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="phu-kien" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">headphones</span><span>Phụ kiện</span><span class="material-symbols-outlined nx-icon-14">keyboard_arrow_down</span></a><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="smartwatch" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">watch</span><span>Smartwatch</span></a><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="dong-ho" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">browse_activity</span><span>Đồng hồ</span></a><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="tablet" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">tablet_mac</span><span>Tablet</span><span class="material-symbols-outlined nx-icon-14">keyboard_arrow_down</span></a><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="thu-cu-doi-moi" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">swap_horiz</span><span>Máy cũ, Thu cũ</span><span class="material-symbols-outlined nx-icon-14">keyboard_arrow_down</span></a><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="man-hinh" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">desktop_windows</span><span>Màn hình, Máy in</span><span class="material-symbols-outlined nx-icon-14">keyboard_arrow_down</span></a><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="dich-vu" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">sim_card</span><span>Sim, Thẻ cào</span><span class="material-symbols-outlined nx-icon-14">keyboard_arrow_down</span></a><a class="d-flex align-items-center gap-1 nx-transition text-decoration-none" data-path="dich-vu" href="#"><span class="material-symbols-outlined nx-icon-18 text-primary">receipt_long</span><span>Dịch vụ tiện ích</span><span class="material-symbols-outlined nx-icon-14">keyboard_arrow_down</span></a></nav></div></div></div></header>`;

  const FALLBACK_FOOTER_HTML = `<footer class="w-100 bg-surface-lowest mt-5 border-top border-surface"><div class="container-xl px-3 px-md-4 py-5" data-footer-main><div class="row g-4 nx-body-sm"><div class="col-12 col-lg-4"><div class="d-flex flex-column gap-3"><a class="d-inline-flex align-items-center gap-2 text-decoration-none" data-path="trang-chu" href="#"><div class="nx-box-10 rounded-3 nx-logo-mark d-flex align-items-center justify-content-center flex-shrink-0"><span class="material-symbols-outlined nx-icon-24 nx-icon-fill">bolt</span></div><span class="fw-bolder fst-italic lh-1 text-on-surface" style="font-size: 20px; letter-spacing: -0.04em;">NEXUS <span class="text-primary">TECH</span></span></a><p class="text-on-surface-variant mb-0 lh-base">Hệ sinh thái phân phối thiết bị công nghệ cao cấp hàng đầu Việt Nam. Tận tâm phục vụ cộng đồng đam mê đồ công nghệ với tiêu chuẩn phần cứng và trải nghiệm dịch vụ chuẩn quốc tế.</p><div class="d-flex flex-column gap-2 text-on-surface-variant"><p class="d-flex align-items-start gap-2 mb-0"><span class="material-symbols-outlined nx-icon-18 text-primary flex-shrink-0">location_on</span><span>Tòa nhà NEXUS Innovation, 128 Nguyễn Thị Minh Khai, Q.1, TP. HCM</span></p><p class="d-flex align-items-center gap-2 mb-0"><span class="material-symbols-outlined nx-icon-18 text-primary flex-shrink-0">call</span><span>Hotline mua hàng: <strong>1800 6868</strong> (8:00 - 22:00)</span></p><p class="d-flex align-items-center gap-2 mb-0"><span class="material-symbols-outlined nx-icon-18 text-primary flex-shrink-0">mail</span><span>CSKH: cskh@nexustech.vn</span></p></div></div></div><div class="col-6 col-md-4 col-lg"><h5 class="nx-title-md text-on-surface fw-bold mb-3">Chính sách &amp; Dịch vụ</h5><ul class="list-unstyled d-flex flex-column gap-2 text-on-surface-variant mb-0"><li><a class="nx-hover-primary nx-transition text-decoration-none" data-path="dich-vu" href="#">Chính sách bảo hành 1 đổi 1</a></li><li><a class="nx-hover-primary nx-transition text-decoration-none" data-path="dich-vu" href="#">Chính sách đổi trả trong 30 ngày</a></li><li><a class="nx-hover-primary nx-transition text-decoration-none" data-path="dich-vu" href="#">Vận chuyển hoả tốc 2 giờ</a></li><li><a class="nx-hover-primary nx-transition text-decoration-none" data-path="dich-vu" href="#">Chính sách bảo mật thông tin</a></li><li><a class="nx-hover-primary nx-transition text-decoration-none" data-path="dich-vu" href="#">Trung tâm bảo hành uỷ quyền</a></li></ul></div><div class="col-6 col-md-4 col-lg"><h5 class="nx-title-md text-on-surface fw-bold mb-3">Hỗ trợ khách hàng</h5><ul class="list-unstyled d-flex flex-column gap-2 text-on-surface-variant mb-0"><li><a class="nx-hover-primary nx-transition d-inline-flex align-items-center gap-1 text-decoration-none" data-path="gio-hang" href="#"><span class="material-symbols-outlined nx-icon-16 text-primary flex-shrink-0">shopping_cart</span><span>Quản lý Giỏ hàng</span></a></li><li><a class="nx-hover-primary nx-transition d-inline-flex align-items-center gap-1 text-decoration-none" data-path="thanh-toan" href="#"><span class="material-symbols-outlined nx-icon-16 text-primary flex-shrink-0">payments</span><span>Thanh toán &amp; Hóa đơn</span></a></li><li><a class="nx-hover-primary nx-transition d-inline-flex align-items-center gap-1 text-decoration-none" data-path="tra-cuu-don-hang" href="#"><span class="material-symbols-outlined nx-icon-16 text-primary flex-shrink-0">local_shipping</span><span>Tra cứu bảo hành &amp; đơn hàng</span></a></li><li><a class="nx-hover-primary nx-transition text-decoration-none" data-path="danh-muc-san-pham" href="#">Hướng dẫn mua hàng online</a></li><li><a class="nx-hover-primary nx-transition text-decoration-none" data-path="khuyen-mai" href="#">Chương trình Trả góp 0% lãi suất</a></li></ul></div><div class="col-12 col-md-4 col-lg-3"><h5 class="nx-title-md text-on-surface fw-bold mb-3">Phương thức thanh toán</h5><div class="row g-2 nx-label-sm"><div class="col-6"><div class="bg-surface-low px-2 py-2 rounded-3 text-center fw-bold text-on-surface">VISA / MASTER</div></div><div class="col-6"><div class="bg-surface-low px-2 py-2 rounded-3 text-center fw-bold text-on-surface">MoMo Wallet</div></div><div class="col-6"><div class="bg-surface-low px-2 py-2 rounded-3 text-center fw-bold text-on-surface">Apple Pay</div></div><div class="col-6"><div class="bg-surface-low px-2 py-2 rounded-3 text-center fw-bold text-secondary">Trả góp 0%</div></div></div><h5 class="nx-title-md text-on-surface fw-bold mt-4 mb-2">Chứng nhận tin cậy</h5><div class="d-inline-flex align-items-center gap-1 bg-surface-low text-primary px-3 py-2 rounded-3 nx-label-sm fw-bold"><span class="material-symbols-outlined nx-icon-16">verified</span><span>ĐÃ THÔNG BÁO BCT</span></div></div></div></div><div class="bg-surface-container py-3 text-on-surface-variant nx-label-md"><div class="container-xl px-3 px-md-4 d-flex flex-column flex-md-row align-items-center justify-content-between gap-2 text-center text-md-start"><span>© 2025 NEXUS TECH. Bản quyền thuộc về Công ty Cổ phần Công nghệ NEXUS Việt Nam.</span><div class="d-flex flex-wrap align-items-center justify-content-center gap-3"><a class="nx-hover-primary nx-transition text-decoration-none" data-path="gio-hang" href="#">Giỏ hàng</a><span>•</span><a class="nx-hover-primary nx-transition text-decoration-none" data-path="thanh-toan" href="#">Thanh toán an toàn</a><span>•</span><a class="nx-hover-primary nx-transition text-decoration-none" data-path="dich-vu" href="#">Điều khoản dịch vụ</a><span>•</span><a class="nx-hover-primary nx-transition text-decoration-none" data-path="trang-chu" href="#">Sitemap</a></div></div></div></footer>`;

  async function fetchComponentHtml(name, fallbackHtml) {
    if (window.location.protocol === "file:") {
      return fallbackHtml;
    }
    try {
      const res = await fetch(`${ROOT_PREFIX}components/${name}.html`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch {
      return fallbackHtml;
    }
  }

  async function loadLayoutComponents() {
    const headerSlot = document.getElementById("site-header");
    const footerSlot = document.getElementById("site-footer");
    const tasks = [];

    if (headerSlot) {
      tasks.push(
        fetchComponentHtml("header", FALLBACK_HEADER_HTML).then((html) => {
          headerSlot.innerHTML = html;
          const variant = headerSlot.getAttribute("data-variant");
          if (variant === "compact") {
            const navWrap = headerSlot.querySelector("[data-header-nav]");
            if (navWrap) navWrap.remove();
          } else if (variant === "minimal") {
            const topbar = headerSlot.querySelector("[data-header-topbar]");
            const navWrap = headerSlot.querySelector("[data-header-nav]");
            if (topbar) topbar.remove();
            if (navWrap) navWrap.remove();
          }
        })
      );
    }

    if (footerSlot) {
      tasks.push(
        fetchComponentHtml("footer", FALLBACK_FOOTER_HTML).then((html) => {
          footerSlot.innerHTML = html;
          const variant = footerSlot.getAttribute("data-variant");
          if (variant === "minimal") {
            const mainWrap = footerSlot.querySelector("[data-footer-main]");
            if (mainWrap) mainWrap.remove();
          }
        })
      );
    }

    if (tasks.length > 0) {
      await Promise.all(tasks);
      window.dispatchEvent(new CustomEvent("nexus:components-loaded"));
    }
  }

  window.NexusApp = {
    pageUrl,
    navigate,
    requireAuth,
    toast,
    openModal,
    closeModal,
    openCityModal,
    openVoucherModal,
    syncHeaderState,
    loadLayoutComponents
  };

  document.addEventListener("DOMContentLoaded", async () => {
    await loadLayoutComponents();
    wireGlobalNavigation();
    syncHeaderState();
  });

  window.addEventListener("nexus:state-changed", syncHeaderState);
})(window, document);
