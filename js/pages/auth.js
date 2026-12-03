// NEXUS TECH — Login, Register & Logout Session Controller (Bootstrap 5 + WCAG 2.2 AA)
let currentMode = "login";
let isOtpMode = false;

function showAuthError(message) {
  const alertEl = document.getElementById("authErrorAlert");
  const textEl = document.getElementById("authErrorText");
  if (!alertEl || !textEl) return;
  if (!message) {
    alertEl.classList.add("d-none");
    alertEl.classList.remove("d-flex");
    textEl.textContent = "";
    return;
  }
  textEl.textContent = message;
  alertEl.classList.remove("d-none");
  alertEl.classList.add("d-flex");
}

function getInitials(name) {
  const parts = String(name || "NT").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

function renderAuthState() {
  const user = window.NexusStore?.getState().user;
  const sessionPanel = document.getElementById("activeSessionPanel");
  const formPanel = document.getElementById("authFormPanel");
  const params = new URLSearchParams(window.location.search);
  const logoutBanner = document.getElementById("logoutSuccessBanner");
  const checkoutBanner = document.getElementById("checkoutRedirectBanner");

  if (logoutBanner) {
    const justLoggedOut = params.get("logged_out") === "1";
    logoutBanner.classList.toggle("d-none", !justLoggedOut);
    logoutBanner.classList.toggle("d-flex", justLoggedOut);
  }

  if (checkoutBanner) {
    const fromCheckout = Boolean(params.get("next")) && !user;
    checkoutBanner.classList.toggle("d-none", !fromCheckout);
    checkoutBanner.classList.toggle("d-flex", fromCheckout);
  }

  if (user && sessionPanel && formPanel) {
    sessionPanel.classList.remove("d-none");
    formPanel.classList.add("d-none");
    const avatar = document.getElementById("sessionAvatar");
    const heading = document.getElementById("activeSessionHeading");
    const contact = document.getElementById("sessionContact");
    const tier = document.getElementById("sessionTier");
    if (avatar) avatar.textContent = getInitials(user.name);
    if (heading) heading.textContent = user.name || "Thành viên NEXUS";
    if (contact) contact.textContent = [user.email, user.phone].filter(Boolean).join(" • ");
    if (tier) tier.textContent = user.tier || "NEXUS VIP";
  } else if (sessionPanel && formPanel) {
    sessionPanel.classList.add("d-none");
    formPanel.classList.remove("d-none");
  }
}

function switchAuthTab(mode) {
  currentMode = mode;
  showAuthError("");

  const tabLoginBtn = document.getElementById("tabLoginBtn");
  const tabRegisterBtn = document.getElementById("tabRegisterBtn");
  const regFields = document.getElementById("registerExtraFields");
  const btnSubmitText = document.getElementById("btnSubmitText");
  const bottomSwitchPrompt = document.getElementById("bottomSwitchPrompt");
  const otpToggleBtn = document.getElementById("otpToggleBtn");
  const heading = document.getElementById("authFormHeading");
  const subtitle = document.getElementById("authFormSubtitle");
  const pwdInput = document.getElementById("userPassword");

  if (!tabLoginBtn || !tabRegisterBtn) return;

  const activeCls = "px-3 py-1 rounded-2 nx-label-md fw-semibold bg-surface-lowest text-primary shadow-sm nx-transition";
  const idleCls = "px-3 py-1 rounded-2 nx-label-md fw-medium text-on-surface-variant nx-transition";

  if (mode === "login") {
    tabLoginBtn.className = activeCls;
    tabLoginBtn.setAttribute("aria-selected", "true");
    tabRegisterBtn.className = idleCls;
    tabRegisterBtn.setAttribute("aria-selected", "false");
    if (regFields) regFields.classList.add("d-none");
    if (heading) heading.textContent = "Đăng nhập";
    if (btnSubmitText) btnSubmitText.textContent = isOtpMode ? "Xác nhận mã OTP" : "Đăng nhập";
    if (otpToggleBtn) otpToggleBtn.classList.remove("d-none");
    if (pwdInput) pwdInput.setAttribute("autocomplete", "current-password");
  } else {
    tabRegisterBtn.className = activeCls;
    tabRegisterBtn.setAttribute("aria-selected", "true");
    tabLoginBtn.className = idleCls;
    tabLoginBtn.setAttribute("aria-selected", "false");
    if (regFields) regFields.classList.remove("d-none");
    if (heading) heading.textContent = "Tạo tài khoản";
    if (btnSubmitText) btnSubmitText.textContent = "Tạo tài khoản";
    if (isOtpMode) toggleOtpMode();
    if (otpToggleBtn) otpToggleBtn.classList.add("d-none");
    if (pwdInput) pwdInput.setAttribute("autocomplete", "new-password");
  }
}

function toggleOtpMode() {
  isOtpMode = !isOtpMode;
  showAuthError("");
  const pwdGroup = document.getElementById("passwordFieldGroup");
  const otpGroup = document.getElementById("otpFieldGroup");
  const label = document.getElementById("otpToggleLabel");
  const btnText = document.getElementById("btnSubmitText");

  if (isOtpMode) {
    if (pwdGroup) pwdGroup.classList.add("d-none");
    if (otpGroup) otpGroup.classList.remove("d-none");
    if (label) label.textContent = "Dùng mật khẩu";
    if (btnText) btnText.textContent = "Xác nhận mã OTP";
  } else {
    if (pwdGroup) pwdGroup.classList.remove("d-none");
    if (otpGroup) otpGroup.classList.add("d-none");
    if (label) label.textContent = "Dùng mã OTP";
    if (btnText) btnText.textContent = "Đăng nhập";
  }
}

function togglePasswordVisibility() {
  const input = document.getElementById("userPassword");
  const icon = document.getElementById("pwdEyeIcon");
  const toggleBtn = document.getElementById("pwdToggleBtn");
  if (!input || !icon) return;
  const showing = input.type === "password";
  input.type = showing ? "text" : "password";
  icon.textContent = showing ? "visibility_off" : "visibility";
  if (toggleBtn) toggleBtn.setAttribute("aria-pressed", showing ? "true" : "false");
}

function sendOtpCode() {
  const btn = document.getElementById("sendOtpBtn");
  if (!btn) return;
  btn.disabled = true;
  let seconds = 30;
  btn.textContent = `Gửi lại (${seconds}s)`;
  window.NexusApp?.toast("Đã gửi mã OTP 6 số đến điện thoại của bạn (Demo: 123456)", "info");
  const timer = setInterval(() => {
    seconds--;
    if (seconds <= 0) {
      clearInterval(timer);
      btn.disabled = false;
      btn.textContent = "Gửi mã OTP";
    } else {
      btn.textContent = `Gửi lại (${seconds}s)`;
    }
  }, 1000);
}

function handleLogoutAction() {
  window.NexusStore.logout();
  window.NexusApp.toast("Đã đăng xuất an toàn khỏi tài khoản NEXUS TECH", "info");
  const logoutBanner = document.getElementById("logoutSuccessBanner");
  renderAuthState();
  if (logoutBanner) {
    logoutBanner.classList.remove("d-none");
    logoutBanner.classList.add("d-flex");
  }
  switchAuthTab("login");
}

function handleAuthSubmit(e) {
  if (e) e.preventDefault();
  showAuthError("");

  const btn = document.getElementById("mainSubmitBtn");
  if (!btn) return;

  const nameInput = document.getElementById("regFullName");
  const contactInput = document.getElementById("userIdentifier");
  const pwdInput = document.getElementById("userPassword");
  const otpInput = document.getElementById("otpCodeInput");

  const nameVal = nameInput?.value.trim() || "";
  const contactVal = contactInput?.value.trim() || "";
  const pwdVal = pwdInput?.value || "";
  const otpVal = otpInput?.value.trim() || "";

  if (currentMode === "register" && nameVal.length < 2) {
    showAuthError("Vui lòng nhập họ và tên đầy đủ (tối thiểu 2 ký tự).");
    nameInput?.focus();
    return;
  }

  if (!contactVal) {
    showAuthError("Vui lòng nhập Email hoặc Số điện thoại của bạn.");
    contactInput?.focus();
    return;
  }

  if (isOtpMode) {
    if (otpVal.length < 4) {
      showAuthError("Vui lòng nhập mã OTP đã gửi (Demo: 123456).");
      otpInput?.focus();
      return;
    }
  } else if (pwdVal.length < 6) {
    showAuthError("Mật khẩu phải có ít nhất 6 ký tự.");
    pwdInput?.focus();
    return;
  }

  const displayName = nameVal || (contactVal.includes("@") ? contactVal.split("@")[0] : "Nguyễn Minh Quân");

  btn.disabled = true;
  btn.innerHTML =
    '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span><span>ĐANG XÁC THỰC...</span>';

  setTimeout(() => {
    window.NexusStore.login({
      name: displayName,
      email: contactVal.includes("@") ? contactVal : "quan.nguyen@nexustech.vn",
      phone: contactVal.includes("@") ? "0909 123 456" : contactVal,
      tier: "NEXUS VIP"
    });
    if (currentMode === "register") {
      window.NexusStore.applyVoucher("WELCOME500");
    }

    btn.disabled = false;
    btn.classList.remove("btn-primary");
    btn.classList.add("btn-success");
    btn.innerHTML =
      '<span class="material-symbols-outlined nx-icon-20">check_circle</span><span>' +
      (currentMode === "register" ? "ĐĂNG KÝ THÀNH CÔNG!" : "ĐĂNG NHẬP THÀNH CÔNG!") +
      "</span>";

    window.NexusApp.toast(
      currentMode === "register"
        ? "Tạo tài khoản thành công! Đã tặng voucher 500.000₫."
        : `Chào mừng ${displayName} quay trở lại NEXUS TECH!`,
      "success"
    );

    setTimeout(() => {
      const next = new URLSearchParams(window.location.search).get("next");
      window.NexusApp.navigate(next || "tai-khoan");
    }, 750);
  }, 550);
}

document.addEventListener("DOMContentLoaded", () => {
  renderAuthState();

  // Social SSO buttons
  document.querySelectorAll("[data-sso]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const provider = btn.getAttribute("data-sso");
      window.NexusStore.login({
        name: "Nguyễn Minh Quân",
        email: "quan.nguyen@gmail.com",
        phone: "0909 123 456",
        tier: "NEXUS VIP"
      });
      window.NexusApp.toast(`Đăng nhập nhanh qua ${provider} thành công!`, "success");
      const next = new URLSearchParams(window.location.search).get("next");
      setTimeout(() => window.NexusApp.navigate(next || "tai-khoan"), 600);
    });
  });
});
