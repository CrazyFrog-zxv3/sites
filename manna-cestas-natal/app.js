(() => {
  const config = window.MANNA_CONFIG || {};
  const products = Array.isArray(window.MANNA_PRODUCTS) ? window.MANNA_PRODUCTS : [];
  const grid = document.querySelector("#product-grid");
  const filters = [...document.querySelectorAll("[data-filter]")];
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");

  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function contactUrl(product) {
    const message = `Olá! Encontrei a Manna Cestas pelo site e gostaria de consultar sobre: ${product.name}.`;
    const number = String(config.whatsappNumber || "").replace(/\D/g, "");
    if (number.length >= 12) return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    return config.instagramUrl || "https://www.instagram.com/";
  }

  function renderProducts(category = "todos") {
    if (!grid) return;
    const visible = category === "todos" ? products : products.filter((item) => item.category === category);
    if (!visible.length) {
      grid.innerHTML = '<p class="empty-state">Ainda não há inspirações nesta categoria.</p>';
      return;
    }
    grid.innerHTML = visible.map((product) => `
      <article class="product-card">
        <div class="product-image">
          <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.label)}" loading="lazy" decoding="async">
          <span class="product-tag">${escapeHTML(product.label)}</span>
        </div>
        <div class="product-info">
          <h3>${escapeHTML(product.name)}</h3>
          <p>${escapeHTML(product.description)}</p>
          <a class="product-link" href="${escapeHTML(contactUrl(product))}" target="_blank" rel="noopener noreferrer">Consultar esta inspiração ↗</a>
        </div>
      </article>
    `).join("");
  }

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      filters.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      renderProducts(button.dataset.filter || "todos");
    });
  });

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      nav.classList.toggle("is-open", open);
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menu");
      nav.classList.remove("is-open");
    }));
  }

  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  renderProducts();
})();