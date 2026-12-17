(() => {
  const config = window.MANNA_CONFIG || {};
  const products = Array.isArray(window.MANNA_PRODUCTS) ? window.MANNA_PRODUCTS : [];
  const grid = document.querySelector("#product-grid");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");
  const christmasPromoIds = new Set(["67117", "67119", "67120", "69542", "69543", "69544", "69545"]);

  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function validImagePath(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const parsed = new URL(value.trim(), document.baseURI);
      return ["http:", "https:"].includes(parsed.protocol) ? value.trim() : "";
    } catch { return ""; }
  }

  function whatsappUrl(message) {
    const number = String(config.whatsappNumber || "5512988326247").replace(/\D/g, "");
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  function contactUrl(product) {
    if (product?.name) {
      const eligible = christmasPromoIds.has(String(product.id || ""));
      return whatsappUrl(`Olá! Encontrei a Mannas Cestas pelo site e gostaria de consultar a disponibilidade e os detalhes de: ${product.name}.${eligible ? " Também gostaria de confirmar as condições da promoção de Natal para esta cesta." : ""}`);
    }
    return whatsappUrl("Olá! Encontrei a Mannas Cestas pelo site e gostaria de conhecer o catálogo.");
  }

  function placeholderMarkup(name) {
    return `<div class="product-placeholder" role="img" aria-label="Foto de ${escapeHTML(name)} ainda não hospedada"><span class="placeholder-camera" aria-hidden="true">＋</span><strong>Foto em atualização</strong><small>Consulte esta opção pelo WhatsApp</small></div>`;
  }

  function renderCard(product, index) {
    const imagePath = validImagePath(product?.image);
    const hasImage = Boolean(imagePath);
    const name = product?.name || `Cesta ${index + 1}`;
    const promoEligible = christmasPromoIds.has(String(product?.id || ""));
    const imageMarkup = hasImage
      ? `<img src="${escapeHTML(imagePath)}" alt="${escapeHTML(product.label || name)}" loading="lazy" decoding="async">`
      : placeholderMarkup(name);
    return `
      <article class="product-card${hasImage ? " has-image" : " is-placeholder"}">
        <div class="product-image">${imageMarkup}
          <span class="product-tag">${escapeHTML(product?.label || "Mannas Cestas")}</span>
          ${promoEligible ? '<span class="product-promo-tag">Promoção de Natal</span>' : ""}
        </div>
        <div class="product-info">
          <h3>${escapeHTML(name)}</h3>
          ${product?.price ? `<strong class="product-price">${escapeHTML(product.price)}</strong>` : ""}
          <p>${escapeHTML(product?.description || "Consulte os detalhes com a Mannas.")}</p>
          <a class="product-link" href="${escapeHTML(contactUrl({ id: product?.id, name }))}" target="_blank" rel="noopener noreferrer">Consultar esta opção ↗</a>
        </div>
      </article>`;
  }

  function renderProducts() {
    if (!grid) return;
    const groups = [
      { id: "natal", title: "Cestas de Natal", subtitle: "Opções para celebrar e compartilhar." },
      { id: "cafe", title: "Cestas de café da manhã", subtitle: "Comece o dia de alguém com carinho." },
      { id: "presentes", title: "Outras cestas e presentes", subtitle: "Ideias para outras ocasiões especiais." }
    ];
    grid.classList.add("catalog-groups");
    grid.innerHTML = groups.map(group => {
      const items = products.filter(product => (product.category || "presentes") === group.id);
      if (!items.length) return "";
      return `<section class="catalog-group" aria-labelledby="catalog-${group.id}">
        <div class="catalog-group-heading"><h3 id="catalog-${group.id}">${group.title}</h3><p>${group.subtitle}</p></div>
        <div class="catalog-group-grid">${items.map((product, index) => renderCard(product, index)).join("")}</div>
      </section>`;
    }).join("");
  }

  document.querySelectorAll(".whatsapp-link").forEach(link => { link.href = contactUrl(); });
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      nav.classList.toggle("is-open", open);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menu");
      nav.classList.remove("is-open");
    }));
  }
  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  renderProducts();
  fetch("./catalogo-completo/api.php?action=public", { credentials: "same-origin", cache: "no-store" })
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      if (!data || !data.ok || !data.names) return;
      products.forEach(product => {
        const name = data.names[String(product.id)];
        if (typeof name === "string" && name.trim()) product.name = name.trim();
      });
      renderProducts();
    })
    .catch(() => { /* Mantém os nomes-base quando o PHP ainda não está instalado. */ });
})();