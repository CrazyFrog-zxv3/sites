(() => {
  const config = window.MANNA_CONFIG || {};
  const products = Array.isArray(window.MANNA_PRODUCTS) ? window.MANNA_PRODUCTS : [];
  const grid = document.querySelector("#product-grid");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");
  const christmasPromoIds = new Set(["67117", "67119", "67120"]);

  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function validImagePath(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const parsed = new URL(value.trim(), document.baseURI);
      return ["http:", "https:"].includes(parsed.protocol) ? value.trim() : "";
    } catch {
      return "";
    }
  }

  function whatsappUrl(message) {
    const number = String(config.whatsappNumber || "5512988326247").replace(/\D/g, "");
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  function contactUrl(product) {
    if (product?.name) {
      const isChristmasBasket = christmasPromoIds.has(String(product.id || ""));
      const message = `Olá! Encontrei a Mannas Cestas pelo site e gostaria de consultar a disponibilidade e os detalhes de: ${product.name}.${isChristmasBasket ? " Também gostaria de confirmar as condições da promoção de Natal para esta cesta." : ""}`;
      return whatsappUrl(message);
    }
    return whatsappUrl("Olá! Encontrei a Mannas Cestas pelo site e gostaria de conhecer o catálogo e consultar a promoção das cestas de Natal. Pode me ajudar?");
  }

  function placeholderMarkup(index, message = "Adicione a foto da cesta") {
    return `<div class="product-placeholder" role="img" aria-label="Espaço reservado para a foto ${index + 1}"><span class="placeholder-camera" aria-hidden="true">＋</span><strong>${message}</strong><small>assets/cestas/cesta-${String(index + 1).padStart(2, "0")}.jpg</small></div>`;
  }

  function renderProducts() {
    if (!grid) return;
    if (!products.length) {
      grid.innerHTML = '<p class="empty-state">As próximas cestas aparecerão aqui.</p>';
      return;
    }

    grid.innerHTML = products.map((product, index) => {
      const imagePath = validImagePath(product?.image);
      const hasImage = Boolean(imagePath);
      const name = product?.name || `Cesta ${String(index + 1).padStart(2, "0")}`;
      const description = product?.description || "Consulte os detalhes com a Mannas.";
      const promoEligible = christmasPromoIds.has(String(product?.id || ""));
      const imageMarkup = hasImage
        ? `<img src="${escapeHTML(imagePath)}" alt="${escapeHTML(product.label || name)}" loading="lazy" decoding="async">`
        : placeholderMarkup(index);

      return `
        <article class="product-card${hasImage ? " has-image" : " is-placeholder"}">
          <div class="product-image">
            ${imageMarkup}
            <span class="product-tag">${escapeHTML(product?.label || "Mannas Cestas")}</span>
            ${promoEligible ? '<span class="product-promo-tag">Promoção de Natal</span>' : ""}
          </div>
          <div class="product-info">
            <h3>${escapeHTML(name)}</h3>
            ${product?.price ? `<strong class="product-price">${escapeHTML(product.price)}</strong>` : ""}
            <p>${escapeHTML(description)}</p>
            ${Array.isArray(product?.contents) && product.contents.length ? `<details class="product-contents"><summary>Ver o que vem nesta cesta</summary><ul>${product.contents.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul><p class="contents-note">A composição pode variar conforme disponibilidade. Confirme antes de fechar o pedido.</p></details>` : `<a class="product-link contents-contact" href="${escapeHTML(whatsappUrl(`Olá! Gostaria de consultar a composição atual de: ${name}.`))}" target="_blank" rel="noopener noreferrer">Consultar composição ↗</a>`}
            ${hasImage ? `<a class="product-link" href="${escapeHTML(contactUrl({ id: product?.id, name }))}" target="_blank" rel="noopener noreferrer">Consultar esta opção ↗</a>` : '<span class="product-edit-hint">Espaço pronto para sua foto</span>'}
          </div>
        </article>`;
    }).join("");

    grid.querySelectorAll(".product-image img").forEach((image) => {
      image.addEventListener("error", () => {
        const card = image.closest(".product-card");
        const wrapper = image.closest(".product-image");
        if (!card || !wrapper || card.classList.contains("is-placeholder")) return;
        const index = Array.from(grid.querySelectorAll(".product-card")).indexOf(card);
        wrapper.innerHTML = placeholderMarkup(Math.max(index, 0), "Foto não encontrada. Confira o arquivo.");
        card.classList.remove("has-image");
        card.classList.add("is-placeholder");
        const link = card.querySelector(".product-link");
        if (link) {
          const hint = document.createElement("span");
          hint.className = "product-edit-hint";
          hint.textContent = "Atualize o caminho da foto em products.js";
          link.replaceWith(hint);
        }
      }, { once: true });
    });
  }

  document.querySelectorAll(".whatsapp-link").forEach((link) => {
    link.href = contactUrl();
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