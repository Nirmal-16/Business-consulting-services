import { DATA_PATHS, FALLBACK_CONTACT, FALLBACK_SERVICES } from "../config.js";
import { initContactForm } from "../components/form.js";
import { renderContactLinks } from "../utils/contact.js";
import { fetchJson, qs, setText } from "../utils/helper.js";

export async function initContactPage() {
  await Promise.all([populateServices(), renderContactDetails()]);
  initContactForm();
}

async function populateServices() {
  const select = qs("#service");

  if (!select) {
    return;
  }

  const services = await fetchJson(DATA_PATHS.services, FALLBACK_SERVICES);
  services.forEach((service) => {
    const option = document.createElement("option");
    option.value = service.title;
    option.textContent = service.title;
    select.appendChild(option);
  });
}

async function renderContactDetails() {
  const contact = await fetchJson(DATA_PATHS.contact, FALLBACK_CONTACT);
  const contactList = qs("#contact-list");

  setText("#contact-response-time", contact.responseTime);

  if (contactList) {
    contactList.innerHTML = renderContactLinks(contact);
  }
}
