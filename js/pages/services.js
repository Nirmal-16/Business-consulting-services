import { DATA_PATHS, FALLBACK_SERVICES } from "../config.js";
import { clearElement, createLoadingState, escapeHtml, fetchJson, qs } from "../utils/helper.js";

const SECTIONS = [
  { key: "executiveOverview", label: "Executive Overview", type: "prose" },
  { key: "audience", label: "Who This Service Is For", type: "list" },
  { key: "challenges", label: "Key Business Challenges We Address", type: "list" },
  { key: "framework", label: "Our Advisory Framework", type: "framework" },
  { key: "tools", label: "Tools & Analytical Models Used", type: "tags" },
  { key: "deliverables", label: "Tangible Deliverables", type: "deliverables" },
  { key: "outcomes", label: "Expected Outcomes", type: "outcomes" },
  { key: "engagement", label: "Engagement Structure", type: "engagement" },
  { key: "confidentiality", label: "Risk & Confidentiality", type: "confidentiality" },
  { key: "industries", label: "Industries Served Under This Domain", type: "industries" },
  { key: "faq", label: "Frequently Asked Questions", type: "faq" }
];

const DOMAIN_TAB_LABELS = {
  "business-strategy": "Strategy",
  "operations-optimization": "Operations",
  "digital-transformation": "Digital",
  "financial-advisory": "Finance",
  "market-expansion": "Expansion",
  "change-management": "Change"
};

const SECTION_NAV_LABELS = {
  executiveOverview: "Overview",
  audience: "Who it's for",
  challenges: "Challenges",
  framework: "Framework",
  tools: "Tools & models",
  deliverables: "Deliverables",
  outcomes: "Outcomes",
  engagement: "Engagement",
  confidentiality: "Risk & privacy",
  industries: "Industries",
  faq: "FAQ"
};

let servicesCache = [];
let activeId = "";
let frameworkScrollCleanup = null;
let sectionNavCleanup = null;

export async function initServicesPage() {
  const nav = qs("#domain-nav");
  const detail = qs("#domain-detail");

  if (!nav || !detail) {
    return;
  }

  detail.appendChild(createLoadingState("Loading service domains..."));
  const raw = await fetchJson(DATA_PATHS.services, FALLBACK_SERVICES);
  servicesCache = normalizeServices(raw);
  clearElement(detail);

  if (!servicesCache.length) {
    detail.appendChild(createLoadingState("No service domains available."));
    return;
  }

  renderDomainNav(nav, servicesCache);
  activeId = resolveInitialId(servicesCache);
  selectDomain(activeId, { updateHash: false });

  window.addEventListener("hashchange", () => {
    const id = resolveInitialId(servicesCache);
    if (id !== activeId) {
      selectDomain(id, { updateHash: false });
    }
  });

  await waitForSiteHeader();
  setupHeaderOffsetSync();
}

function resolveInitialId(services) {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash && services.some((s) => s.id === hash)) {
    return hash;
  }
  return services[0]?.id || "";
}

function renderDomainNav(nav, services) {
  clearElement(nav);
  services.forEach((service) => {
    const button = document.createElement("button");
    const tabLabel = DOMAIN_TAB_LABELS[service.id] || getShortTitle(service.title);
    button.type = "button";
    button.className = "domain-tab";
    button.dataset.domainId = service.id;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", "false");
    button.setAttribute("title", service.title);
    button.textContent = tabLabel;
    button.addEventListener("click", () => selectDomain(service.id));
    nav.appendChild(button);
  });
}

function selectDomain(id, { updateHash = true } = {}) {
  const service = servicesCache.find((item) => item.id === id);
  if (!service) {
    return;
  }

  activeId = id;
  const detail = qs("#domain-detail");
  const navItems = document.querySelectorAll(".domain-tab");

  navItems.forEach((item) => {
    const isActive = item.dataset.domainId === id;
    item.classList.toggle("is-active", isActive);
    item.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  if (updateHash) {
    const nextHash = `#${id}`;
    if (window.location.hash !== nextHash) {
      history.replaceState(null, "", nextHash);
    }
  }

  sectionNavCleanup?.();
  clearElement(detail);
  const article = renderServiceDetail(service);
  detail.appendChild(article);
  document.title = `${service.title} | BCS Advisory`;

  renderSectionNav(service, article);
  initSectionNav(article);

  const activeButton = document.querySelector(`.domain-tab[data-domain-id="${id}"]`);
  activeButton?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });

  initStaggeredReveal(article);
}

function initStaggeredReveal(root) {
  if (!root) {
    return;
  }

  root.classList.add("is-visible");

  const elements = [...root.querySelectorAll(".reveal")];
  if (!elements.length) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
  );

  requestAnimationFrame(() => {
    elements.forEach((el) => observer.observe(el));
  });
}

function sectionHasContent(service, section) {
  const data = service[section.key];

  switch (section.type) {
    case "prose":
    case "list":
    case "tags":
    case "deliverables":
    case "outcomes":
    case "industries":
    case "faq":
      return Array.isArray(data) && data.length > 0;
    case "framework":
      return Array.isArray(service.framework) && service.framework.length > 0;
    case "engagement":
      return Boolean(service.engagement);
    case "confidentiality":
      return Boolean(service.confidentiality);
    default:
      return false;
  }
}

function getSectionNavLabel(service, section) {
  if (section.key === "framework") {
    const label = service.frameworkLabel || section.label;
    return label.replace(/^Our\s+/i, "").replace(/\s+Framework$/i, "").trim() || "Framework";
  }

  return SECTION_NAV_LABELS[section.key] || section.label;
}

function getActiveSections(service) {
  return SECTIONS.filter((section) => sectionHasContent(service, section)).map((section) => ({
    key: section.key,
    label: getSectionNavLabel(service, section)
  }));
}

function renderSectionNav(service, article) {
  const aside = qs("#domain-section-aside");
  const nav = qs("#domain-section-nav");
  if (!aside || !nav) {
    return;
  }

  const sections = getActiveSections(service);
  clearElement(nav);

  if (!sections.length) {
    aside.hidden = true;
    return;
  }

  aside.hidden = false;
  const list = document.createElement("ul");
  list.className = "domain-section-nav-list";

  sections.forEach((section, index) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.className = `domain-section-nav-link${index === 0 ? " is-active" : ""}`;
    link.href = `#${section.key}`;
    link.dataset.sectionId = section.key;
    link.textContent = section.label;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const target = article.querySelector(`#${section.key}`);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    item.appendChild(link);
    list.appendChild(item);
  });

  nav.appendChild(list);
}

function initSectionNav(article) {
  sectionNavCleanup?.();
  sectionNavCleanup = null;

  const nav = qs("#domain-section-nav");
  if (!nav || !article) {
    return;
  }

  const links = [...nav.querySelectorAll(".domain-section-nav-link")];
  const blocks = links
    .map((link) => article.querySelector(`#${link.dataset.sectionId}`))
    .filter(Boolean);

  if (!blocks.length) {
    return;
  }

  const setActiveLink = (id) => {
    links.forEach((link) => {
      const isActive = link.dataset.sectionId === id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

      if (visible.length) {
        setActiveLink(visible[0].target.id);
      }
    },
    {
      root: null,
      rootMargin: "-20% 0px -62% 0px",
      threshold: [0, 0.12, 0.35]
    }
  );

  blocks.forEach((block) => observer.observe(block));

  sectionNavCleanup = () => {
    observer.disconnect();
  };

  setActiveLink(blocks[0].id);
}

function renderServiceDetail(service) {
  const root = document.createElement("article");
  root.className = "domain-article reveal";
  root.id = service.id;

  root.innerHTML = `
    <header class="domain-hero">
      <div class="domain-hero-accent" aria-hidden="true"></div>
      <div class="domain-hero-bg" aria-hidden="true"></div>
      <div class="domain-hero-inner">
        <p class="domain-hero-eyebrow">Advisory Domain</p>
        <h2 class="domain-hero-title">${escapeHtml(service.title)}</h2>
        <p class="domain-hero-lead">${escapeHtml(service.subheading)}</p>
        <a class="btn btn-primary" href="${escapeHtml(service.cta?.href || "./contact.html")}">${escapeHtml(service.cta?.label || "Request Consultation")}</a>
      </div>
    </header>
    <div class="domain-sections">${renderSections(service)}</div>
  `;

  initFaqAccordion(root);
  initFrameworkRoadmap(root);
  return root;
}

function renderSections(service) {
  return SECTIONS.map((section) => renderSection(service, section)).join("");
}

function renderSection(service, section) {
  const anchor = section.key;

  switch (section.type) {
    case "prose":
      return renderProseSection(section.label, anchor, service.executiveOverview, service);
    case "list":
      return renderListSection(section.label, anchor, service[section.key]);
    case "framework":
      return renderFrameworkSection(service.frameworkLabel || section.label, anchor, service.framework, service.id);
    case "tags":
      return renderTagsSection(section.label, anchor, service.tools);
    case "deliverables":
      return renderDeliverablesSection(section.label, anchor, service.deliverables);
    case "outcomes":
      return renderOutcomesSection(section.label, anchor, service.outcomes);
    case "engagement":
      return renderEngagementSection(section.label, anchor, service.engagement);
    case "confidentiality":
      return renderConfidentialitySection(section.label, anchor, service.confidentiality);
    case "industries":
      return renderIndustriesSection(section.label, anchor, service.industries);
    case "faq":
      return renderFaqSection(section.label, anchor, service.faq);
    default: 
      return "";
  }
}

function renderBlockHead(label, anchor) {
  return `
      <div class="domain-block-head">
        <h3 class="domain-block-title" id="${anchor}-heading">${escapeHtml(label)}</h3>
      </div>
  `;
}

function renderProseSection(label, anchor, paragraphs = [], service = {}) {
  if (!paragraphs?.length) {
    return "";
  }

  const stats = [
    { value: service.framework?.length || 0, label: "Stage framework" },
    { value: service.deliverables?.length || 0, label: "Tangible deliverables" },
    { value: service.outcomes?.length || 0, label: "Expected outcomes" }
  ].filter((s) => s.value > 0);

  return `
    <section class="domain-block domain-block-prose reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <div class="prose-split">
        <div class="prose-split-main domain-prose">
          ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
        </div>
        ${stats.length ? `
          <aside class="prose-split-aside reveal reveal-delay-1" aria-label="Engagement at a glance">
            <p class="prose-split-eyebrow">At a glance</p>
            <ul class="prose-split-stats">
              ${stats.map((s) => `
                <li>
                  <strong>${s.value}</strong>
                  <span>${escapeHtml(s.label)}</span>
                </li>
              `).join("")}
            </ul>
          </aside>
        ` : ""}
      </div>
    </section>
  `;
}

function renderListSection(label, anchor, items = []) {
  if (!items?.length) {
    return "";
  }

  const isAudience = anchor === "audience";
  const variantClass = isAudience ? "domain-point-grid--audience" : "domain-point-grid--challenges";
  const cardVariant = isAudience ? "domain-point-card--elevated" : "domain-point-card--accent";
  const intro = isAudience
    ? "Tailored advisory for leadership teams driving measurable impact."
    : "Common pressures we resolve through structured engagement.";

  return `
    <section class="domain-block domain-block-points reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <p class="domain-block-intro">${escapeHtml(intro)}</p>
      <ul class="domain-point-grid ${variantClass}">
        ${items.map((item, i) => `
          <li class="domain-point-card ${cardVariant} reveal" style="--reveal-delay:${i * 60}ms">
            <span class="domain-point-card-num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
            <span class="domain-point-card-text">${escapeHtml(item)}</span>
          </li>
        `).join("")}
      </ul>
    </section>
  `;
}

function renderFrameworkSection(label, anchor, phases = [], serviceId = "") {
  if (!phases?.length) {
    return "";
  }

  const mapId = `framework-stack-${anchor}`;
  const stackTag = frameworkStackTag(label, serviceId);
  const curvedShell = serviceId === "market-expansion";
  const shellClass = curvedShell ? " framework-stack-shell--curved" : "";

  const panelsMarkup = phases
    .map(
      (phase, i) => `
        <article
          class="framework-stack-panel${i === 0 ? " is-active" : ""}"
          id="framework-stage-${anchor}-${phase.phase}"
          data-step-index="${i}"
          role="tabpanel"
          aria-hidden="${i === 0 ? "false" : "true"}"
        >
          <p class="framework-stack-panel-stage">Stage ${toRomanNumeral(phase.phase)}</p>
          <h3 class="framework-stack-panel-title">${escapeHtml(phase.title)}</h3>
          <p class="framework-stack-panel-lead">${escapeHtml(phase.deliverable)}</p>
          <ul class="framework-stack-list">
            ${phase.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
          <p class="framework-stack-output">
            <span>Key deliverable</span>
            ${escapeHtml(phase.deliverable)}
          </p>
        </article>
      `
    )
    .join("");

  const ticksMarkup = phases
    .map(
      (_, i) =>
        `<button type="button" class="framework-stack-tick${i === 0 ? " is-active" : ""}" data-step-index="${i}" aria-label="Go to stage ${i + 1}"></button>`
    )
    .join("");

  const waveMarkup = curvedShell
    ? `
      <svg class="framework-stack-wave framework-stack-wave--top" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,48 C360,8 720,8 1080,28 C1260,38 1380,42 1440,32 L1440,0 L0,0 Z" fill="currentColor"/>
      </svg>
      <svg class="framework-stack-wave framework-stack-wave--bottom" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,0 C360,40 720,40 1080,20 C1260,10 1380,6 1440,16 L1440,48 L0,48 Z" fill="currentColor"/>
      </svg>
    `
    : "";

  return `
    <section class="domain-block domain-block-framework domain-block-framework--stack reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <p class="domain-block-intro domain-block-intro--stack">Scroll to explore each stage — the stack highlights your position and reveals the corresponding advisory detail.</p>
      <div class="framework-stack${curvedShell ? " framework-stack--curved" : ""}" data-framework-roadmap data-phase-count="${phases.length}" style="--phase-count: ${phases.length}">
        <div class="framework-stack-scroll" aria-hidden="true"></div>
        <div class="framework-stack-pin">
          <div class="framework-stack-shell${shellClass}">
            ${waveMarkup}
            <div class="framework-stack-grid">
              <div class="framework-stack-content">
                <p class="framework-stack-tag">${escapeHtml(stackTag)}</p>
                <div class="framework-stack-panels" role="tablist" aria-label="${escapeHtml(label)} stages">
                  ${panelsMarkup}
                </div>
                <div class="framework-stack-progress" aria-hidden="true">${ticksMarkup}</div>
              </div>
              <div class="framework-stack-visual">
                ${renderFrameworkPlateStack(phases, mapId)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function frameworkStackTag(label, serviceId) {
  if (serviceId === "digital-transformation") {
    return "# THE DIGITAL STACK";
  }
  if (serviceId === "market-expansion") {
    return "# THE EXPANSION STACK";
  }
  const core = label.replace(/^Our\s+/i, "").replace(/\s+Framework$/i, "").trim();
  return `# THE ${core.toUpperCase()} STACK`;
}

function frameworkPlateLabel(title = "") {
  const rules = [
    [/assess|maturity|screen/i, "ASSESS"],
    [/roadmap|strategic/i, "ROADMAP"],
    [/govern/i, "GOVERN"],
    [/operating.*invest|investment planning/i, "INVEST"],
    [/adopt|change/i, "ADOPTION"],
    [/value|realization|execution/i, "VALUE"],
    [/valid|customer|channel/i, "VALIDATE"],
    [/go-to-market|gtm/i, "GTM"],
    [/launch/i, "LAUNCH"],
    [/diagnos|discover/i, "DISCOVER"],
    [/design|architect/i, "DESIGN"],
    [/implement|deliver/i, "DELIVER"],
    [/optim|sustain/i, "OPTIMIZE"]
  ];

  for (const [pattern, plateLabel] of rules) {
    if (pattern.test(title)) {
      return plateLabel;
    }
  }

  const word = title.replace(/&/g, " ").split(/\s+/).find((part) => part.length > 3);
  return (word || title).slice(0, 12).toUpperCase();
}

function renderFrameworkPlateStack(phases, mapId) {
  const count = phases.length;
  const startY = 36;
  const step = count > 4 ? 48 : 54;
  const viewH = startY + count * step + 40;

  const plates = phases
    .map((phase, i) => {
      const y = startY + i * step;
      const plateText = frameworkPlateLabel(phase.title);
      const activeClass = i === 0 ? " is-active" : "";

      return `
        <g class="framework-plate${activeClass}" data-step-index="${i}" role="button" tabindex="0" aria-label="Stage ${toRomanNumeral(phase.phase)}: ${escapeHtml(phase.title)}">
          <g transform="translate(180 ${y})">
            <path class="framework-plate-shadow" d="M -78 8 L 0 44 L 78 8 L 0 -28 Z"/>
            <path class="framework-plate-top" d="M -78 0 L 0 -36 L 78 0 L 0 36 Z" fill="url(#${mapId}-plate-top)"/>
            <path class="framework-plate-side" d="M -78 0 L 0 36 L 78 0 L 0 -36 Z" fill="url(#${mapId}-plate-side)"/>
            <text class="framework-plate-label" x="0" y="5" text-anchor="middle">${escapeHtml(plateText)}</text>
          </g>
        </g>
      `;
    })
    .join("");

  return `
    <svg class="framework-plate-stack-svg" viewBox="0 0 360 ${viewH}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="${mapId}-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="0.75"/>
        </pattern>
        <linearGradient id="${mapId}-plate-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="rgba(255,255,255,0.22)"/>
          <stop offset="100%" stop-color="rgba(255,255,255,0.06)"/>
        </linearGradient>
        <linearGradient id="${mapId}-plate-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(11,60,93,0.5)"/>
          <stop offset="100%" stop-color="rgba(6,42,67,0.85)"/>
        </linearGradient>
        <filter id="${mapId}-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="rgba(200,169,110,0.85)"/>
        </filter>
      </defs>
      <rect width="360" height="${viewH}" fill="url(#${mapId}-grid)"/>
      <ellipse cx="180" cy="${viewH - 24}" rx="100" ry="14" fill="rgba(0,0,0,0.2)"/>
      ${plates}
    </svg>
  `;
}

function renderTagsSection(label, anchor, tools = []) {
  if (!tools?.length) {
    return "";
  }

  return `
    <section class="domain-block domain-block-tools reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <p class="domain-block-intro">Frameworks and analytical models applied during this engagement.</p>
      <ul class="tool-card-grid">
        ${tools.map((tool, i) => `
          <li class="tool-card reveal" style="--reveal-delay:${i * 50}ms">
            <span class="tool-card-icon" aria-hidden="true">${toolIcon(i)}</span>
            <span class="tool-card-text">${escapeHtml(tool)}</span>
          </li>
        `).join("")}
      </ul>
    </section>
  `;
}

function toolIcon(index) {
  const icons = [
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-9 4 18 3-9h4"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v6"/><path d="M12 16v6"/><circle cx="12" cy="12" r="4"/><path d="M2 12h6M16 12h6"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 3"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5l8 5 8-5v14"/><path d="M4 19h16"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 6v6c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-4Z"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M6 9v3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V9"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11V7a3 3 0 0 1 6 0v4"/><rect x="5" y="11" width="14" height="10" rx="2"/></svg>`
  ];
  return icons[index % icons.length];
}

function renderDeliverablesSection(label, anchor, items = []) {
  if (!items?.length) {
    return "";
  }

  return `
    <section class="domain-block domain-block-deliverables reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <div class="deliverables-sheet">
        <p class="deliverables-sheet-label">Included in every engagement</p>
        <ul class="deliverables-lines">
          ${items.map((item) => `
            <li class="deliverables-line">
              <span class="deliverables-line-mark" aria-hidden="true"></span>
              <span class="deliverables-line-text">${escapeHtml(item)}</span>
            </li>
          `).join("")}
        </ul>
      </div>
    </section>
  `;
}

function renderOutcomesSection(label, anchor, items = []) {
  if (!items?.length) {
    return "";
  }

  return `
    <section class="domain-block domain-block-outcomes reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <p class="domain-block-intro">Measurable shifts organizations typically realize.</p>
      <ul class="domain-outcome-list">
        ${items.map((item, i) => `
          <li class="domain-outcome-item reveal" style="--reveal-delay:${i * 60}ms">
            <span class="domain-outcome-mark" aria-hidden="true"></span>
            <span class="domain-outcome-text">${escapeHtml(item)}</span>
          </li>
        `).join("")}
      </ul>
    </section>
  `;
}

function renderEngagementSection(label, anchor, engagement = {}) {
  if (!engagement) {
    return "";
  }

  return `
    <section class="domain-block domain-block-engagement reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <div class="engagement-model">
        <div class="engagement-duration">
          <div class="engagement-duration-visual" aria-hidden="true">${engagementIcon("calendarWeeks")}</div>
          <div class="engagement-duration-copy">
            <span class="engagement-duration-label">Typical engagement duration</span>
            ${renderEngagementDuration(engagement.duration)}
          </div>
        </div>
        <div class="engagement-panels">
          <article class="engagement-panel engagement-panel--types">
            <header class="engagement-panel-head">
              <span class="engagement-panel-icon" aria-hidden="true">${engagementIcon("formats")}</span>
              <h4>Engagement formats</h4>
            </header>
            <ul class="engagement-panel-list">
              ${(engagement.types || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
            </ul>
          </article>
          <article class="engagement-panel engagement-panel--governance">
            <header class="engagement-panel-head">
              <span class="engagement-panel-icon" aria-hidden="true">${engagementIcon("governance")}</span>
              <h4>Governance &amp; cadence</h4>
            </header>
            <ul class="engagement-panel-list">
              ${(engagement.governance || []).map((g) => `<li>${escapeHtml(g)}</li>`).join("")}
            </ul>
          </article>
        </div>
      </div>
    </section>
  `;
}

function renderEngagementDuration(duration = "") {
  const parsed = parseEngagementDuration(duration);

  if (!parsed) {
    return `<p class="engagement-duration-fallback">${escapeHtml(duration)}</p>`;
  }

  const note = parsed.note
    ? `<span class="engagement-duration-note">${escapeHtml(parsed.note)}</span>`
    : "";

  return `
    <p class="engagement-duration-value">
      <span class="engagement-duration-range">${escapeHtml(parsed.range)}</span>
      <span class="engagement-duration-unit">${escapeHtml(parsed.unit)}</span>
    </p>
    ${note}
  `;
}

function parseEngagementDuration(duration = "") {
  const text = String(duration).trim();
  const match = text.match(/^([\d\s–\-—]+)\s*(Weeks?)\s*(?:\(([^)]+)\))?/i);

  if (!match) {
    return null;
  }

  return {
    range: match[1].replace(/\s+/g, "").trim(),
    unit: match[2],
    note: match[3] ? match[3].trim() : ""
  };
}

function engagementIcon(name) {
  const icons = {
    calendarWeeks: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M3 10h18" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v3M16 3v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="6" y="12.5" width="3" height="2" rx="0.5" fill="currentColor"/><rect x="10.5" y="12.5" width="3" height="2" rx="0.5" fill="currentColor" opacity="0.55"/><rect x="15" y="12.5" width="3" height="2" rx="0.5" fill="currentColor" opacity="0.55"/><rect x="6" y="16" width="3" height="2" rx="0.5" fill="currentColor" opacity="0.55"/><rect x="10.5" y="16" width="3" height="2" rx="0.5" fill="currentColor"/></svg>`,
    duration: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.5V12l3.25 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    formats: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 12.5 12 17l8-4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 17.5 12 22l8-4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    governance: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 6h8M8 10h8M8 14h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M9 3V5a3 3 0 0 0 6 0V3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`
  };

  return icons[name] || "";
}

function renderConfidentialitySection(label, anchor, text = "") {
  if (!text) {
    return "";
  }

  return `
    <section class="domain-block domain-block-accent reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <p class="domain-confidentiality">${escapeHtml(text)}</p>
    </section>
  `;
}

function renderIndustriesSection(label, anchor, industries = []) {
  if (!industries?.length) {
    return "";
  }

  return `
    <section class="domain-block domain-block-industries reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <p class="domain-block-intro">Sectors where this advisory model has been deployed.</p>
      <ul class="industry-card-grid">
        ${industries.map((ind, i) => `
          <li class="industry-card reveal" style="--reveal-delay:${i * 50}ms">
            <span class="industry-card-mark" aria-hidden="true"></span>
            <span class="industry-card-text">${escapeHtml(ind)}</span>
          </li>
        `).join("")}
      </ul>
    </section>
  `;
}

function renderFaqSection(label, anchor, faq = []) {
  if (!faq?.length) {
    return "";
  }

  return `
    <section class="domain-block domain-block-faq reveal" id="${anchor}" aria-labelledby="${anchor}-heading">
      ${renderBlockHead(label, anchor)}
      <div class="faq-list" data-faq>
        ${faq
          .map(
            (item, i) => `
          <div class="faq-item">
            <h4 class="faq-question">
              <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="faq-a-${anchor}-${i}" id="faq-q-${anchor}-${i}">
                <span class="faq-q-text">${escapeHtml(item.question)}</span>
                <span class="faq-icon" aria-hidden="true"></span>
              </button>
            </h4>
            <div class="faq-answer" id="faq-a-${anchor}-${i}" role="region" aria-labelledby="faq-q-${anchor}-${i}" hidden>
              <p>${escapeHtml(item.answer)}</p>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    </section>
  `;
}

function initFaqAccordion(root) {
  const triggers = root.querySelectorAll(".faq-trigger");
  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const answer = root.querySelector(`#${trigger.getAttribute("aria-controls")}`);
      const item = trigger.closest(".faq-item");

      root.querySelectorAll(".faq-trigger").forEach((other) => {
        if (other !== trigger) {
          other.setAttribute("aria-expanded", "false");
          const otherAnswer = root.querySelector(`#${other.getAttribute("aria-controls")}`);
          otherAnswer?.setAttribute("hidden", "");
          other.closest(".faq-item")?.classList.remove("is-open");
        }
      });

      if (expanded) {
        trigger.setAttribute("aria-expanded", "false");
        answer?.setAttribute("hidden", "");
        item?.classList.remove("is-open");
      } else {
        trigger.setAttribute("aria-expanded", "true");
        answer?.removeAttribute("hidden");
        item?.classList.add("is-open");
      }
    });
  });
}

function getFrameworkStickyTop() {
  const headerOffset = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue("--header-offset")
  );
  return (Number.isNaN(headerOffset) ? 76 : headerOffset) + 12;
}

function getFrameworkPinHeight(stack) {
  return stack.querySelector(".framework-stack-pin")?.offsetHeight || 0;
}

function syncFrameworkStackHeight(stack, phaseCount) {
  const pin = stack.querySelector(".framework-stack-pin");
  if (!pin) {
    return 0;
  }

  const pinHeight = pin.offsetHeight;

  if (!pinHeight || phaseCount <= 1) {
    stack.style.setProperty("--stack-scroll-track", "0px");
    stack.style.removeProperty("--stack-step");
    stack.style.removeProperty("height");
    return pinHeight;
  }

  const step = Math.round(Math.min(100, Math.max(56, window.innerHeight * 0.07)));
  const scrollTrack = (phaseCount - 1) * step;

  stack.style.setProperty("--stack-step", `${step}px`);
  stack.style.setProperty("--stack-scroll-track", `${scrollTrack}px`);
  stack.style.removeProperty("height");

  return pinHeight;
}

function getFrameworkScrollMetrics(stack) {
  const stickyTop = getFrameworkStickyTop();
  const stackRect = stack.getBoundingClientRect();
  const pinHeight = getFrameworkPinHeight(stack);
  const scrollTrack = Number.parseFloat(
    getComputedStyle(stack).getPropertyValue("--stack-scroll-track")
  ) || 0;
  const scrollable = Math.max(1, scrollTrack || stack.offsetHeight - pinHeight);
  const scrolled = Math.min(scrollable, Math.max(0, stickyTop - stackRect.top));

  return { stickyTop, scrollable, scrolled, pinHeight, scrollTrack };
}

function initFrameworkRoadmap(root) {
  frameworkScrollCleanup?.();
  frameworkScrollCleanup = null;

  const stack = root.querySelector("[data-framework-roadmap]");
  if (!stack) {
    return;
  }

  const phaseCount = Number(stack.dataset.phaseCount) || 0;
  const panels = [...stack.querySelectorAll(".framework-stack-panel")];
  const plates = [...stack.querySelectorAll(".framework-plate")];
  const ticks = [...stack.querySelectorAll(".framework-stack-tick")];

  const setActiveIndex = (index) => {
    const safeIndex = Math.max(0, Math.min(index, phaseCount - 1));
    stack.dataset.activeIndex = String(safeIndex);

    panels.forEach((panel) => {
      const stepIndex = Number(panel.dataset.stepIndex);
      const isActive = stepIndex === safeIndex;
      panel.classList.toggle("is-active", isActive);
      panel.setAttribute("aria-hidden", isActive ? "false" : "true");
    });

    plates.forEach((plate) => {
      const stepIndex = Number(plate.dataset.stepIndex);
      plate.classList.toggle("is-active", stepIndex === safeIndex);
      plate.classList.toggle("is-complete", stepIndex < safeIndex);
    });

    ticks.forEach((tick) => {
      const stepIndex = Number(tick.dataset.stepIndex);
      tick.classList.toggle("is-active", stepIndex === safeIndex);
      tick.classList.toggle("is-complete", stepIndex < safeIndex);
    });
  };

  const indexFromScroll = () => {
    if (phaseCount <= 1) {
      return 0;
    }

    const { stickyTop, scrollable, scrolled, pinHeight } = getFrameworkScrollMetrics(stack);
    const stackRect = stack.getBoundingClientRect();

    if (stackRect.top > stickyTop) {
      return 0;
    }

    if (stackRect.bottom <= stickyTop + pinHeight) {
      return phaseCount - 1;
    }

    const progress = scrolled / scrollable;
    return Math.min(phaseCount - 1, Math.round(progress * (phaseCount - 1)));
  };

  const activateFromScroll = () => {
    const stackRect = stack.getBoundingClientRect();

    if (stackRect.bottom < 0) {
      setActiveIndex(phaseCount - 1);
      return;
    }

    if (stackRect.top > window.innerHeight) {
      setActiveIndex(0);
      return;
    }

    setActiveIndex(indexFromScroll());
  };

  const scrollToStep = (index) => {
    const safeIndex = Math.max(0, Math.min(index, phaseCount - 1));

    if (phaseCount <= 1) {
      setActiveIndex(0);
      return;
    }

    syncFrameworkStackHeight(stack, phaseCount);
    const { stickyTop, scrollable } = getFrameworkScrollMetrics(stack);
    const stackTop = window.scrollY + stack.getBoundingClientRect().top;
    const progress = safeIndex / (phaseCount - 1);
    const targetTop = stackTop - stickyTop + progress * scrollable;

    window.scrollTo({ top: targetTop, behavior: "smooth" });
    setActiveIndex(safeIndex);
  };

  plates.forEach((plate) => {
    const activatePlate = () => {
      const index = Number(plate.dataset.stepIndex);
      if (!Number.isNaN(index)) {
        scrollToStep(index);
      }
    };

    plate.addEventListener("click", activatePlate);
    plate.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activatePlate();
      }
    });
  });

  ticks.forEach((tick) => {
    tick.addEventListener("click", () => {
      const index = Number(tick.dataset.stepIndex);
      if (!Number.isNaN(index)) {
        scrollToStep(index);
      }
    });
  });

  let scrollFrame = 0;
  const onScroll = () => {
    if (scrollFrame) {
      return;
    }
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      activateFromScroll();
    });
  };

  const measureStack = () => {
    syncFrameworkStackHeight(stack, phaseCount);
    activateFromScroll();
  };

  const onResize = () => {
    measureStack();
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  frameworkScrollCleanup = () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    if (scrollFrame) {
      window.cancelAnimationFrame(scrollFrame);
    }
  };

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      measureStack();
      setActiveIndex(0);
    });
  });
}

function truncate(text = "", max = 80) {
  const value = String(text);
  return value.length <= max ? value : `${value.slice(0, max - 1)}…`;
}

function normalizeServices(services = []) {
  return services.map((service, index) => ({
    ...service,
    id: service.id || slugify(service.title) || `service-${index + 1}`
  }));
}

function slugify(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toRomanNumeral(value) {
  const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const index = Number(value) - 1;
  return numerals[index] || String(value);
}

async function waitForSiteHeader(maxWaitMs = 2500) {
  const started = Date.now();

  while (!document.querySelector(".site-header") && Date.now() - started < maxWaitMs) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
}

function setupHeaderOffsetSync() {
  const sync = () => {
    const header = document.querySelector(".site-header");
    if (header) {
      document.documentElement.style.setProperty("--header-offset", `${header.offsetHeight}px`);
    }
  };

  sync();
  window.addEventListener("resize", sync, { passive: true });

  const header = document.querySelector(".site-header");
  if (header && "ResizeObserver" in window) {
    new ResizeObserver(sync).observe(header);
  } else {
    window.setTimeout(sync, 120);
    window.setTimeout(sync, 400);
  }
}

function getShortTitle(title = "") {
  const primary = String(title).split("&")[0].trim();
  const words = primary.split(/\s+/);

  if (words.length <= 3) {
    return primary;
  }

  return words.slice(0, 3).join(" ");
}
