import { DATA_PATHS, FALLBACK_SERVICES } from "../config.js";
import { clearElement, createLoadingState, fetchJson, qs } from "../utils/helper.js";

export async function initServicesPage() {
  const container = qs("#services-list");

  if (!container) {
    return;
  }

  container.appendChild(createLoadingState("Loading services..."));
  const services = await fetchJson(DATA_PATHS.services, FALLBACK_SERVICES);
  clearElement(container);

  services.forEach((service, index) => {
    const card = document.createElement("article");
    card.className = `service-detail-card reveal reveal-delay-${Math.min(index, 2)}`;
    card.innerHTML = `
      <span class="service-detail-index">${String(index + 1).padStart(2, "0")}</span>
      <div class="service-detail-content">
        <h2>${service.title}</h2>
        <p>${service.description}</p>
        <div class="service-detail-columns">
          <div>
            <h3>Process</h3>
            <ol>
              ${service.process.map((step) => `<li>${step}</li>`).join("")}
            </ol>
          </div>
          <div>
            <h3>Outcomes</h3>
            <ul class="outcome-list">
              ${service.outcomes.map((outcome) => `<li>${outcome}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}
