(() => {
  const config = window.MANNA_CONFIG || {};
  const products = Array.isArray(window.MANNA_PRODUCTS) ? window.MANNA_PRODUCTS : [];
  const grid = document.querySelector("#product-grid");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");

  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function contactUrl(product) {
    const message = `Olá! Encontrei a Mannas Cestas pelo site e gostaria de consultar sobre: ${product.name}.`;
    const number = String(config.whatsappNumber || "").replace(/\D/g, "");
    if (number.length >= 12) return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    return config.instagramUrl || "https://www.instagram.com/";
  }

  function renderProducts() {
    if (!grid) return;
    if (!products.length) {
      grid.innerHTML = '<p class="empty-state">As próximas cestas aparecerão aqui.</p>';
      return;
    }
    grid.innerHTML = products.map((product, index) => {
      const hasImage = Boolean(product.image && product.image.trim());
      const imageMarkup = hasImage
        ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.label || product.name)}" loading="lazy" decoding="async">`
        : `<div class="product-placeholder" role="img" aria-label="Espaço reservado para a foto ${index + 1}"><span class="placeholder-camera" aria-hidden="true">＋</span><strong>Adicione a foto da cesta</strong><small>assets/cestas/cesta-${String(index + 1).padStart(2, "0")}.jpg</small></div>`;
      const name = product.name || `Cesta ${String(index + 1).padStart(2, "0")}`;
      const description = product.description || "Consulte os detalhes com a Mannas.";
      return `
        <article class="product-card${hasImage ? " has-image" : " is-placeholder"}">
          <div class="product-image">
            ${imageMarkup}
            <span class="product-tag">${escapeHTML(product.label || "Mannas Cestas")}</span>
          </div>
          <div class="product-info">
            <h3>${escapeHTML(name)}</h3>
            <p>${escapeHTML(description)}</p>
            ${hasImage ? `<a class="product-link" href="${escapeHTML(contactUrl({ name }))}" target="_blank" rel="noopener noreferrer">Consultar esta cesta ↗</a>` : '<span class="product-edit-hint">Espaço pronto para sua foto</span>'}
          </div>
        </article>`;
    }).join("");
  }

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
