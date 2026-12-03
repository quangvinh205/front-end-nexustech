// NEXUS TECH — Account, Order Tracking, Order History & Address Book Interactivity
document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;

  // Sync logged-in user profile into Account dashboard if present
  const state = store?.getState();
  if (state && state.user) {
    const nameEl = document.getElementById("acc-user-name");
    const emailEl = document.getElementById("acc-user-email");
    const welcomeEl = document.getElementById("acc-welcome-name");
    if (nameEl && state.user.name) nameEl.textContent = state.user.name;
    if (emailEl && state.user.email) emailEl.textContent = state.user.email;
    if (welcomeEl && state.user.name) welcomeEl.textContent = state.user.name;
  }

  // Sync latest order code on Order Tracking page
  if (state && state.lastOrder && state.lastOrder.code) {
    const trackCode = document.getElementById("tracking-active-code");
    if (trackCode) trackCode.textContent = "#" + state.lastOrder.code;
  }

  // Order Status Filter Tabs (order-tracking.html)
  const statusTabs = document.querySelectorAll("#orderStatusTabs .order-tab-btn");
  statusTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      statusTabs.forEach((t) => {
        t.classList.remove("active", "bg-primary", "text-on-primary", "fw-bold", "shadow-sm");
        t.classList.add("bg-surface-low", "text-on-surface-variant");
      });
      tab.classList.add("active", "bg-primary", "text-on-primary", "fw-bold", "shadow-sm");
      tab.classList.remove("bg-surface-low", "text-on-surface-variant");
      app.toast(`Đang lọc đơn hàng: ${tab.textContent.replace(/\s+/g, " ").trim()}`, "info");
    });
  });

  // Order Search Input Enter key (order-tracking.html)
  const orderSearch = document.getElementById("orderSearchInput");
  if (orderSearch) {
    orderSearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && orderSearch.value.trim()) {
        app.toast(`Đang tìm đơn hàng "${orderSearch.value.trim()}"...`, "info");
      }
    });
  }

  // Order History live search & filter (order-history.html)
  const historySearch = document.getElementById("historySearchInput");
  const historyTime = document.getElementById("historyTimeFilter");
  const historyCat = document.getElementById("historyCatFilter");
  function filterHistoryOrders() {
    const q = (historySearch?.value || "").trim().toLowerCase();
    const cards = document.querySelectorAll("main article");
    let shown = 0;
    cards.forEach((card) => {
      const match = !q || card.textContent.toLowerCase().includes(q);
      card.classList.toggle("d-none", !match);
      if (match) shown++;
    });
    if (q && shown === 0) app.toast(`Không tìm thấy đơn hàng khớp "${historySearch.value.trim()}"`, "info");
  }
  if (historySearch) historySearch.addEventListener("input", filterHistoryOrders);
  if (historyTime) historyTime.addEventListener("change", () => app.toast(`Đã lọc theo: ${historyTime.value}`, "info"));
  if (historyCat) historyCat.addEventListener("change", () => app.toast(`Đã lọc ngành hàng: ${historyCat.value}`, "info"));

  // Quick Voucher Apply buttons on Account
  document.querySelectorAll("[data-voucher-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.getAttribute("data-voucher-code");
      const res = store.applyVoucher(code);
      if (res.ok) {
        app.toast(`Đã lưu & áp dụng mã ${code} vào giỏ hàng!`, "success");
      } else {
        app.toast(`Đã sao chép mã ${code} sẵn sàng cho đơn hàng tiếp theo`, "info");
      }
    });
  });

  // Wire buttons on Account / Order Tracking / Order History / Address Book pages
  document.querySelectorAll("main button, main a").forEach((el) => {
    const lower = (el.textContent || "").trim().toLowerCase();

    if (lower.includes("mua lại") || lower.includes("đặt lại")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        store.addToCart({
          name: "ASUS ROG Zephyrus G16 (2025)",
          price: 74990000,
          qty: 1
        });
        app.toast("Đã thêm sản phẩm vào giỏ hàng để mua lại!", "success");
        setTimeout(() => app.navigate("gio-hang"), 600);
      });
    } else if (lower.includes("chỉnh sửa hồ sơ")) {
      el.addEventListener("click", () => {
        const curUser = store.getState().user || { name: "Trần Hoàng Nam", email: "nam.tran@nexustech.vn" };
        app.openModal(
          "Chỉnh sửa hồ sơ cá nhân",
          `<form id="nexus-edit-profile-form" class="d-flex flex-column gap-3">
            <div>
              <label class="form-label small fw-bold mb-1">Họ và tên</label>
              <div class="nx-input-box"><input id="prof-name" type="text" required value="${curUser.name || ""}" /></div>
            </div>
            <div>
              <label class="form-label small fw-bold mb-1">Email</label>
              <div class="nx-input-box"><input id="prof-email" type="email" required value="${curUser.email || ""}" /></div>
            </div>
            <div class="d-flex justify-content-end gap-2 pt-1">
              <button type="button" onclick="NexusApp.closeModal()" class="btn btn-outline-secondary btn-sm rounded-3 fw-bold">Hủy</button>
              <button type="submit" class="btn btn-primary btn-sm rounded-3 fw-bold">Lưu thay đổi</button>
            </div>
          </form>`
        );
        document.getElementById("nexus-edit-profile-form")?.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const newName = document.getElementById("prof-name").value.trim();
          const newEmail = document.getElementById("prof-email").value.trim();
          store.login({ name: newName, email: newEmail });
          const nameEl = document.getElementById("acc-user-name");
          const emailEl = document.getElementById("acc-user-email");
          const welcomeEl = document.getElementById("acc-welcome-name");
          if (nameEl) nameEl.textContent = newName;
          if (emailEl) emailEl.textContent = newEmail;
          if (welcomeEl) welcomeEl.textContent = newName;
          app.closeModal();
          app.toast("Đã cập nhật thông tin hồ sơ thành công!", "success");
        });
      });
    } else if (lower === "cài đặt") {
      el.addEventListener("click", () => {
        app.openModal(
          "Cài đặt tài khoản & Bảo mật",
          `<div class="d-flex flex-column gap-3 small">
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3 bg-surface-low">
              <div><strong class="d-block">Xác thực 2 lớp (Smart OTP)</strong><span class="text-outline">Bảo vệ khi thanh toán đơn hàng giá trị cao</span></div>
              <div class="form-check form-switch m-0"><input class="form-check-input" type="checkbox" checked></div>
            </div>
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3 bg-surface-low">
              <div><strong class="d-block">Thông báo ưu đãi Flash Sale</strong><span class="text-outline">Nhận mã giảm giá độc quyền VIP Elite</span></div>
              <div class="form-check form-switch m-0"><input class="form-check-input" type="checkbox" checked></div>
            </div>
          </div>`
        );
      });
    } else if (lower.includes("đổi quà") || lower.includes("xem tất cả (5)")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        app.openVoucherModal();
      });
    } else if (lower.includes("kích hoạt e-warranty")) {
      el.addEventListener("click", () => {
        app.openModal(
          "Kích hoạt bảo hành điện tử e-Warranty",
          `<form id="nexus-ewarranty-form" class="d-flex flex-column gap-3">
            <div>
              <label class="form-label small fw-bold mb-1">Số Serial / IMEI thiết bị</label>
              <div class="nx-input-box"><input id="ew-serial" type="text" required placeholder="VD: ROG-25G16-99202" /></div>
            </div>
            <button type="submit" class="btn btn-primary rounded-3 fw-bold">Kích hoạt ngay</button>
          </form>`
        );
        document.getElementById("nexus-ewarranty-form")?.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const serial = document.getElementById("ew-serial").value.trim().toUpperCase();
          app.closeModal();
          app.toast(`Đã kích hoạt e-Warranty 24 tháng cho thiết bị ${serial}!`, "success");
        });
      });
    } else if (lower.includes("vị trí tài xế") || lower.includes("xem lộ trình") || lower.includes("chi tiết đơn hàng")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        app.navigate("tra-cuu-don-hang");
      });
    } else if (lower.includes("thêm địa chỉ mới") || lower.includes("tạo địa chỉ")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        app.openModal(
          "Thêm địa chỉ nhận hàng mới",
          `<form id="nexus-add-address-form" class="d-flex flex-column gap-3">
            <div>
              <label class="form-label small fw-semibold text-on-surface-variant mb-1">Họ và tên người nhận</label>
              <div class="nx-input-box"><input id="addr-name" type="text" required placeholder="Nguyễn Minh Quân" /></div>
            </div>
            <div>
              <label class="form-label small fw-semibold text-on-surface-variant mb-1">Số điện thoại</label>
              <div class="nx-input-box"><input id="addr-phone" type="tel" required placeholder="0909 123 456" /></div>
            </div>
            <div>
              <label class="form-label small fw-semibold text-on-surface-variant mb-1">Địa chỉ chi tiết</label>
              <div class="nx-input-box"><input id="addr-detail" type="text" required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" /></div>
            </div>
            <div class="form-check">
              <input id="addr-default" type="checkbox" class="form-check-input" />
              <label class="form-check-label small fw-medium text-on-surface" for="addr-default">
                Đặt làm địa chỉ mặc định
              </label>
            </div>
            <div class="d-flex justify-content-end gap-2 pt-2">
              <button type="button" onclick="NexusApp.closeModal()" class="btn btn-outline-secondary btn-sm rounded-3 fw-bold">Hủy</button>
              <button type="submit" class="btn btn-primary btn-sm rounded-3 fw-bold">Lưu địa chỉ</button>
            </div>
          </form>`
        );

        document.getElementById("nexus-add-address-form")?.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const name = document.getElementById("addr-name").value.trim();
          const phone = document.getElementById("addr-phone").value.trim();
          const address = document.getElementById("addr-detail").value.trim();
          const isDefault = document.getElementById("addr-default").checked;
          store.addAddress({ name, phone, address, isDefault });
          app.closeModal();
          app.toast(`Đã thêm địa chỉ nhận hàng cho ${name}`, "success");
        });
      });
    } else if (lower.includes("xuất báo cáo chi tiêu")) {
      el.addEventListener("click", () => {
        app.toast("Đang xuất báo cáo chi tiêu PDF (2024–2025)...", "success");
      });
    } else if (lower.includes("tra cứu chính sách bảo hành") || lower.includes("yêu cầu đổi trả")) {
      el.addEventListener("click", () => {
        app.toast("Đã mở trung tâm hỗ trợ Đổi trả 30 ngày & Bảo hành VIP 1:1", "info");
      });
    } else if (lower === "xóa" || el.getAttribute("title") === "Xóa địa chỉ") {
      el.addEventListener("click", () => {
        const card = el.closest("article");
        if (card) {
          card.remove();
          app.toast("Đã xóa địa chỉ khỏi sổ địa chỉ nhận hàng", "info");
        }
      });
    } else if (lower === "chỉnh sửa" || el.getAttribute("title") === "Chỉnh sửa") {
      el.addEventListener("click", () => {
        app.toast("Đã mở form chỉnh sửa địa chỉ giao hàng", "info");
      });
    } else if (lower.includes("đặt làm mặc định") || lower.includes("thiết lập làm mặc định")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const card = el.closest("article");
        if (card) {
          document.querySelectorAll("main article").forEach((a) => a.classList.remove("nx-option-card", "active"));
          card.classList.add("nx-option-card", "active");
        }
        app.toast("Đã cập nhật địa chỉ mặc định!", "success");
      });
    } else if (lower.includes("tra cứu ngay") || lower.includes("tìm đơn hàng")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const input = el.closest("form, div")?.querySelector("input");
        const code = input?.value.trim() || "#NX-20250418-8892";
        app.toast(`Đang hiển thị trạng thái đơn hàng ${code}`, "info");
      });
    } else if (lower.includes("xem tất cả đơn") || lower.includes("theo dõi đơn")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("tra-cuu-don-hang"));
      else el.addEventListener("click", () => app.navigate("tra-cuu-don-hang"));
    } else if (lower.includes("nhắn tin")) {
      el.addEventListener("click", () => {
        app.toast("Đã mở kênh chat trực tiếp với tài xế Nguyễn Văn Tuấn!", "info");
      });
    } else if (lower.includes("tải hóa đơn vat")) {
      el.addEventListener("click", () => {
        app.toast("Đang tải xuống hóa đơn VAT điện tử (PDF)...", "success");
      });
    } else if (lower.includes("yêu cầu hỗ trợ giao") || lower.includes("yêu cầu bảo hành")) {
      el.addEventListener("click", () => {
        app.toast("Đã gửi yêu cầu tới tổng đài hỗ trợ ưu tiên 1800 6868!", "success");
      });
    } else if (lower.includes("viết đánh giá")) {
      el.addEventListener("click", () => {
        app.toast("Cảm ơn bạn! Đang mở khung đánh giá sản phẩm...", "info");
      });
    } else if (lower.includes("quản lý sổ địa chỉ")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("so-dia-chi"));
      else el.addEventListener("click", () => app.navigate("so-dia-chi"));
    }
  });
});
