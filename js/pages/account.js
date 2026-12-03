// NEXUS TECH — Account, Order Tracking, Order History & Address Book Interactivity
document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;

  // Wire buttons on Account / Order Tracking / Order History / Address Book pages
  document.querySelectorAll("main button, main a").forEach((el) => {
    const lower = (el.textContent || "").trim().toLowerCase();

    if (lower.includes("mua lại") || lower.includes("đặt lại")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        store.addToCart({
          name: "ASUS ROG Zephyrus G16 (2025)",
          price: 68990000,
          qty: 1
        });
        app.toast("Đã thêm sản phẩm vào giỏ hàng để mua lại!", "success");
        setTimeout(() => app.navigate("gio-hang"), 600);
      });
    } else if (lower.includes("thêm địa chỉ mới") || lower.includes("tạo địa chỉ")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        app.openModal(
          "Thêm địa chỉ nhận hàng mới",
          `
          <form id="nexus-add-address-form" class="vstack gap-3">
            <div>
              <label class="form-label small fw-semibold text-on-surface-variant mb-1">Họ và tên người nhận</label>
              <input id="addr-name" type="text" required placeholder="Nguyễn Minh Quân" class="form-control rounded-3" />
            </div>
            <div>
              <label class="form-label small fw-semibold text-on-surface-variant mb-1">Số điện thoại</label>
              <input id="addr-phone" type="tel" required placeholder="0909 123 456" class="form-control rounded-3" />
            </div>
            <div>
              <label class="form-label small fw-semibold text-on-surface-variant mb-1">Địa chỉ chi tiết</label>
              <input id="addr-detail" type="text" required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" class="form-control rounded-3" />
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
          </form>
        `
        );

        const form = document.getElementById("nexus-add-address-form");
        if (form) {
          form.addEventListener("submit", (ev) => {
            ev.preventDefault();
            const name = document.getElementById("addr-name").value.trim();
            const phone = document.getElementById("addr-phone").value.trim();
            const address = document.getElementById("addr-detail").value.trim();
            const isDefault = document.getElementById("addr-default").checked;
            store.addAddress({ name, phone, address, isDefault });
            app.closeModal();
            app.toast(`Đã thêm địa chỉ nhận hàng cho ${name}`, "success");
          });
        }
      });
    } else if (lower.includes("đặt làm mặc định") || lower.includes("thiết lập làm mặc định")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        app.toast("Đã cập nhật địa chỉ mặc định!", "success");
      });
    } else if (lower.includes("tra cứu ngay") || lower.includes("tìm đơn hàng")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const input = el.closest("form, div")?.querySelector("input");
        const code = input?.value.trim() || "#NX-20261202-8892";
        app.toast(`Đang hiển thị trạng thái đơn hàng ${code}`, "info");
      });
    } else if (lower.includes("xem tất cả đơn") || lower.includes("theo dõi đơn")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("tra-cuu-don-hang"));
      else el.addEventListener("click", () => app.navigate("tra-cuu-don-hang"));
    } else if (lower.includes("quản lý sổ địa chỉ")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("so-dia-chi"));
      else el.addEventListener("click", () => app.navigate("so-dia-chi"));
    }
  });
});
