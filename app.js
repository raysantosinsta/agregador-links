const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#e5e5ea"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#8e8e93" font-family="-apple-system, sans-serif" font-size="22">Imagem indisponível</text>
    </svg>`
  );

const state = {
  items: [],
  category: "Todos",
  query: "",
};

const els = {
  avatar: document.getElementById("profile-avatar"),
  name: document.getElementById("profile-name"),
  bio: document.getElementById("profile-bio"),
  categories: document.getElementById("categories"),
  search: document.getElementById("search-input"),
  grid: document.getElementById("links-grid"),
  empty: document.getElementById("empty-state"),
  footerCount: document.getElementById("footer-count"),
  themeToggle: document.getElementById("theme-toggle"),
};

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function initTheme() {
  const saved = localStorage.getItem("links-theme");
  if (saved === "light" || saved === "dark") {
    document.documentElement.setAttribute("data-theme", saved);
  }

  els.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = current ? current === "dark" : prefersDark;
    const next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("links-theme", next);
  });
}

function renderProfile(profile = {}) {
  const name = profile.name || "Soluções & Produtos";
  els.name.textContent = name;
  els.bio.textContent = profile.bio || "";
  document.title = name;

  if (profile.avatar) {
    els.avatar.src = profile.avatar;
    els.avatar.alt = name;
    els.avatar.onerror = () => {
      els.avatar.style.display = "none";
    };
  } else {
    els.avatar.style.display = "none";
  }
}

function renderCategories(items) {
  const unique = Array.from(
    new Set(items.map((item) => item.category).filter(Boolean))
  );

  if (unique.length === 0) {
    els.categories.innerHTML = "";
    return;
  }

  const allCategories = ["Todos", ...unique];
  els.categories.innerHTML = "";

  allCategories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `category-btn${cat === state.category ? " active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      state.category = cat;
      renderCategories(state.items);
      renderGrid();
    });
    els.categories.appendChild(btn);
  });
}

function createCard(item, index) {
  const card = document.createElement("a");
  card.className = "card";
  card.style.animationDelay = `${Math.min(index * 70, 350)}ms`;
  card.href = item.url || "#";
  card.target = "_blank";
  card.rel = "noopener noreferrer";
  card.setAttribute("aria-label", `${item.title || "Produto"} — abrir link`);

  const media = document.createElement("div");
  media.className = "card-media";

  const img = document.createElement("img");
  img.src = item.image || FALLBACK_IMAGE;
  img.alt = item.title || "Imagem do produto";
  img.loading = index < 2 ? "eager" : "lazy";
  img.decoding = "async";
  img.onerror = () => {
    img.src = FALLBACK_IMAGE;
  };
  media.appendChild(img);

  if (item.category) {
    const badge = document.createElement("span");
    badge.className = "card-badge";
    badge.textContent = item.category;
    media.appendChild(badge);
  }

  const arrowFloat = document.createElement("span");
  arrowFloat.className = "card-arrow-float";
  arrowFloat.setAttribute("aria-hidden", "true");
  arrowFloat.innerHTML = `<svg viewBox="0 0 16 16" fill="none"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  media.appendChild(arrowFloat);

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h2");
  title.className = "card-title";
  title.textContent = item.title || "Sem título";

  const desc = document.createElement("p");
  desc.className = "card-description";
  desc.textContent = item.description || "";

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const domain = document.createElement("span");
  domain.className = "card-domain";
  domain.textContent = getDomain(item.url);

  const cta = document.createElement("span");
  cta.className = "card-cta";
  cta.innerHTML = `Acessar <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  footer.append(domain, cta);
  body.append(title, desc, footer);
  card.append(media, body);
  return card;
}

function renderGrid() {
  const q = state.query.trim().toLowerCase();
  const filtered = state.items.filter((item) => {
    const matchesCategory =
      state.category === "Todos" || item.category === state.category;
    if (!matchesCategory) return false;
    if (!q) return true;

    const haystack = `${item.title || ""} ${item.description || ""} ${item.category || ""}`.toLowerCase();
    return haystack.includes(q);
  });

  els.grid.innerHTML = "";

  if (filtered.length === 0) {
    els.empty.hidden = false;
    els.footerCount.textContent = "";
    return;
  }

  els.empty.hidden = true;
  const fragment = document.createDocumentFragment();
  filtered.forEach((item, index) => fragment.appendChild(createCard(item, index)));
  els.grid.appendChild(fragment);

  els.footerCount.textContent =
    filtered.length === 1
      ? "1 solução disponível"
      : `${filtered.length} soluções disponíveis`;
}

function init() {
  initTheme();

  const data = window.LINKS_DATA;
  if (!data) {
    els.name.textContent = "Erro ao carregar dados";
    els.bio.textContent = "Verifique se o arquivo data.js está na mesma pasta.";
    els.empty.hidden = false;
    return;
  }

  state.items = Array.isArray(data.items) ? data.items : [];
  renderProfile(data.profile);
  renderCategories(state.items);
  renderGrid();
}

els.search.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderGrid();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== els.search) {
    event.preventDefault();
    els.search.focus();
  } else if (event.key === "Escape" && document.activeElement === els.search) {
    els.search.value = "";
    state.query = "";
    els.search.blur();
    renderGrid();
  }
});

init();
