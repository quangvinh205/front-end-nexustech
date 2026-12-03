// NEXUS TECH — Persistent State Store (localStorage)
(function (window) {
  const STORAGE_KEY = "nexus_tech_state_v1";

  const DEFAULT_STATE = {
    city: "Hồ Chí Minh",
    user: null, // { name, phone, email, tier }
    voucher: {
      code: "NEXUS500",
      discount: 500000,
      applied: false
    },
    cart: [
      {
        id: "asus-rog-zephyrus-g16",
        name: "ASUS ROG Zephyrus G16 (2025) Ultra 9 / RTX 4080",
        variant: "Eclipse Gray • 32GB RAM • 1TB SSD",
        price: 68990000,
        originalPrice: 74990000,
        qty: 1,
        selected: true
      },
      {
        id: "iphone-16-pro-max",
        name: "iPhone 16 Pro Max 256GB Chính Hãng VN/A",
        variant: "Titan Sa Mạc • 256GB",
        price: 32990000,
        originalPrice: 34990000,
        qty: 1,
        selected: true
      }
    ],
    shipping: {
      fullName: "Nguyễn Minh Quân",
      phone: "0909 123 456",
      email: "quan.nguyen@nexustech.vn",
      address: "128 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
      method: "express",
      fee: 0
    },
    paymentMethod: "vietqr",
    addresses: [
      {
        id: "addr-1",
        label: "Nhà riêng",
        name: "Nguyễn Minh Quân",
        phone: "0909 123 456",
        address: "128 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
        isDefault: true
      },
      {
        id: "addr-2",
        label: "Văn phòng",
        name: "Nguyễn Minh Quân",
        phone: "0909 123 456",
        address: "Tầng 12, Tòa nhà Bitexco, 2 Hải Triều, Quận 1, TP. Hồ Chí Minh",
        isDefault: false
      }
    ],
    orders: [
      {
        code: "NX-20261202-8892",
        date: "02/12/2026",
        status: "Đang giao hàng",
        total: 68990000,
        paymentMethod: "VietQR",
        items: [
          {
            name: "ASUS ROG Zephyrus G16 (2025) Ultra 9 / RTX 4080",
            qty: 1,
            price: 68990000
          }
        ]
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return Object.assign(clone(DEFAULT_STATE), parsed);
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
    window.dispatchEvent(new CustomEvent("nexus:state-changed", { detail: state }));
  }

  function formatVND(amount) {
    const num = Number(amount) || 0;
    return num.toLocaleString("vi-VN") + "₫";
  }

  function parseVND(text) {
    if (!text) return 0;
    const digits = String(text).replace(/[^\d]/g, "");
    return parseInt(digits, 10) || 0;
  }

  const NexusStore = {
    getState: loadState,

    setCity(city) {
      const state = loadState();
      state.city = city;
      saveState(state);
    },

    login(userInfo) {
      const state = loadState();
      state.user = Object.assign(
        { name: "Thành viên NEXUS", phone: "0909 123 456", email: "member@nexustech.vn", tier: "NEXUS VIP" },
        userInfo || {}
      );
      saveState(state);
      return state.user;
    },

    logout() {
      const state = loadState();
      state.user = null;
      saveState(state);
    },

    addToCart(product) {
      const state = loadState();
      const id = product.id || product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const existing = state.cart.find((item) => item.id === id);
      if (existing) {
        existing.qty += product.qty || 1;
        existing.selected = true;
      } else {
        state.cart.push({
          id,
          name: product.name || "Sản phẩm công nghệ NEXUS",
          variant: product.variant || "Chính hãng VN/A",
          price: product.price || 29990000,
          originalPrice: product.originalPrice || product.price || 32990000,
          qty: product.qty || 1,
          selected: true
        });
      }
      saveState(state);
      return state.cart;
    },

    updateCartQty(index, delta) {
      const state = loadState();
      if (!state.cart[index]) return state.cart;
      state.cart[index].qty = Math.max(1, state.cart[index].qty + delta);
      saveState(state);
      return state.cart;
    },

    removeCartItem(index) {
      const state = loadState();
      state.cart.splice(index, 1);
      saveState(state);
      return state.cart;
    },

    getCartCount() {
      const state = loadState();
      return state.cart.reduce((sum, item) => sum + (item.qty || 1), 0);
    },

    getCartTotals() {
      const state = loadState();
      const subtotal = state.cart
        .filter((i) => i.selected !== false)
        .reduce((sum, i) => sum + i.price * (i.qty || 1), 0);
      const discount = state.voucher && state.voucher.applied ? state.voucher.discount : 0;
      const shippingFee = state.shipping ? state.shipping.fee || 0 : 0;
      return {
        subtotal,
        discount,
        shippingFee,
        total: Math.max(0, subtotal - discount + shippingFee)
      };
    },

    applyVoucher(code) {
      const state = loadState();
      const normalized = String(code || "").trim().toUpperCase();
      const validCodes = {
        NEXUS500: 500000,
        TECH1000: 1000000,
        WELCOME500: 500000,
        AI2026: 750000,
        NEXUSTECH2024: 1000000,
        FREESHIP2025: 150000
      };
      if (validCodes[normalized]) {
        state.voucher = { code: normalized, discount: validCodes[normalized], applied: true };
        saveState(state);
        return { ok: true, discount: validCodes[normalized], code: normalized };
      }
      return { ok: false, message: "Mã giảm giá không hợp lệ. Thử: NEXUS500, TECH1000 hoặc NEXUSTECH2024" };
    },

    saveShipping(shippingData) {
      const state = loadState();
      state.shipping = Object.assign({}, state.shipping, shippingData);
      saveState(state);
    },

    setPaymentMethod(method) {
      const state = loadState();
      state.paymentMethod = method;
      saveState(state);
    },

    placeOrder() {
      const state = loadState();
      const totals = this.getCartTotals();
      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const code = `NX-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
      const order = {
        code,
        date: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
        status: "Đã xác nhận",
        total: totals.total || 68990000,
        paymentMethod: state.paymentMethod || "vietqr",
        shipping: state.shipping,
        items: state.cart.length ? clone(state.cart) : DEFAULT_STATE.orders[0].items
      };
      state.orders.unshift(order);
      state.lastOrder = order;
      state.cart = [];
      if (state.voucher) state.voucher.applied = false;
      saveState(state);
      return order;
    },

    addAddress(addr) {
      const state = loadState();
      if (addr.isDefault) {
        state.addresses.forEach((a) => (a.isDefault = false));
      }
      state.addresses.push(
        Object.assign({ id: "addr-" + Date.now(), label: "Địa chỉ mới", isDefault: false }, addr)
      );
      saveState(state);
      return state.addresses;
    },

    formatVND,
    parseVND
  };

  window.NexusStore = NexusStore;
})(window);
