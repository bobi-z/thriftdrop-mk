const app = document.querySelector("#app");

const state = {
  shop: null,
  items: [],
  category: "Сите",
  type: "Сите",
  size: "Сите",
  availability: "Сите",
  photoIndex: 0,
};

function siteRoot() {
  const url = new URL(window.location.href);
  let path = url.pathname;
  if (!path.endsWith("/")) {
    const last = path.split("/").pop() || "";
    path = last.includes(".") ? path.slice(0, path.lastIndexOf("/") + 1) : `${path}/`;
  }
  return `${url.origin}${path}`;
}

const SITE_ROOT = siteRoot();

function assetUrl(relativePath) {
  return new URL(relativePath, SITE_ROOT).href;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatPrice(price) {
  const amount = Math.round(Number(price) || 0);
  const formatted = String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${formatted} ден.`;
}

function safePhoto(path) {
  if (typeof path !== "string") return "";
  if (!/^images\/[A-Za-z0-9._-]+\.(svg|jpg|jpeg|png|webp|gif)$/i.test(path)) return "";
  return assetUrl(path);
}

function photoMarkup(path, alt) {
  const src = safePhoto(path);
  if (!src) return "";
  if (/\.jpe?g$/i.test(path)) {
    const webp = safePhoto(path.replace(/\.jpe?g$/i, ".webp"));
    if (webp) {
      return `<picture><source srcset="${escapeHtml(webp)}" type="image/webp" /><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" /></picture>`;
    }
  }
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" />`;
}

function itemType(item) {
  return item.type === "Обувки" ? "Обувки" : "Облека";
}

function itemSizes(item) {
  if (Array.isArray(item.sizes)) {
    return item.sizes.map((size) => String(size).trim()).filter(Boolean);
  }
  const size = String(item.size || "").trim();
  return size ? [size] : [];
}

function displaySize(item) {
  const size = String(item.size || "").trim();
  if (!size) return "—";
  if (item.sizeNote) return `${size} (${item.sizeNote})`;
  return size;
}

function sizeLabel(item) {
  if (itemType(item) === "Обувки") {
    const size = String(item.size || "").trim();
    return size ? `Број ${size}` : "Број —";
  }
  return `Големина ${displaySize(item)}`;
}

function digits(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function safeEmail(email) {
  const value = String(email || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : "";
}

function contactMessage(item) {
  const brand = state.shop?.name || "thriftdrop.mk";
  return `Здраво, се интересирам за ${item.name} од ${brand}. ${sizeLabel(item)}, ${formatPrice(item.price)}. Дали ставката е сè уште достапна?`;
}

function wordmark(name) {
  if (name === "thriftdrop.mk") {
    return `<strong class="wordmark">thrift<span>drop</span><em>.mk</em></strong>`;
  }
  return `<strong>${escapeHtml(name)}</strong>`;
}

function brandMark(shop) {
  const webp = assetUrl("images/logo-icon.webp");
  const png = assetUrl("images/logo-icon.png");
  return `
    <picture>
      <source srcset="${escapeHtml(webp)}" type="image/webp" />
      <img class="brand-icon" src="${escapeHtml(png)}" alt="" width="52" height="48" />
    </picture>
    <span class="brand-copy">
      ${wordmark(shop.name)}
      <span>${escapeHtml(shop.tagline || `${shop.city} · ${shop.owner}`)}</span>
    </span>
  `;
}

function heroBanner() {
  const mobileWebp = assetUrl("images/hero-mobile.webp");
  const mobileJpg = assetUrl("images/hero-mobile.jpg");
  const desktopWebp = assetUrl("images/hero-desktop.webp");
  const desktopJpg = assetUrl("images/hero-desktop.jpg");
  return `
    <section class="hero-banner" aria-label="Од рака во рака">
      <picture>
        <source media="(max-width: 767px)" srcset="${escapeHtml(mobileWebp)}" type="image/webp" />
        <source media="(max-width: 767px)" srcset="${escapeHtml(mobileJpg)}" />
        <source srcset="${escapeHtml(desktopWebp)}" type="image/webp" />
        <img src="${escapeHtml(desktopJpg)}" alt="thriftdrop.mk — нови дропови секоја недела" width="1920" height="1080" />
      </picture>
    </section>
  `;
}

function exampleNotice(shop) {
  const notice = String(shop.exampleNotice || "").trim();
  if (!notice) return "";
  return `<p class="example">${escapeHtml(notice)}</p>`;
}

function viberHref(shop, item) {
  const number = digits(shop.phoneInternational);
  const draft = encodeURIComponent(contactMessage(item));
  return `viber://chat?number=%2B${number}&draft=${draft}`;
}

function whatsappHref(shop, item) {
  const text = encodeURIComponent(contactMessage(item));
  return `https://wa.me/${digits(shop.phoneInternational)}?text=${text}`;
}

function emailHref(shop, item) {
  const email = safeEmail(shop.email);
  const subject = encodeURIComponent(`Прашање за: ${item.name} · ${state.shop?.name || "thriftdrop.mk"}`);
  const body = encodeURIComponent(contactMessage(item));
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

const MESSENGER_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78c.02.57.61.94 1.13.71l1.98-.87c.17-.08.36-.09.54-.04.9.25 1.87.38 2.89.38 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2zm5.89 7.49-2.94 4.66a1.5 1.5 0 0 1-2.17.4l-2.34-1.75a.6.6 0 0 0-.72 0l-3.16 2.4c-.42.32-.97-.18-.69-.63l2.94-4.66a1.5 1.5 0 0 1 2.17-.4l2.34 1.75a.6.6 0 0 0 .72 0l3.16-2.4c.42-.32.97.18.69.63z"/></svg>`;

function messengerHref(shop, text) {
  const id = String(shop?.messengerId || "1527713397095217").replace(/[^a-zA-Z0-9._-]/g, "");
  const encoded = encodeURIComponent(text || `Здраво, имам прашање за ${shop?.name || "thriftdrop.mk"}.`);
  return `https://m.me/${id}?text=${encoded}`;
}

function defaultMessengerText(shop, item) {
  if (item) return contactMessage(item);
  return `Здраво, имам прашање за парчињата на ${shop?.name || "thriftdrop.mk"}.`;
}

function messengerWidget(shop, item) {
  const initialText = defaultMessengerText(shop, item);
  const itemNote = item
    ? `<div class="msg-popup-item"><strong>${escapeHtml(item.name)}</strong> · ${escapeHtml(sizeLabel(item))} · ${escapeHtml(formatPrice(item.price))}</div>`
    : `<div class="msg-popup-item">Пишете ни директно на Facebook Messenger за достапност, преземање во Битола или достава.</div>`;
  return `
    <div class="msg-popup" id="msg-popup" role="dialog" aria-label="Контакт преку Messenger" aria-hidden="true">
      <div class="msg-popup-head">
        <span class="msg-popup-title">${MESSENGER_ICON} Messenger · ${escapeHtml(shop.name)}</span>
        <button class="msg-popup-close" type="button" data-msg-close aria-label="Затвори">×</button>
      </div>
      <div class="msg-popup-body">
        ${itemNote}
        <textarea id="msg-popup-text" aria-label="Ваша порака">${escapeHtml(initialText)}</textarea>
        <button class="btn btn-messenger" type="button" data-msg-send>${MESSENGER_ICON} Продолжи во Messenger</button>
        <p class="msg-popup-hint">Се отвора мал Messenger прозорец (или апликацијата на телефон) без да ја напуштите страницата.</p>
      </div>
    </div>
    <button class="msg-fab" type="button" data-msg-open aria-label="Пиши на Messenger">
      ${MESSENGER_ICON}
      <span>Пиши на Messenger</span>
    </button>
  `;
}

function openMessengerPopup(prefillText) {
  const popup = document.getElementById("msg-popup");
  const textarea = document.getElementById("msg-popup-text");
  if (!popup) return;
  if (textarea && typeof prefillText === "string") {
    textarea.value = prefillText;
  }
  popup.classList.add("is-open");
  popup.setAttribute("aria-hidden", "false");
  if (textarea) textarea.focus();
}

function closeMessengerPopup() {
  const popup = document.getElementById("msg-popup");
  if (!popup) return;
  popup.classList.remove("is-open");
  popup.setAttribute("aria-hidden", "true");
}

function launchMessengerWindow(text) {
  const pageId = String(state.shop?.messengerPageId || "1527713397095217").replace(/[^0-9]/g, "");
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const url = isMobile
    ? messengerHref(state.shop, text)
    : `https://www.facebook.com/messages/t/${pageId}`;

  const hint = document.querySelector(".msg-popup-hint");
  if (navigator.clipboard && text) {
    navigator.clipboard.writeText(text).then(() => {
      if (hint) hint.textContent = "Пораката е копирана — залепете ја (Ctrl+V / Paste) во чатот и испратете!";
    }).catch(() => {});
  }

  if (isMobile) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  const w = 520;
  const h = 700;
  const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - w) / 2));
  const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - h) / 2));
  const win = window.open(url, "thriftdrop_messenger", `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`);
  if (!win) {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

function uniqueSizes(items) {
  const sizes = [...new Set(items.flatMap((item) => itemSizes(item)))];
  const order = ["XS", "S", "M", "L", "XL", "XXL"];
  return sizes.sort((a, b) => {
    const ai = order.indexOf(a);
    const bi = order.indexOf(b);
    if (ai !== -1 || bi !== -1) {
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    }
    return String(a).localeCompare(String(b), "mk", { numeric: true });
  });
}

function itemsForFilters() {
  return state.items.filter((item) => {
    if (state.category !== "Сите" && item.category !== state.category) return false;
    if (state.type !== "Сите" && itemType(item) !== state.type) return false;
    return true;
  });
}

function sizeOptions(items) {
  const clothes = uniqueSizes(items.filter((item) => itemType(item) !== "Обувки"));
  const shoes = uniqueSizes(items.filter((item) => itemType(item) === "Обувки"));
  return [
    ...clothes.map((size) => ({ value: `Облека|${size}`, label: size })),
    ...shoes.map((size) => ({ value: `Обувки|${size}`, label: `Број ${size}` })),
  ];
}

function filteredItems() {
  return itemsForFilters().filter((item) => {
    if (state.size !== "Сите") {
      const [type, size] = state.size.split("|");
      if (itemType(item) !== type || !itemSizes(item).includes(size)) return false;
    }
    if (state.availability === "Достапни" && item.sold) return false;
    if (state.availability === "Продадени" && !item.sold) return false;
    return true;
  });
}

function resetSizeIfNeeded() {
  const options = sizeOptions(itemsForFilters());
  if (state.size !== "Сите" && !options.some((option) => option.value === state.size)) {
    state.size = "Сите";
  }
}

function currentItem() {
  const match = location.hash.match(/^#\/stavka\/([A-Za-z0-9-]+)$/);
  if (!match) return null;
  return state.items.find((item) => item.id === match[1]) || null;
}

function header(shop, floating = false) {
  return `
    <header class="top${floating ? " top-floating" : ""}"${floating ? ' aria-hidden="true"' : ""}>
      <div class="wrap top-inner">
        <a class="brand" href="#/" aria-label="${escapeHtml(shop.name)}">
          ${brandMark(shop)}
        </a>
        <button class="top-cta" type="button" data-msg-open aria-label="За нарачки, пиши на Messenger">
          ${MESSENGER_ICON}
          <span>За нарачки</span>
        </button>
      </div>
    </header>
  `;
}

function footer(shop) {
  return `
    <footer class="footer">
      <div class="wrap">
        <p>${escapeHtml(shop.name)} · ${escapeHtml(shop.tagline || shop.city)}</p>
        <p>${escapeHtml(shop.pickupNote)}</p>
        <p><a href="${escapeHtml(shop.facebookUrl || "https://www.facebook.com/profile.php?id=1527713397095217")}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">Facebook Messenger</a></p>
      </div>
    </footer>
  `;
}

function chip(label, pressed, attr, value) {
  return `<button class="chip" type="button" ${attr}="${escapeHtml(value)}" aria-pressed="${pressed}">${escapeHtml(label)}</button>`;
}

function renderHome() {
  const shop = state.shop;
  const visible = filteredItems();
  const sizesForFilters = sizeOptions(itemsForFilters());

  app.innerHTML = `
    ${header(shop, true)}
    ${heroBanner()}
    <main id="glavno" class="wrap">
      <section class="hero">
        <h1 class="visually-hidden">${escapeHtml(shop.tagline || shop.name)}</h1>
        <p class="lead">Половна облека од Битола. Секоја ставка е една. Изберете парче и пишете ни на Facebook Messenger.</p>
        <p class="note">${escapeHtml(shop.pickupNote)}</p>
        ${exampleNotice(shop)}
      </section>

      <section class="filters" aria-label="Филтри">
        <div class="filter-block">
          <p>Категорија</p>
          <div class="chips">
            ${chip("Сите", state.category === "Сите", "data-category", "Сите")}
            ${chip("Мажи", state.category === "Мажи", "data-category", "Мажи")}
            ${chip("Жени", state.category === "Жени", "data-category", "Жени")}
          </div>
        </div>
        <div class="filter-block">
          <p>Тип</p>
          <div class="chips">
            ${chip("Сите", state.type === "Сите", "data-type", "Сите")}
            ${chip("Облека", state.type === "Облека", "data-type", "Облека")}
            ${chip("Обувки", state.type === "Обувки", "data-type", "Обувки")}
          </div>
        </div>
        <div class="filter-block">
          <p>Големина</p>
          <div class="chips">
            ${chip("Сите", state.size === "Сите", "data-size", "Сите")}
            ${sizesForFilters.map((size) => chip(size.label, state.size === size.value, "data-size", size.value)).join("")}
          </div>
        </div>
        <div class="filter-block">
          <p>Достапност</p>
          <div class="chips">
            ${chip("Сите", state.availability === "Сите", "data-availability", "Сите")}
            ${chip("Достапни", state.availability === "Достапни", "data-availability", "Достапни")}
            ${chip("Продадени", state.availability === "Продадени", "data-availability", "Продадени")}
          </div>
        </div>
      </section>

      <p class="count">${visible.length} ${visible.length === 1 ? "ставка" : "ставки"}</p>
      <section class="grid" aria-live="polite">
        ${
          visible.length
            ? visible.map(cardHtml).join("")
            : `<p class="empty">Нема ставки за овие филтри.</p>`
        }
      </section>
    </main>
    ${footer(shop)}
    ${messengerWidget(shop, null)}
  `;
  syncHeaderVisibility();
}

function syncHeaderVisibility() {
  const top = app.querySelector(".top.top-floating");
  if (!top) return;
  const banner = app.querySelector(".hero-banner");
  const threshold = banner ? Math.max(banner.offsetHeight - 40, 120) : window.innerHeight * 0.8;
  const visible = window.scrollY >= threshold;
  top.classList.toggle("is-visible", visible);
  top.setAttribute("aria-hidden", String(!visible));
}

function cardHtml(item) {
  const photo = item.photos?.[0] || "";
  return `
    <a class="card ${item.sold ? "is-sold" : ""}" href="#/stavka/${escapeHtml(item.id)}">
      <div class="photo">
        ${photoMarkup(photo, item.name)}
        ${item.sold ? `<span class="badge">Продадено</span>` : ""}
      </div>
      <div class="meta">
        <span class="tag">${escapeHtml(item.category)}${itemType(item) === "Обувки" ? " · Обувки" : ""}</span>
        <h2>${escapeHtml(item.name)}</h2>
        <div class="row">
          <span>${escapeHtml(sizeLabel(item))}</span>
          <span class="price">${escapeHtml(formatPrice(item.price))}</span>
        </div>
        <div class="row">
          <span>${escapeHtml(item.condition)}</span>
        </div>
      </div>
    </a>
  `;
}

function renderDetail(item) {
  const shop = state.shop;
  const photos = (item.photos || []).filter((path) => safePhoto(path));
  const index = Math.min(state.photoIndex, Math.max(photos.length - 1, 0));
  const photo = photos[index] || "";

  app.innerHTML = `
    ${header(shop)}
    <main id="glavno" class="wrap detail">
      <a class="back" href="#/">← Назад кон понудата</a>
      <div class="detail-grid">
        <section class="gallery" aria-label="Фотографии">
          <div class="gallery-main">
            ${photo ? photoMarkup(photo, `${item.name}, фотографија ${index + 1}`) : ""}
            ${item.sold ? `<span class="badge">Продадено</span>` : ""}
            ${
              photos.length > 1
                ? `<div class="gallery-nav">
                    <button type="button" data-photo="prev" aria-label="Претходна фотографија">←</button>
                    <span>${index + 1} / ${photos.length}</span>
                    <button type="button" data-photo="next" aria-label="Следна фотографија">→</button>
                  </div>`
                : ""
            }
          </div>
          ${
            photos.length > 1
              ? `<div class="thumbs">
            ${photos
              .map(
                (src, i) => `
                  <button class="thumb" type="button" data-thumb="${i}" aria-current="${i === index}" aria-label="Фотографија ${i + 1}">
                    ${photoMarkup(src, "")}
                  </button>
                `,
              )
              .join("")}
          </div>`
              : ""
          }
        </section>
        <section class="panel">
          <span class="tag">${escapeHtml(item.category)}${itemType(item) === "Обувки" ? " · Обувки" : ""}</span>
          <h1>${escapeHtml(item.name)}</h1>
          <p class="lead">${escapeHtml(item.description || "")}</p>
          <div class="facts">
            <div class="fact"><span>Цена</span><strong>${escapeHtml(formatPrice(item.price))}</strong></div>
            <div class="fact"><span>${itemType(item) === "Обувки" ? "Број" : "Големина"}</span><strong>${escapeHtml(displaySize(item))}</strong></div>
            <div class="fact"><span>Состојба</span><strong>${escapeHtml(item.condition)}</strong></div>
            <div class="fact"><span>Категорија</span><strong>${escapeHtml(item.category)}</strong></div>
          </div>
          <p class="note">${escapeHtml(shop.pickupNote)}</p>
          ${
            item.sold
              ? `<p class="sold-box">Оваа ставка е продадена.</p>`
              : `<div class="actions">
                  <button class="btn btn-messenger" type="button" data-msg-open>${MESSENGER_ICON} Пиши на Messenger</button>
                </div>`
          }
        </section>
      </div>
    </main>
    ${footer(shop)}
    ${messengerWidget(shop, item)}
  `;
}

function renderMissing() {
  app.innerHTML = `
    ${header(state.shop)}
    <main id="glavno" class="wrap detail">
      <a class="back" href="#/">← Назад кон понудата</a>
      <p>Ставката не е пронајдена.</p>
    </main>
    ${footer(state.shop)}
  `;
}

function render() {
  if (!state.shop) return;
  const hash = location.hash;
  if (hash.startsWith("#/stavka/")) {
    const item = currentItem();
    if (item) renderDetail(item);
    else renderMissing();
    return;
  }
  renderHome();
}

function onClick(event) {
  if (event.target.closest("[data-msg-open]")) {
    const popup = document.getElementById("msg-popup");
    if (popup && popup.classList.contains("is-open") && event.target.closest(".msg-fab")) {
      closeMessengerPopup();
    } else {
      openMessengerPopup();
    }
    return;
  }

  if (event.target.closest("[data-msg-close]")) {
    closeMessengerPopup();
    return;
  }

  if (event.target.closest("[data-msg-send]")) {
    const textarea = document.getElementById("msg-popup-text");
    const text = textarea ? textarea.value.trim() : "";
    launchMessengerWindow(text);
    return;
  }

  const category = event.target.closest("[data-category]");
  if (category) {
    state.category = category.getAttribute("data-category");
    resetSizeIfNeeded();
    render();
    return;
  }

  const type = event.target.closest("[data-type]");
  if (type) {
    state.type = type.getAttribute("data-type");
    resetSizeIfNeeded();
    render();
    return;
  }

  const size = event.target.closest("[data-size]");
  if (size) {
    state.size = size.getAttribute("data-size");
    render();
    return;
  }

  const availability = event.target.closest("[data-availability]");
  if (availability) {
    state.availability = availability.getAttribute("data-availability");
    render();
    return;
  }

  const thumb = event.target.closest("[data-thumb]");
  if (thumb) {
    state.photoIndex = Number(thumb.getAttribute("data-thumb"));
    render();
    return;
  }

  const photoNav = event.target.closest("[data-photo]");
  if (photoNav) {
    const item = currentItem();
    const total = item?.photos?.length || 0;
    if (!total) return;
    if (photoNav.getAttribute("data-photo") === "next") {
      state.photoIndex = (state.photoIndex + 1) % total;
    } else {
      state.photoIndex = (state.photoIndex - 1 + total) % total;
    }
    render();
  }
}

async function boot() {
  try {
    const response = await fetch(assetUrl("shop.json"), { cache: "no-store" });
    if (!response.ok) throw new Error("load failed");
    const data = await response.json();
    state.shop = data.shop;
    state.items = Array.isArray(data.items) ? data.items : [];
    document.title = state.shop.name;
    render();
  } catch (error) {
    app.innerHTML = `<main class="wrap"><p>Податоците не може да се вчитаат. Отворете ја страницата преку веб-серверот, не со двоен клик на датотеката.</p></main>`;
  }
}

app.addEventListener("click", onClick);
window.addEventListener("hashchange", () => {
  state.photoIndex = 0;
  render();
  window.scrollTo(0, 0);
});

window.addEventListener("scroll", syncHeaderVisibility, { passive: true });
window.addEventListener("resize", syncHeaderVisibility, { passive: true });

boot();
