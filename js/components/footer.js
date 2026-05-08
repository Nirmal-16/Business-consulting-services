import { DATA_PATHS, FALLBACK_CONTACT, FALLBACK_INDEX, FALLBACK_SERVICES, FALLBACK_SITE_DATA, NAV_LINKS, SITE_CONFIG } from "../config.js";
import { renderBrand } from "./brand.js";
import { renderContactLinks } from "../utils/contact.js";
import { escapeHtml, fetchJson, qs } from "../utils/helper.js";

export async function renderFooter() {
  const mount = qs("#site-footer");

  if (!mount) {
    return;
  }

  const [siteData, indexData, services, contact] = await Promise.all([
    fetchJson(DATA_PATHS.site, FALLBACK_SITE_DATA),
    fetchJson(DATA_PATHS.index, FALLBACK_INDEX),
    fetchJson(DATA_PATHS.services, FALLBACK_SERVICES),
    fetchJson(DATA_PATHS.contact, FALLBACK_CONTACT)
  ]);
  const footerSiteData = {
    ...siteData,
    brand: {
      ...(siteData?.brand || {}),
      name: indexData.name || siteData?.brand?.name,
      tagline: indexData.tagline || siteData?.brand?.tagline
    }
  };
  const links = NAV_LINKS.map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join("");
  const serviceLinks = services.map((service) => {
    const href = service.href || "./services.html";
    return `<a href="${escapeHtml(href)}">${escapeHtml(service.title)}</a>`;
  }).join("");
  const legalLinks = SITE_CONFIG.legalLinks.map((link) => {
    const label = escapeHtml(link.label);

    if (link.href) {
      return `<a href="${escapeHtml(link.href)}">${label}</a>`;
    }

    return `<span>${label}</span>`;
  }).join('<span class="footer-separator">|</span>');
  const year = new Date().getFullYear();

  mount.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            ${renderBrand(footerSiteData)}
            <p>${escapeHtml(indexData.description)}</p>
          </div>
          <div>
            <h2 class="footer-title">Company</h2>
            <div class="footer-links">${links}</div>
          </div>
          <div>
            <h2 class="footer-title">Services</h2>
            <div class="footer-links">${serviceLinks}</div>
          </div>
          <div>
            <h2 class="footer-title">Contact</h2>
            <div class="footer-links">${renderContactLinks(contact)}</div>
          </div>
        </div>
        <div class="footer-bottom">
          <p>Copyright ${year} ${escapeHtml(SITE_CONFIG.name)}. ${escapeHtml(SITE_CONFIG.copyrightSuffix)}</p>
          <p class="footer-legal">${legalLinks}</p>
        </div>
      </div>
    </footer>
  `;
}
