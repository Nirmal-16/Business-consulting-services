import { escapeHtml, toTelHref } from "./helper.js";

export function renderContactLinks(contact = {}) {
  return getContactItems(contact).map((item) => {
    if (item.href) {
      return `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`;
    }

    return `<span>${escapeHtml(item.label)}</span>`;
  }).join("");
}

function getContactItems(contact) {
  const items = [];

  if (contact.email) {
    items.push({
      href: `mailto:${contact.email}`,
      label: contact.email
    });
  }

  if (contact.phone) {
    items.push({
      href: toTelHref(contact.phone),
      label: contact.phone
    });
  }

  const offices = Array.isArray(contact.offices) ? contact.offices.join(", ") : contact.offices;

  if (offices) {
    items.push({ label: offices });
  }

  return items;
}
