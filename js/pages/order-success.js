// NEXUS TECH — Order Success Page Interactivity (extracted & enhanced from Stitch)

function copyOrderCode() {
  const codeEl = document.getElementById("order-code-text");
  const code = codeEl ? codeEl.innerText.trim() : "#NX-20261202-8892";
  const label = document.getElementById("copy-btn-label");
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code).catch(() => {});
  }
  if (label) {
    label.innerText = "Đã sao chép!";
    setTimeout(() => {
      label.innerText = "Sao chép";
    }, 2000);
  }
  window.NexusApp?.toast(`Đã sao chép mã đơn hàng ${code}`, "success");
}

function downloadInvoice() {
  const btnText = document.getElementById("pdf-btn-text");
  const codeEl = document.getElementById("order-code-text");
  const orderCode = (codeEl ? codeEl.innerText.trim() : "#NX-20261202-8892").replace(/^#/, "");
  if (!btnText) return;

  btnText.innerText = "Đang tải xuống hóa đơn...";
  setTimeout(() => {
    btnText.innerText = `Đã tải hóa đơn #${orderCode}.pdf`;
    window.NexusApp?.toast(`Đã xuất hóa đơn VAT điện tử #${orderCode}.pdf`, "success");
    setTimeout(() => {
      btnText.innerText = "Tải hóa đơn VAT điện tử (PDF)";
    }, 2500);
  }, 800);
}

document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const state = window.NexusStore?.getState();

  // Populate latest order code if user just completed checkout
  if (state && state.lastOrder) {
    const codeEl = document.getElementById("order-code-text");
    if (codeEl) {
      codeEl.textContent = "#" + state.lastOrder.code;
    }
  }

  // Wire CTA buttons on confirmation page
  document.querySelectorAll("main button, main a").forEach((el) => {
    const lower = (el.textContent || "").trim().toLowerCase();
    if (lower.includes("theo dõi đơn hàng") || lower.includes("tra cứu đơn hàng") || lower.includes("chi tiết đơn hàng")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("tra-cuu-don-hang"));
      else el.addEventListener("click", () => app.navigate("tra-cuu-don-hang"));
    } else if (lower.includes("tiếp tục mua sắm") || lower.includes("về trang chủ")) {
      if (el.tagName === "A") el.setAttribute("href", app.pageUrl("trang-chu"));
      else el.addEventListener("click", () => app.navigate("trang-chu"));
    }
  });
});
