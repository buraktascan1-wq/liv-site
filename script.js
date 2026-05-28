/* LIV — Lady In Vogue | Site JS */

const WHATSAPP_NUMBER = "905000000000"; // Buraya kendi numaranı yaz: 90 ile başlasın, + koyma.

const productsGrid = document.getElementById("productsGrid");
const productsFilter = document.getElementById("productsFilter");
let allProducts = [];
let activeFilter = "all";

document.addEventListener("DOMContentLoaded", () => {
  hideLoader();
  initHeader();
  initCursor();
  initReveal();
  initHeroParallax();
  initCategoryFilters();
  loadProducts();
});

function hideLoader() {
  const loader = document.getElementById("pageLoader");
  window.addEventListener("load", () => {
    setTimeout(() => loader?.classList.add("hidden"), 500);
  });
  setTimeout(() => loader?.classList.add("hidden"), 2200);
}

function initHeader() {
  const header = document.getElementById("header");
  const hamburger = document.getElementById("hamburger");

  const onScroll = () => {
    if (window.scrollY > 40) header?.classList.add("scrolled");
    else header?.classList.remove("scrolled");
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  hamburger?.addEventListener("click", () => {
    alert("Mobil menü istersen bir sonraki adımda açılır menü olarak ekleyebiliriz.");
  });
}

function initCursor() {
  const cursor = document.querySelector(".cursor");
  const follower = document.querySelector(".cursor-follower");
  if (!cursor || !follower || window.matchMedia("(hover: none)").matches) return;

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
  });

  function animateFollower() {
    followerX += (mouseX - followerX) * 0.16;
    followerY += (mouseY - followerY) * 0.16;
    follower.style.left = followerX + "px";
    follower.style.top = followerY + "px";
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  document.addEventListener("mouseover", (e) => {
    if (e.target.closest("a, button, .product-card, .category-card")) {
      cursor.classList.add("hover");
      follower.classList.add("hover");
    }
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest("a, button, .product-card, .category-card")) {
      cursor.classList.remove("hover");
      follower.classList.remove("hover");
    }
  });
}

function initReveal() {
  const revealEls = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));
}

function initHeroParallax() {
  const bg = document.querySelector(".hero-parallax-bg");
  const content = document.querySelector(".hero-content");
  const layers = document.querySelectorAll(".hero-depth-layer");

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (bg) bg.style.transform = `translateY(${y * 0.12}px) scale(1.03)`;
    if (content) content.style.transform = `translateY(${y * 0.05}px)`;
    layers.forEach((layer, index) => {
      const speed = (index + 1) * 0.035;
      layer.style.transform = `translateY(${y * speed}px)`;
    });
  }, { passive: true });
}

async function loadProducts() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error("products.json okunamadı");
    allProducts = await response.json();

    buildFilters(allProducts);
    renderProducts(allProducts);
  } catch (error) {
    productsGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem;">
        <h3>Ürünler yüklenemedi.</h3>
        <p>Bilgisayarda çift tıklayınca JSON bazen görünmez. Netlify/Vercel'e yükleyince çalışır.</p>
      </div>
    `;
    console.error(error);
  }
}

function buildFilters(products) {
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

  productsFilter.innerHTML = `<button class="filter-btn active" data-filter="all">Tümü</button>`;
  categories.forEach(category => {
    const btn = document.createElement("button");
    btn.className = "filter-btn";
    btn.dataset.filter = category;
    btn.textContent = category;
    productsFilter.appendChild(btn);
  });

  productsFilter.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      productsFilter.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      activeFilter = btn.dataset.filter;
      const filtered = activeFilter === "all"
        ? allProducts
        : allProducts.filter(p => p.category === activeFilter);

      renderProducts(filtered);
    });
  });
}

function initCategoryFilters() {
  document.querySelectorAll(".category-card[data-filter]").forEach(card => {
    card.addEventListener("click", () => {
      const filter = card.dataset.filter;
      document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });

      setTimeout(() => {
        const btn = [...document.querySelectorAll(".filter-btn")].find(b => b.dataset.filter === filter);
        btn?.click();
      }, 450);
    });
  });
}

function renderProducts(products) {
  if (!products.length) {
    productsGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;">Bu kategoride ürün yok.</div>`;
    return;
  }

  productsGrid.innerHTML = products.map(product => productCardHTML(product)).join("");
  initProductTilt();
}

function productCardHTML(product) {
  const price = formatPrice(product.price, product.currency);
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const badge = product.badge ? `<div class="product-badge">${escapeHTML(product.badge)}</div>` : "";
  const message = encodeURIComponent(`Merhaba, ${product.name} ürünü hakkında bilgi almak istiyorum.`);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

  return `
    <article class="product-card reveal visible">
      <div class="product-card-inner">
        <div class="product-image-wrap">
          ${badge}
          <img class="product-image" src="${escapeAttr(product.image)}" alt="${escapeAttr(product.name)}" loading="lazy" />
          <div class="product-actions">
            <a class="product-action-btn" href="${whatsappUrl}" target="_blank" rel="noopener" aria-label="WhatsApp">
              <svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 20.5l1.7-5.5A8.4 8.4 0 1 1 21 11.5Z"></path></svg>
            </a>
          </div>
          <a class="product-quick-add" href="${whatsappUrl}" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 20.5l1.7-5.5A8.4 8.4 0 1 1 21 11.5Z"></path></svg>
            WhatsApp'tan Sor
          </a>
        </div>
        <div class="product-info">
          <div class="product-category">${escapeHTML(product.category || "Collection")}</div>
          <h3 class="product-name">${escapeHTML(product.name || "Ürün")}</h3>
          <div class="product-footer">
            <div class="product-price">${price}</div>
            <div class="product-colors">
              ${colors.map(color => `<span class="color-dot" style="background:${escapeAttr(color)}"></span>`).join("")}
            </div>
          </div>
        </div>
      </div>
    </article>
  `;
}

function formatPrice(price, currency = "TL") {
  if (typeof price === "number") {
    return `${price.toLocaleString("tr-TR")} <span>${escapeHTML(currency)}</span>`;
  }
  return `${escapeHTML(String(price || ""))} <span>${escapeHTML(currency || "")}</span>`;
}

function initProductTilt() {
  if (window.matchMedia("(hover: none)").matches) return;

  document.querySelectorAll(".product-card").forEach(card => {
    const inner = card.querySelector(".product-card-inner");

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateY = ((x / rect.width) - 0.5) * 8;
      const rotateX = ((0.5 - y / rect.height)) * 8;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      if (inner) inner.style.transform = "translateZ(18px)";
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateY(0)";
      if (inner) inner.style.transform = "translateZ(0)";
    });
  });
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHTML(value);
}
