export const qs = (selector, scope = document) => scope.querySelector(selector);

export const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const jsonCache = new Map();

export async function fetchJson(path, fallback = null) {
  if (jsonCache.has(path)) {
    return jsonCache.get(path);
  }

  const request = loadJson(path, fallback);
  jsonCache.set(path, request);
  return request;
}

async function loadJson(path, fallback) {
  try {
    const response = await fetch(path, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Unable to load ${path}: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn(error.message);
    return fallback;
  }
}

export function escapeHtml(value = "") {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

export function toTelHref(phone = "") {
  return `tel:${String(phone).replace(/[^+\d]/g, "")}`;
}

export function initScrollReveal() {
  const elements = qsa(".reveal");

  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((element) => observer.observe(element));
}

export function setText(selector, value) {
  const element = qs(selector);

  if (element && value) {
    element.textContent = value;
  }
}

export function createLoadingState(message = "Loading content...") {
  const element = document.createElement("div");
  element.className = "loading-state";
  element.textContent = message;
  return element;
}

export function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}
