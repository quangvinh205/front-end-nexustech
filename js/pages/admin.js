// NEXUS TECH — Admin Portal Interactive Controller (Dashboard, Products CRUD, Orders, Customers, Vouchers)
document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;
  const ADMIN_STORAGE_KEY = "nexus_tech_admin_v1";

  const DEFAULT_DATA = {
    products: [
      { id: "p1", sku: "ROG-G16-2025", name: "ASUS ROG Zephyrus G16 OLED (2025)", category: "Laptop AI", price: 64990000, stock: 14 },
      { id: "p2", sku: "MBP-M4MAX-16", name: "MacBook Pro 16 M4 Max (48GB / 1TB)", category: "Laptop AI", price: 89990000, stock: 9 },
      { id: "p3", sku: "LNV-LEGION-P5", name: "Lenovo Legion Pro 5 16IRX9 RTX 4070", category: "Laptop AI", price: 41990000, stock: 3 },
      { id: "p4", sku: "NX-RIG-4090", name: "NEXUS AI-Rig Pro X (Core Ultra 9 / RTX 4090)", category: "PC & VGA", price: 94500000, stock: 5 },
      { id: "p5", sku: "MSI-4070TIS", name: "VGA MSI RTX 4070 Ti Super 16GB Gaming X", category: "PC & VGA", price: 24990000, stock: 18 },
      { id: "p6", sku: "LG-UF5K-27", name: "Màn hình LG UltraFine 27MD5KL-B 5K IPS", category: "Màn hình", price: 24500000, stock: 2 },
      { id: "p7", sku: "ASUS-PA278CV", name: "Màn hình ASUS ProArt PA278CV 2K 100% sRGB", category: "Màn hình", price: 8990000, stock: 22 },
      { id: "p8", sku: "KEY-Q1PRO-RD", name: "Bàn phím cơ Keychron Q1 Pro QMK/VIA", category: "Phụ kiện", price: 4890000, stock: 31 }
    ],
    orders: [
      { code: "NX-20250418-8892", customer: "Trần Hoàng Nam", phone: "0988 123 456", items: "Zephyrus G16 OLED + LG 5K + Keychron Q1", payment: "VietQR Pro", total: 107286200, status: "Đang giao 2H", date: "18/04/2025" },
      { code: "NX-20250418-8904", customer: "Lê Minh Khôi", phone: "0912 889 102", items: "MacBook Pro 16 M4 Max", payment: "Thẻ Quốc Tế", total: 89990000, status: "Chờ xác nhận", date: "18/04/2025" },
      { code: "NX-20250417-8751", customer: "Nguyễn Thảo Vy", phone: "0903 456 789", items: "Lenovo Legion Pro 5 + Chuột ROG", payment: "Trả góp 0%", total: 41990000, status: "Đang giao 2H", date: "17/04/2025" },
      { code: "NX-20250416-8620", customer: "Phạm Quốc Bảo", phone: "0977 321 654", items: "NEXUS AI-Rig Pro X Workstation", payment: "VietQR Pro", total: 94500000, status: "Đã giao", date: "16/04/2025" },
      { code: "NX-20250415-8510", customer: "Đỗ Gia Huy", phone: "0938 221 908", items: "Màn hình ASUS ProArt PA278CV", payment: "Ví MoMo", total: 8990000, status: "Đã giao", date: "15/04/2025" }
    ],
    customers: [
      { id: "c1", name: "Trần Hoàng Nam", email: "nam.tran@nexustech.vn", phone: "0988 123 456", tier: "Kim Cương", orders: 8, spent: 164820000 },
      { id: "c2", name: "Phạm Quốc Bảo", email: "baopq@studio3d.vn", phone: "0977 321 654", tier: "Kim Cương", orders: 5, spent: 142500000 },
      { id: "c3", name: "Lê Minh Khôi", email: "khoi.le@devlab.io", phone: "0912 889 102", tier: "Vàng", orders: 4, spent: 98400000 },
      { id: "c4", name: "Nguyễn Thảo Vy", email: "vy.nguyen@creative.vn", phone: "0903 456 789", tier: "Vàng", orders: 3, spent: 56200000 },
      { id: "c5", name: "Đỗ Gia Huy", email: "huy.do@techmail.vn", phone: "0938 221 908", tier: "Bạc", orders: 2, spent: 19480000 }
    ],
    vouchers: [
      { code: "NEXUS500", discount: "Giảm 500.000₫", condition: "Đơn từ 10.000.000₫", used: 184, active: true },
      { code: "TECH1000", discount: "Giảm 1.000.000₫", condition: "Laptop Gaming & AI Workstation", used: 96, active: true },
      { code: "NEXUSTECH2024", discount: "Giảm 1.000.000₫", condition: "Khách hàng VIP Elite", used: 312, active: true },
      { code: "FREESHIP2025", discount: "Miễn phí giao 2H", condition: "Nội thành TP.HCM & Hà Nội", used: 429, active: true }
    ]
  };

  function loadAdminData() {
    try {
      const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products)) return parsed;
      }
    } catch {}
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function saveAdminData() {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminData));
    } catch {}
  }

  let adminData = loadAdminData();

  // Merge any real orders placed via the storefront checkout into Admin Orders
  const storeOrders = store?.getState()?.orders || [];
  storeOrders.forEach((ord) => {
    if (ord.code && !adminData.orders.some((o) => o.code === ord.code)) {
      const itemNames = (ord.items || []).map((i) => i.name).join(" + ") || "Đơn hàng NEXUS TECH";
      adminData.orders.unshift({
        code: ord.code,
        customer: ord.shipping?.fullName || store.getState().user?.name || "Khách hàng NEXUS",
        phone: ord.shipping?.phone || "0909 123 456",
        items: itemNames,
        payment: ord.paymentMethod || "VietQR Pro",
        total: ord.total || 107286200,
        status: "Chờ xác nhận",
        date: new Date().toLocaleDateString("vi-VN")
      });
    }
  });

  // Escaping helper for safe HTML rendering
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== TAB SWITCHING & MOBILE SIDEBAR ====================
  const sidebar = document.getElementById("adminSidebar");
  const backdrop = document.getElementById("adminBackdrop");
  const pageTitle = document.getElementById("adminPageTitle");

  const TAB_TITLES = {
    overview: "Tổng quan hệ thống",
    products: "Quản lý Sản phẩm",
    orders: "Quản lý Đơn hàng",
    customers: "Khách hàng & Hội viên VIP",
    vouchers: "Voucher & Khuyến mãi"
  };

  function closeMobileSidebar() {
    sidebar?.classList.remove("open");
    backdrop?.classList.add("d-none");
  }

  document.getElementById("adminOpenSidebar")?.addEventListener("click", () => {
    sidebar?.classList.add("open");
    backdrop?.classList.remove("d-none");
  });
  document.getElementById("adminCloseSidebar")?.addEventListener("click", closeMobileSidebar);
  backdrop?.addEventListener("click", closeMobileSidebar);

  function switchAdminTab(tabKey) {
    document.querySelectorAll(".admin-panel").forEach((p) => p.classList.add("d-none"));
    document.getElementById("panel-" + tabKey)?.classList.remove("d-none");

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-admin-tab") === tabKey);
    });
    if (pageTitle && TAB_TITLES[tabKey]) pageTitle.textContent = TAB_TITLES[tabKey];
    closeMobileSidebar();
  }

  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchAdminTab(btn.getAttribute("data-admin-tab")));
  });
  document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchAdminTab(btn.getAttribute("data-jump-tab")));
  });

  // ==================== REVENUE CHART ====================
  const CHART_DATA = {
    "7d": [
      { label: "T2", val: 420 },
      { label: "T3", val: 580 },
      { label: "T4", val: 510 },
      { label: "T5", val: 740 },
      { label: "T6", val: 890, peak: true },
      { label: "T7", val: 810 },
      { label: "CN", val: 680 }
    ],
    "6m": [
      { label: "Th 7", val: 3120 },
      { label: "Th 8", val: 3580 },
      { label: "Th 9", val: 3940 },
      { label: "Th 10", val: 4210 },
      { label: "Th 11", val: 5180, peak: true },
      { label: "Th 12", val: 4860 }
    ]
  };

  function renderChart(period) {
    const container = document.getElementById("adminRevenueChart");
    if (!container) return;
    const rows = CHART_DATA[period] || CHART_DATA["7d"];
    const maxVal = Math.max(...rows.map((r) => r.val));
    container.innerHTML = rows
      .map((r) => {
        const pct = Math.max(18, Math.round((r.val / maxVal) * 100));
        return `
          <div class="nx-admin-bar-col">
            <span class="nx-label-sm fw-bold ${r.peak ? "text-secondary" : "text-on-surface-variant"}">${r.val}tr</span>
            <div class="nx-admin-bar ${r.peak ? "is-peak" : ""}" style="height: ${pct}%;" title="${r.label}: ${r.val} triệu ₫"></div>
            <span class="nx-label-sm text-outline fw-semibold">${r.label}</span>
          </div>
        `;
      })
      .join("");
  }

  document.querySelectorAll("#chartPeriodToggle .chart-period-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#chartPeriodToggle .chart-period-btn").forEach((b) => {
        b.classList.remove("active", "bg-primary", "text-white", "fw-bold");
        b.classList.add("text-on-surface-variant", "fw-semibold");
      });
      btn.classList.add("active", "bg-primary", "text-white", "fw-bold");
      btn.classList.remove("text-on-surface-variant", "fw-semibold");
      renderChart(btn.getAttribute("data-period"));
    });
  });

  // ==================== STATUS BADGE HELPER ====================
  function statusBadge(status) {
    const styles = {
      "Đã giao": "background: rgba(16,185,129,0.14); color: #047857;",
      "Đang giao 2H": "background: rgba(2,132,199,0.14); color: #0369a1;",
      "Chờ xác nhận": "background: rgba(249,115,22,0.15); color: #c2410c;",
      "Đã hủy": "background: rgba(186,26,26,0.12); color: #ba1a1a;"
    };
    return `<span class="px-2 py-1 rounded-pill nx-label-sm fw-bold text-nowrap" style="${styles[status] || styles["Chờ xác nhận"]}">${esc(status)}</span>`;
  }

  // ==================== KPI SYNC ====================
  function syncKpis() {
    const prodCountEl = document.getElementById("kpi-products");
    const navProdEl = document.getElementById("nav-product-count");
    const lowStockEl = document.getElementById("kpi-low-stock");
    const ordersCountEl = document.getElementById("kpi-orders");
    const navOrderEl = document.getElementById("nav-order-count");
    const pendingEl = document.getElementById("kpi-pending-orders");

    const lowCount = adminData.products.filter((p) => p.stock <= 5).length;
    const activeOrders = adminData.orders.filter((o) => o.status === "Đang giao 2H" || o.status === "Chờ xác nhận").length;

    if (prodCountEl) prodCountEl.textContent = `${adminData.products.length} SKU`;
    if (navProdEl) navProdEl.textContent = adminData.products.length;
    if (lowStockEl) lowStockEl.textContent = `${lowCount} sản phẩm sắp hết kho`;
    if (ordersCountEl) ordersCountEl.textContent = `${137 + adminData.orders.length} đơn`;
    if (navOrderEl) navOrderEl.textContent = adminData.orders.length;
    if (pendingEl) pendingEl.textContent = `${activeOrders} đơn đang xử lý / giao 2H`;
  }

  // ==================== RENDER PRODUCTS TABLE ====================
  function renderProducts() {
    const tbody = document.getElementById("adminProductsTbody");
    if (!tbody) return;
    const q = (document.getElementById("adminProductSearch")?.value || "").trim().toLowerCase();
    const catFilter = document.getElementById("adminProductCatFilter")?.value || "all";

    const filtered = adminData.products.filter((p) => {
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchC = catFilter === "all" || p.category === catFilter;
      return matchQ && matchC;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-outline">Không tìm thấy sản phẩm nào khớp bộ lọc.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((p) => {
        const stockBadge =
          p.stock === 0
            ? `<span class="px-2 py-1 rounded-pill nx-label-sm fw-bold bg-error-container text-error">Hết hàng</span>`
            : p.stock <= 5
            ? `<span class="px-2 py-1 rounded-pill nx-label-sm fw-bold bg-secondary-soft text-secondary">Sắp hết (${p.stock})</span>`
            : `<span class="px-2 py-1 rounded-pill nx-label-sm fw-bold bg-primary-soft text-primary">Còn ${p.stock} máy</span>`;

        return `
          <tr>
            <td class="fw-bold text-on-surface">${esc(p.name)}</td>
            <td class="font-monospace nx-label-sm text-outline">${esc(p.sku)}</td>
            <td><span class="bg-surface-low px-2 py-1 rounded-2 nx-label-sm fw-semibold text-on-surface-variant">${esc(p.category)}</span></td>
            <td class="fw-bolder" style="color: #ea580c; font-variant-numeric: tabular-nums;">${store.formatVND(p.price)}</td>
            <td>${stockBadge}</td>
            <td class="text-end text-nowrap">
              <button class="px-2 py-1 rounded-2 bg-surface-low nx-hover-bg-high text-primary nx-label-sm fw-bold me-1" data-edit-product="${esc(p.id)}" type="button">Sửa</button>
              <button class="px-2 py-1 rounded-2 bg-surface-low text-error nx-label-sm fw-bold" data-del-product="${esc(p.id)}" type="button">Xóa</button>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-edit-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prod = adminData.products.find((x) => x.id === btn.getAttribute("data-edit-product"));
        if (prod) openProductModal(prod);
      });
    });

    tbody.querySelectorAll("[data-del-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-del-product");
        const prod = adminData.products.find((x) => x.id === id);
        adminData.products = adminData.products.filter((x) => x.id !== id);
        saveAdminData();
        renderProducts();
        syncKpis();
        app.toast(`Đã xóa sản phẩm "${prod?.name || id}"`, "info");
      });
    });
  }

  function openProductModal(existing = null) {
    const isEdit = Boolean(existing);
    app.openModal(
      isEdit ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới",
      `<form id="admin-product-form" class="d-flex flex-column gap-3">
        <div>
          <label class="form-label small fw-bold mb-1">Tên sản phẩm *</label>
          <div class="nx-input-box"><input id="prod-name" type="text" required placeholder="VD: ASUS ROG Strix SCAR 18" value="${esc(existing?.name || "")}" /></div>
        </div>
        <div class="d-grid nx-cols-2 gap-3">
          <div>
            <label class="form-label small fw-bold mb-1">Mã SKU *</label>
            <div class="nx-input-box"><input id="prod-sku" type="text" required placeholder="ROG-SCAR-18" value="${esc(existing?.sku || "")}" /></div>
          </div>
          <div>
            <label class="form-label small fw-bold mb-1">Danh mục *</label>
            <div class="nx-input-box">
              <select id="prod-cat">
                ${["Laptop AI", "PC & VGA", "Màn hình", "Phụ kiện"]
                  .map((c) => `<option value="${c}" ${existing?.category === c ? "selected" : ""}>${c}</option>`)
                  .join("")}
              </select>
              <span class="material-symbols-outlined position-absolute end-0 me-2 text-outline nx-icon-18 pe-none">expand_more</span>
            </div>
          </div>
        </div>
        <div class="d-grid nx-cols-2 gap-3">
          <div>
            <label class="form-label small fw-bold mb-1">Giá bán (VNĐ) *</label>
            <div class="nx-input-box"><input id="prod-price" type="number" min="100000" step="10000" required value="${existing?.price || 29990000}" /></div>
          </div>
          <div>
            <label class="form-label small fw-bold mb-1">Số lượng tồn kho *</label>
            <div class="nx-input-box"><input id="prod-stock" type="number" min="0" required value="${existing?.stock ?? 10}" /></div>
          </div>
        </div>
        <div class="d-flex justify-content-end gap-2 pt-2">
          <button type="button" onclick="NexusApp.closeModal()" class="btn btn-outline-secondary btn-sm rounded-3 fw-bold">Hủy</button>
          <button type="submit" class="btn btn-primary btn-sm rounded-3 fw-bold">${isEdit ? "Lưu thay đổi" : "Thêm sản phẩm"}</button>
        </div>
      </form>`
    );

    document.getElementById("admin-product-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = {
        id: existing ? existing.id : "p-" + Date.now(),
        name: document.getElementById("prod-name").value.trim(),
        sku: document.getElementById("prod-sku").value.trim().toUpperCase(),
        category: document.getElementById("prod-cat").value,
        price: parseInt(document.getElementById("prod-price").value, 10) || 0,
        stock: parseInt(document.getElementById("prod-stock").value, 10) || 0
      };
      if (isEdit) {
        adminData.products = adminData.products.map((p) => (p.id === existing.id ? payload : p));
      } else {
        adminData.products.unshift(payload);
      }
      saveAdminData();
      renderProducts();
      syncKpis();
      app.closeModal();
      app.toast(isEdit ? `Đã cập nhật "${payload.name}"` : `Đã thêm mới "${payload.name}"`, "success");
    });
  }

  document.getElementById("adminQuickAddProduct")?.addEventListener("click", () => openProductModal());
  document.getElementById("btnAddProductTab")?.addEventListener("click", () => openProductModal());
  document.getElementById("adminProductSearch")?.addEventListener("input", renderProducts);
  document.getElementById("adminProductCatFilter")?.addEventListener("change", renderProducts);

  // ==================== RENDER ORDERS TABLES ====================
  let activeOrderStatus = "all";

  function renderOrders() {
    const overviewTbody = document.getElementById("overviewOrdersTbody");
    const ordersTbody = document.getElementById("adminOrdersTbody");
    const q = (document.getElementById("adminOrderSearch")?.value || "").trim().toLowerCase();

    if (overviewTbody) {
      overviewTbody.innerHTML = adminData.orders
        .slice(0, 4)
        .map(
          (o) => `
          <tr>
            <td class="font-monospace fw-bold text-primary">#${esc(o.code)}</td>
            <td class="fw-semibold text-on-surface">${esc(o.customer)}</td>
            <td class="text-on-surface-variant text-truncate" style="max-width: 240px;">${esc(o.items)}</td>
            <td class="fw-bolder" style="color: #ea580c;">${store.formatVND(o.total)}</td>
            <td>${statusBadge(o.status)}</td>
          </tr>
        `
        )
        .join("");
    }

    if (!ordersTbody) return;
    const filtered = adminData.orders.filter((o) => {
      const matchS = activeOrderStatus === "all" || o.status === activeOrderStatus;
      const matchQ = !q || o.code.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q);
      return matchS && matchQ;
    });

    if (filtered.length === 0) {
      ordersTbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-outline">Không có đơn hàng nào khớp trạng thái này.</td></tr>`;
      return;
    }

    const STATUSES = ["Chờ xác nhận", "Đang giao 2H", "Đã giao", "Đã hủy"];
    ordersTbody.innerHTML = filtered
      .map(
        (o) => `
        <tr>
          <td class="font-monospace fw-bold text-primary text-nowrap">#${esc(o.code)}</td>
          <td>
            <div class="fw-bold text-on-surface">${esc(o.customer)}</div>
            <div class="nx-label-sm text-outline">${esc(o.phone)}</div>
          </td>
          <td class="text-on-surface-variant" style="max-width: 220px;">${esc(o.items)}</td>
          <td><span class="bg-surface-low px-2 py-1 rounded-2 nx-label-sm fw-semibold">${esc(o.payment)}</span></td>
          <td class="fw-bolder text-nowrap" style="color: #ea580c;">${store.formatVND(o.total)}</td>
          <td>
            <select class="form-select form-select-sm rounded-3 fw-semibold" data-order-status="${esc(o.code)}" style="min-width: 140px;">
              ${STATUSES.map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
          <td class="text-end">
            <button class="px-2 py-1 rounded-2 bg-primary-soft text-primary nx-label-sm fw-bold" data-view-order="${esc(o.code)}" type="button">Xem</button>
          </td>
        </tr>
      `
      )
      .join("");

    ordersTbody.querySelectorAll("[data-order-status]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const code = sel.getAttribute("data-order-status");
        const order = adminData.orders.find((x) => x.code === code);
        if (order) {
          order.status = sel.value;
          saveAdminData();
          renderOrders();
          syncKpis();
          app.toast(`Đã chuyển đơn #${code} sang "${sel.value}"`, "success");
        }
      });
    });

    ordersTbody.querySelectorAll("[data-view-order]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.getAttribute("data-view-order");
        const o = adminData.orders.find((x) => x.code === code);
        if (!o) return;
        app.openModal(
          `Chi tiết đơn hàng #${o.code}`,
          `<div class="d-flex flex-column gap-2 small">
            <div class="p-3 rounded-3 bg-surface-low d-flex justify-content-between"><span>Khách hàng:</span><strong>${esc(o.customer)} (${esc(o.phone)})</strong></div>
            <div class="p-3 rounded-3 bg-surface-low d-flex justify-content-between"><span>Ngày đặt:</span><strong>${esc(o.date)}</strong></div>
            <div class="p-3 rounded-3 bg-surface-low d-flex justify-content-between"><span>Thanh toán:</span><strong>${esc(o.payment)}</strong></div>
            <div class="p-3 rounded-3 bg-surface-low">
              <div class="text-outline mb-1">Sản phẩm:</div>
              <strong>${esc(o.items)}</strong>
            </div>
            <div class="p-3 rounded-3 bg-surface-low d-flex justify-content-between align-items-center">
              <span>Tổng cộng:</span>
              <strong style="color: #ea580c; font-size: 1.15rem;">${store.formatVND(o.total)}</strong>
            </div>
          </div>`
        );
      });
    });
  }

  document.getElementById("adminOrderSearch")?.addEventListener("input", renderOrders);
  document.querySelectorAll("#adminOrderStatusFilter .order-filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#adminOrderStatusFilter .order-filter-pill").forEach((b) => {
        b.classList.remove("active", "bg-primary", "text-white", "fw-bold");
        b.classList.add("bg-surface-low", "text-on-surface-variant", "fw-semibold");
      });
      btn.classList.add("active", "bg-primary", "text-white", "fw-bold");
      btn.classList.remove("bg-surface-low", "text-on-surface-variant", "fw-semibold");
      activeOrderStatus = btn.getAttribute("data-status") || "all";
      renderOrders();
    });
  });

  // ==================== RENDER CUSTOMERS TABLE ====================
  function renderCustomers() {
    const tbody = document.getElementById("adminCustomersTbody");
    if (!tbody) return;
    tbody.innerHTML = adminData.customers
      .map((c) => {
        const initials = c.name
          .split(" ")
          .slice(-2)
          .map((w) => w[0])
          .join("")
          .toUpperCase();
        const tierClass =
          c.tier === "Kim Cương"
            ? "bg-secondary-fixed text-on-secondary-fixed"
            : c.tier === "Vàng"
            ? "bg-primary-soft text-primary"
            : "bg-surface-high text-on-surface-variant";
        return `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-2">
                <div class="nx-box-9 rounded-pill bg-primary-soft text-primary fw-bold d-flex align-items-center justify-content-center flex-shrink-0">${esc(initials)}</div>
                <span class="fw-bold text-on-surface">${esc(c.name)}</span>
              </div>
            </td>
            <td>
              <div class="text-on-surface">${esc(c.email)}</div>
              <div class="nx-label-sm text-outline">${esc(c.phone)}</div>
            </td>
            <td><span class="px-2 py-1 rounded-pill nx-label-sm fw-bold ${tierClass}">${esc(c.tier)}</span></td>
            <td class="fw-semibold">${c.orders} đơn</td>
            <td class="fw-bolder" style="color: #ea580c;">${store.formatVND(c.spent)}</td>
            <td class="text-end">
              <button class="px-2 py-1 rounded-2 bg-surface-low nx-hover-bg-high text-primary nx-label-sm fw-bold" data-gift-customer="${esc(c.name)}" type="button">Tặng Voucher</button>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-gift-customer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        app.toast(`Đã gửi mã ưu đãi VIP 500.000₫ tới ${btn.getAttribute("data-gift-customer")}!`, "success");
      });
    });
  }

  // ==================== RENDER VOUCHERS ====================
  function renderVouchers() {
    const grid = document.getElementById("adminVouchersGrid");
    if (!grid) return;
    grid.innerHTML = adminData.vouchers
      .map(
        (v, idx) => `
        <div class="p-3 rounded-4 border border-surface bg-surface-low d-flex align-items-center justify-content-between gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="nx-box-12 rounded-3 ${v.active ? "bg-primary text-white" : "bg-surface-high text-outline"} d-flex align-items-center justify-content-center flex-shrink-0">
              <span class="material-symbols-outlined nx-icon-22">confirmation_number</span>
            </div>
            <div>
              <div class="d-flex align-items-center gap-2">
                <span class="font-monospace fw-bolder text-on-surface">${esc(v.code)}</span>
                <span class="nx-label-sm fw-bold ${v.active ? "text-secondary" : "text-outline"}">${esc(v.discount)}</span>
              </div>
              <div class="nx-body-sm text-on-surface-variant">${esc(v.condition)}</div>
              <div class="nx-label-sm text-outline">Đã sử dụng: <strong>${v.used}</strong> lượt</div>
            </div>
          </div>
          <div class="form-check form-switch m-0 flex-shrink-0">
            <input class="form-check-input nx-cursor-pointer" data-toggle-voucher="${idx}" type="checkbox" ${v.active ? "checked" : ""} style="width: 2.5rem; height: 1.35rem;">
          </div>
        </div>
      `
      )
      .join("");

    grid.querySelectorAll("[data-toggle-voucher]").forEach((sw) => {
      sw.addEventListener("change", () => {
        const idx = parseInt(sw.getAttribute("data-toggle-voucher"), 10);
        adminData.vouchers[idx].active = sw.checked;
        saveAdminData();
        renderVouchers();
        app.toast(
          `${sw.checked ? "Đã bật" : "Đã tạm dừng"} mã ${adminData.vouchers[idx].code}`,
          sw.checked ? "success" : "info"
        );
      });
    });
  }

  document.getElementById("btnAddVoucher")?.addEventListener("click", () => {
    app.openModal(
      "Tạo mã Voucher mới",
      `<form id="admin-voucher-form" class="d-flex flex-column gap-3">
        <div>
          <label class="form-label small fw-bold mb-1">Mã Voucher *</label>
          <div class="nx-input-box"><input id="vc-code" type="text" required placeholder="VD: SUMMER2025" class="text-uppercase font-monospace fw-bold" /></div>
        </div>
        <div>
          <label class="form-label small fw-bold mb-1">Mức giảm *</label>
          <div class="nx-input-box"><input id="vc-discount" type="text" required placeholder="VD: Giảm 1.500.000₫" /></div>
        </div>
        <div>
          <label class="form-label small fw-bold mb-1">Điều kiện áp dụng *</label>
          <div class="nx-input-box"><input id="vc-cond" type="text" required placeholder="VD: Đơn hàng từ 25.000.000₫" /></div>
        </div>
        <div class="d-flex justify-content-end gap-2 pt-1">
          <button type="button" onclick="NexusApp.closeModal()" class="btn btn-outline-secondary btn-sm rounded-3 fw-bold">Hủy</button>
          <button type="submit" class="btn btn-primary btn-sm rounded-3 fw-bold">Tạo Voucher</button>
        </div>
      </form>`
    );

    document.getElementById("admin-voucher-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = document.getElementById("vc-code").value.trim().toUpperCase();
      adminData.vouchers.unshift({
        code,
        discount: document.getElementById("vc-discount").value.trim(),
        condition: document.getElementById("vc-cond").value.trim(),
        used: 0,
        active: true
      });
      saveAdminData();
      renderVouchers();
      app.closeModal();
      app.toast(`Đã phát hành mã giảm giá ${code}!`, "success");
    });
  });

  document.getElementById("adminExportBtn")?.addEventListener("click", () => {
    app.toast("Đã xuất báo cáo tổng hợp doanh thu & tồn kho (Excel/PDF)!", "success");
  });

  // Initial Render
  renderChart("7d");
  renderProducts();
  renderOrders();
  renderCustomers();
  renderVouchers();
  syncKpis();
});
