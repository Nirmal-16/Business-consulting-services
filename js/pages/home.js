import { DATA_PATHS, FALLBACK_SERVICES, FALLBACK_TESTIMONIALS } from "../config.js";
import { clearElement, createLoadingState, fetchJson, qs } from "../utils/helper.js";

export async function initHomePage() {
  await Promise.all([renderServicePreview(), renderTestimonials()]);
}

async function renderServicePreview() {
  const container = qs("#services-preview");

  if (!container) {
    return;
  }

  container.appendChild(createLoadingState("Loading services..."));
  const services = await fetchJson(DATA_PATHS.services, FALLBACK_SERVICES);
  clearElement(container);

  services.slice(0, 3).forEach((service, index) => {
    const card = document.createElement("article");
    card.className = `service-card reveal reveal-delay-${Math.min(index, 2)}`;
    card.innerHTML = `
      <span class="service-card-index">${String(index + 1).padStart(2, "0")}</span>
      <div>
        <h3>${service.title}</h3>
        <p>${service.description}</p>
      </div>
      <a class="text-link" href="./services.html#${service.id || ""}">View service</a>
    `;
    container.appendChild(card);
  });
}

async function renderTestimonials() {
  const container = qs("#testimonials-list");

  if (!container) {
    return;
  }

  container.appendChild(createLoadingState("Loading testimonials..."));
  const testimonials = await fetchJson(DATA_PATHS.testimonials, FALLBACK_TESTIMONIALS);
  clearElement(container);

  testimonials.forEach((testimonial, index) => {
    const card = document.createElement("article");
    card.className = `testimonial-card reveal reveal-delay-${Math.min(index, 2)}`;
    card.innerHTML = `
      <div class="quote-mark" aria-hidden="true">"</div>
      <blockquote>${testimonial.feedback}</blockquote>
      <div class="testimonial-author">
        <strong>${testimonial.name}</strong>
        <span>${testimonial.role}</span>
      </div>
    `;
    container.appendChild(card);
  });
}
