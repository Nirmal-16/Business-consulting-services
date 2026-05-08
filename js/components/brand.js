import { FALLBACK_SITE_DATA } from "../config.js";
import { escapeHtml } from "../utils/helper.js";

export function renderBrand(siteData = FALLBACK_SITE_DATA, options = {}) {
  const brand = {
    ...FALLBACK_SITE_DATA.brand,
    ...(siteData?.brand || {})
  };
  const logo = {
    ...FALLBACK_SITE_DATA.brand.logo,
    ...(brand.logo || {})
  };
  const href = options.href || "./index.html";
  const label = options.label || `${brand.name} home`;
  const width = Number(logo.width) || FALLBACK_SITE_DATA.brand.logo.width;
  const height = Number(logo.height) || FALLBACK_SITE_DATA.brand.logo.height;

  return `
    <a class="nav-brand" href="${escapeHtml(href)}" aria-label="${escapeHtml(label)}">
      <span class="brand-logo-frame" aria-hidden="true">
        <img class="brand-logo" src="${escapeHtml(logo.src)}" alt="" width="${width}" height="${height}">
      </span>
      <span class="brand-text">
        <strong>${escapeHtml(brand.name)}</strong>
        ${brand.tagline ? `<span>${escapeHtml(brand.tagline)}</span>` : ""}
      </span>
    </a>
  `;
}
