// NEXUS TECH — Home Page Interactivity
document.addEventListener("DOMContentLoaded", () => {
  const app = window.NexusApp;
  const store = window.NexusStore;

  // Wire "Xem tất cả", "Khám phá ngay", "Mua ngay", and product cards on Home
  document.querySelectorAll("main a, main button").forEach((el) => {
    const txt = (el.textContent || "").trim().toLowerCase();
    const href = el.getAttribute("href");

    if (txt.includes("thêm vào giỏ")) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = el.closest("article, .group");
        const name = card?.querySelector("h3, h4")?.textContent.trim() || "Sản phẩm NEXUS TECH";
        const priceEl = card?.querySelector("[class*='price'], [class*='text-primary'], [class*='text-secondary']");
        const price = store.parseVND(priceEl?.textContent) || 29990000;
        store.addToCart({ name, price });
        app.toast(`Đã thêm "${name}" vào giỏ hàng`, "success");
      });
      return;
    }

    if (txt.includes("mua ngay") || txt.includes("đặt trước") || txt.includes("xem chi tiết")) {
      if (el.tagName === "A") {
        el.setAttribute("href", app.pageUrl("chi-tiet-san-pham"));
      } else {
        el.addEventListener("click", (e) => {
          e.preventDefault();
          app.navigate("chi-tiet-san-pham");
        });
      }
      return;
    }

    if (txt.includes("xem tất cả") || txt.includes("khám phá")) {
      if (el.tagName === "A") {
        el.setAttribute("href", app.pageUrl("danh-muc-san-pham"));
      } else {
        el.addEventListener("click", (e) => {
          e.preventDefault();
          app.navigate("danh-muc-san-pham");
        });
      }
      return;
    }

    if (el.tagName === "A" && (!href || href === "#")) {
      if (el.querySelector("h3, h4, img")) {
        el.setAttribute("href", app.pageUrl("chi-tiet-san-pham"));
      } else {
        el.setAttribute("href", app.pageUrl("danh-muc-san-pham"));
      }
    }
  });

  // Make product cards clickable to product detail
  document.querySelectorAll("main article, main .group").forEach((card) => {
    if (card.querySelector("img") && card.querySelector("h3, h4")) {
      card.style.cursor = "pointer";
      card.addEventListener("click", (e) => {
        if (e.target.closest("button, a")) return;
        app.navigate("chi-tiet-san-pham");
      });
    }
  });

  // Interactive AI PC Builder Widget on Home
  const budgetRange = document.getElementById("ai-budget-range");
  const budgetValue = document.getElementById("ai-budget-value");
  const purposeBtns = document.querySelectorAll(".ai-purpose-btn");

  const PRESETS = {
    gaming: {
      name: "NEXUS AI-Rig Pro X",
      score: "Điểm số: 9.8/10",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCW8PNULWaP7tcBzvcdqc1aIHoUq68hFR9jaWjUdtEsXXHTvCIkxBXLCm8lWcweCPo1iSOmTv-BEofsZdr1pvdJiwpoROnDJmdUcgE8dV1UHsdk8Lemf6A0FNK6f7yAVJdMeGBGAqnPOAOpr7aBHOYDdbfhAMllCrZB54qIj2Enogf2HXNhsBpS_vNP5GwrxSt66bSTKJC4MkEm2QrzJJ4P6hXjtwzxVrPqzznF4A",
      cpu: "Intel Core i7-14700K (20 Cores)",
      gpu: "MSI RTX 4070 Ti Super 16GB",
      ram: "Corsair Vengeance 32GB DDR5 6000MHz",
      ssd: "Samsung 990 Pro 1TB PCIe 4.0",
      psu: "Corsair RM850e 850W Gold ATX 3.0",
      bottleneck: "Nghẽn cổ chai: 0.8% (Tuyệt vời)"
    },
    render: {
      name: "NEXUS Creator Studio 3D",
      score: "Điểm số: 9.9/10",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAdAknx8tnv_OnL2Eke6mF03_pC2G_NGD4O3FSbkhSN5Enc8ajjGb25vBetAYgYanLgJHeApY53nqYY2bvToOnGQ2DA0zYmhYd2wtnQitakJQchSFHTKuubOaGBklLpf8IhAXTXVKx_zolsxEwaQEUWUOXXZUT6jceRhu2k-28Y5aMxKJNDtWKaRMiMDaY5Ew6wMBoyEadgBYAU1mwLhwFXvLA_aBHlYIJxgWsnaQ",
      cpu: "AMD Ryzen 9 9950X (16 Cores)",
      gpu: "ASUS ProArt RTX 4080 Super 16GB",
      ram: "G.Skill Trident Z5 64GB DDR5 6400MHz",
      ssd: "WD Black SN850X 2TB NVMe Gen4",
      psu: "Seasonic Vertex GX-1000W ATX 3.0",
      bottleneck: "Nghẽn cổ chai: 0.5% (Tối ưu Render)"
    },
    ai: {
      name: "NEXUS DeepLearn Tensor",
      score: "Điểm số: 10/10",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAoF1oQfF5wW0ZLXcvIrNcAwb14esavo4ymDqUY5lzHDRRAl5Yy4j5N7G2kJ9GUshGgQ8liZ4sLQrFwA6WaZ86slqSGTSx6ZznKN4ws-PCFIQ2DY-7Km9euuPeTfLHRwb3yWnuXNiHQaduMS5rRkDro_dXSQV-68fvKNVbw-Q1UBMifCC59ry2uXUCv2w4LLPQq8AHAw4smHNmr_opwhhli7SFjgMeQaBKO6BCwmg",
      cpu: "Intel Core Ultra 9 285K (24 Cores)",
      gpu: "ROG Strix RTX 4090 OC 24GB",
      ram: "Corsair Dominator 96GB DDR5 6000MHz",
      ssd: "Samsung 990 Pro 4TB PCIe 4.0",
      psu: "ASUS ROG Thor 1200W Platinum II",
      bottleneck: "Nghẽn cổ chai: 0.3% (Chuẩn AI Lab)"
    },
    office: {
      name: "NEXUS Silent Pro Compact",
      score: "Điểm số: 9.6/10",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuASfaTRMe3w_UsBADVh12UXA0HOeyVBMHOzqwZ-MImXaJyqvbkpwSUVmviNuuw9KLKQ3nxPTgsE62l99_emnP5boqp4u3sJQ5kn7hw0EUHvDdU_BwDWiJ-ELHTcVcZuOjE8Iyc2O3rKMch99NY8vHemKTUNZh_IbooEiVOXlQezxXOR5FiyGKstB_HC5m9qNbhn2rh-A6jbkuvSM4Sub2uTr6HmlabCyImEKx13cA",
      cpu: "Intel Core Ultra 5 245K (14 Cores)",
      gpu: "Intel Arc Integrated / RTX 4060 8GB",
      ram: "Kingston Fury Beast 32GB DDR5",
      ssd: "Samsung 990 Evo 1TB NVMe",
      psu: "Cooler Master MWE 650W Gold",
      bottleneck: "Nghẽn cổ chai: 0.9% (Siêu êm ái)"
    }
  };

  function applyRigPreset(key, budgetMillions) {
    const p = PRESETS[key] || PRESETS.gaming;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const imgEl = document.getElementById("ai-rig-img");
    if (imgEl && p.img) {
      imgEl.src = p.img;
      imgEl.alt = p.name;
    }
    set("ai-rig-name", p.name);
    set("ai-rig-score", p.score);
    set("ai-rig-cpu", budgetMillions >= 90 ? "Intel Core Ultra 9 285K (24 Cores)" : p.cpu);
    set("ai-rig-gpu", budgetMillions >= 90 ? "NVIDIA RTX 4090 24GB Flagship" : budgetMillions <= 25 ? "NVIDIA RTX 4060 8GB" : p.gpu);
    set("ai-rig-ram", budgetMillions >= 80 ? "64GB DDR5 6400MHz Dual-Channel" : p.ram);
    set("ai-rig-ssd", budgetMillions >= 80 ? "Samsung 990 Pro 2TB PCIe 4.0" : p.ssd);
    set("ai-rig-psu", budgetMillions >= 90 ? "1000W 80+ Platinum ATX 3.0" : p.psu);
    set("ai-rig-bottleneck", p.bottleneck);
  }

  let currentPurpose = "gaming";

  purposeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentPurpose = btn.getAttribute("data-purpose") || "gaming";
      purposeBtns.forEach((b) => {
        b.classList.remove("bg-primary", "fw-bold", "shadow-sm");
        b.classList.add("bg-white-soft", "border", "border-white", "border-opacity-25", "fw-medium");
      });
      btn.classList.add("bg-primary", "fw-bold", "shadow-sm");
      btn.classList.remove("bg-white-soft", "border", "border-white", "border-opacity-25", "fw-medium");
      const m = Number(budgetRange?.value || 45);
      applyRigPreset(currentPurpose, m);
    });
  });

  if (budgetRange && budgetValue) {
    budgetRange.addEventListener("input", () => {
      const m = Number(budgetRange.value);
      budgetValue.textContent = (m * 1000000).toLocaleString("vi-VN") + "₫";
      applyRigPreset(currentPurpose, m);
    });
  }
});
