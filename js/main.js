import { DATA_PATHS, FALLBACK_COMPANY } from "./config.js";
import { renderFooter } from "./components/footer.js";
import { renderNavbar } from "./components/navbar.js";
import { initHomePage } from "./pages/home.js";
import { initServicesPage } from "./pages/services.js";
import { initContactPage } from "./pages/contact.js";
import { clearElement, fetchJson, initScrollReveal, qs, setText } from "./utils/helper.js";

document.addEventListener("DOMContentLoaded", async () => {
  const shellPromise = Promise.all([renderNavbar(), renderFooter()]);
  const page = document.body.dataset.page;
  let pagePromise = Promise.resolve();

  if (page === "home") {
    pagePromise = initHomePage();
  }

  if (page === "services") {
    pagePromise = initServicesPage();
  }

  if (page === "contact") {
    pagePromise = initContactPage();
  }

  if (page === "about") {
    pagePromise = initAboutPage();
  }

  await shellPromise;
  await pagePromise;
  initScrollReveal();

  if (page === "services") {
    const header = document.querySelector(".site-header");
    if (header) {
      document.documentElement.style.setProperty("--header-offset", `${header.offsetHeight}px`);
    }
  }
});

async function initAboutPage() {
  const company = await fetchJson(DATA_PATHS.company, FALLBACK_COMPANY);

  setText("#company-name", company.companyName);
  setText("#company-description", company.description);
  setText("#company-mission", company.mission);
  setText("#company-vision", company.vision);
  setText("#founder-name", company.founder?.name);
  setText("#founder-role", company.founder?.role);
  setText("#founder-bio", company.founder?.bio);
  renderValues(company.values || []);
  renderAdvantages(company.advantages || []);
}

function renderValues(values) {
  const container = qs("#values-grid");

  if (!container) {
    return;
  }

  clearElement(container);
  values.forEach((value, index) => {
    const card = document.createElement("article");
    card.className = `value-card reveal reveal-delay-${Math.min(index, 2)}`;
    card.innerHTML = `
      <span>${String(index + 1).padStart(2, "0")}</span>
      <h3>${value.title}</h3>
      <p>${value.description}</p>
    `;
    container.appendChild(card);
  });
}

function renderAdvantages(advantages) {
  const container = qs("#why-list");

  if (!container) {
    return;
  }

  clearElement(container);
  advantages.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = `why-item reveal reveal-delay-${Math.min(index, 2)}`;
    card.innerHTML = `
      <strong>${item.title}</strong>
      <p>${item.description}</p>
    `;
    container.appendChild(card);
  });
}
