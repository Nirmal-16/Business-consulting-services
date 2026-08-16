import { DATA_PATHS, FALLBACK_SITE_DATA, NAV_LINKS } from "../config.js";
import { renderBrand } from "./brand.js";
import { escapeHtml, fetchJson, qs } from "../utils/helper.js";

export async function renderNavbar() {
  const mount = qs("#site-header");

  if (!mount) {
    return;
  }

  const siteData = await fetchJson(DATA_PATHS.site, FALLBACK_SITE_DATA);
  const currentPage = document.body.dataset.page;
  const links = NAV_LINKS.map((link) => {
    const activeClass = link.page === currentPage ? " is-active" : "";
    const ariaCurrent = link.page === currentPage ? ' aria-current="page"' : "";

    return `<a class="nav-link${activeClass}" href="${escapeHtml(link.href)}"${ariaCurrent} data-label="${escapeHtml(link.label)}">${escapeHtml(link.label)}</a>`;
  }).join("");

  mount.innerHTML = `
    <header class="site-header" id="main-nav">
      <div class="container nav-shell">
        ${renderBrand(siteData)}
        <nav class="nav-links" aria-label="Primary navigation">
          ${links}
        </nav>
        <div class="nav-actions">
          <a class="btn btn-primary btn-small" href="./contact.html">Book Strategy Call</a>
        </div>
        <button class="nav-toggle" type="button" aria-label="Open navigation menu" aria-controls="mobile-menu" aria-expanded="false">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
      <div class="mobile-menu" id="mobile-menu">
        <div class="container mobile-menu-inner">
          ${links}
          <a class="btn btn-primary" href="./contact.html">Book Strategy Call</a>
        </div>
      </div>
    </header>
  `;

  initNavbar();
}

function initNavbar() {
  const header = qs("#main-nav");
  const toggle = qs(".nav-toggle", header);
  const mobileMenu = qs("#mobile-menu", header);

  if (!header || !toggle || !mobileMenu) {
    return;
  }

  const closeMenu = () => {
    toggle.classList.remove("is-open");
    mobileMenu.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.classList.toggle("is-open");
    mobileMenu.classList.toggle("is-open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });

  mobileMenu.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      closeMenu();
    }
  });

  const navLinks = [...document.querySelectorAll(".nav-link")];

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((item) => item.classList.remove("is-flashing"));
      link.classList.remove("is-flashing");
      void link.offsetWidth;
      link.classList.add("is-flashing");
    });
  });

  window.addEventListener("scroll", () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }, { passive: true });
}
