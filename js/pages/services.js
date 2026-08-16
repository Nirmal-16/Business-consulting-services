import { DATA_PATHS, FALLBACK_SERVICES } from "../config.js";
import { clearElement, createLoadingState, escapeHtml, fetchJson, qs } from "../utils/helper.js";

export async function initServicesPage() {
  const industriesContainer = qs("#industries-container");
  const servicesContainer = qs("#services-container");
  const approachContainer = qs("#approach-container");
  const outcomesContainer = qs("#outcomes-container");
  const faqContainer = qs("#faq-container");

  if (!industriesContainer || !servicesContainer) {
    return;
  }

  // Use the new services data
  const raw = await fetchJson(DATA_PATHS.services, FALLBACK_SERVICES);
  
  if (!raw) {
    industriesContainer.appendChild(createLoadingState("No data available."));
    return;
  }

  renderIndustries(industriesContainer, raw.industries || []);
  renderConsultingServices(servicesContainer, raw.consultingServices || []);
  renderApproach(approachContainer, raw.approach || []);
  renderOutcomes(outcomesContainer, raw.clientOutcomes || []);
  renderFaq(faqContainer, raw.faq || []);

  initStaggeredReveal(document.body);
}

function renderIndustries(container, industries) {
  clearElement(container);
  
  if (!industries.length) return;

  const layout = document.createElement("div");
  layout.className = "industry-navigator-layout";

  // Sidebar navigator wrapper (for scroll indication fade)
  const navWrapper = document.createElement("div");
  navWrapper.className = "industry-navigator-wrapper";

  // Sidebar navigator
  const nav = document.createElement("nav");
  nav.className = "industry-navigator";
  
  navWrapper.appendChild(nav);
  
  // Detail view
  const detail = document.createElement("div");
  detail.className = "industry-detail";

  // Sync height function
  const syncHeight = () => {
    // Only apply max-height on desktop view (where flex-direction is column)
    if (window.innerWidth > 900) {
      // Reset first to get natural height of detail
      nav.style.maxHeight = 'none';
      requestAnimationFrame(() => {
        const detailHeight = detail.offsetHeight;
        nav.style.maxHeight = `${detailHeight}px`;
        
        // Check if scrolling is needed to show/hide the fade
        if (nav.scrollHeight > detailHeight) {
          navWrapper.classList.add('can-scroll');
        } else {
          navWrapper.classList.remove('can-scroll');
        }
      });
    } else {
      nav.style.maxHeight = 'none';
      navWrapper.classList.remove('can-scroll');
    }
  };

  // Re-sync on window resize
  window.addEventListener('resize', syncHeight);

  // Add scroll event listener to update fade indicator
  nav.addEventListener('scroll', () => {
    if (nav.scrollHeight - nav.scrollTop <= nav.clientHeight + 5) {
      navWrapper.classList.remove('can-scroll');
    } else {
      navWrapper.classList.add('can-scroll');
    }
  });

  // Render function for detail view
  const renderDetail = (ind) => {
    detail.innerHTML = `
      <div class="industry-card-inner reveal">
        <h3 class="industry-card-title">${escapeHtml(ind.name)}</h3>
        <p class="industry-card-context">${escapeHtml(ind.context)}</p>
        
        <div class="industry-card-section">
          <h4>Typical Challenges</h4>
          <ul class="industry-list">
            ${ind.challenges.map(c => `<li>${escapeHtml(c)}</li>`).join("")}
          </ul>
        </div>

        <div class="industry-card-section">
          <h4>Relevant Consulting</h4>
          <ul class="industry-tags">
            ${ind.consultingAreas.map(c => `<li class="tag">${escapeHtml(c)}</li>`).join("")}
          </ul>
        </div>

        <div class="industry-card-section">
          <h4>Business Outcomes</h4>
          <ul class="industry-list">
            ${ind.outcomes.map(o => `<li>${escapeHtml(o)}</li>`).join("")}
          </ul>
        </div>

        <div class="industry-card-footer">
          <a href="./contact.html" class="btn-primary" style="padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 4px; display: inline-block;">Consult with us</a>
        </div>
      </div>
    `;
    // Re-trigger animation
    detail.querySelector('.reveal').classList.add('is-visible');
    
    // Sync heights after rendering
    syncHeight();
  };

  // Build navigator buttons
  const buttons = [];
  industries.forEach((ind, i) => {
    const btn = document.createElement("button");
    btn.className = "industry-nav-btn";
    btn.textContent = ind.name;
    btn.setAttribute("type", "button");
    
    if (i === 0) {
      btn.classList.add("active");
    }

    btn.addEventListener("click", () => {
      buttons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderDetail(ind);
    });

    buttons.push(btn);
    nav.appendChild(btn);
  });

  // Initial render
  renderDetail(industries[0]);

  layout.appendChild(navWrapper);
  layout.appendChild(detail);
  container.appendChild(layout);
}

function renderConsultingServices(container, services) {
  clearElement(container);

  if (!services.length) return;

  const layout = document.createElement("div");
  layout.className = "services-sliding-layout";

  // Build all panels first
  const panels = [];
  
  services.forEach((srv, i) => {
    const panel = document.createElement("article");
    panel.className = "sliding-panel reveal";
    panel.style.setProperty("--reveal-delay", `${(i % 5) * 100}ms`);
    if (i === 0) panel.classList.add("is-expanded");
    
    // Panel Header (Visible when collapsed, text rotated)
    const header = document.createElement("div");
    header.className = "sliding-panel-header";
    header.innerHTML = `<h3>${escapeHtml(srv.category)}</h3>`;
    
    // Panel Content (Visible when expanded)
    const content = document.createElement("div");
    content.className = "sliding-panel-content";
    content.innerHTML = `
      <div class="sliding-panel-inner">
        <h3 class="panel-main-title">${escapeHtml(srv.category)}</h3>
        <p class="panel-question">"${escapeHtml(srv.question)}"</p>
        
        <div class="panel-body">
          <div class="panel-block">
            <h4>Problems Addressed</h4>
            <ul class="panel-list problems-list">
              ${srv.problems.slice(0, 4).map(p => `<li>${escapeHtml(p)}</li>`).join("")}
              ${srv.problems.length > 4 ? `<li><em>+ ${srv.problems.length - 4} more</em></li>` : ""}
            </ul>
          </div>
          <div class="panel-block">
            <h4>Capabilities & Services</h4>
            <ul class="panel-tags">
              ${srv.services.slice(0, 6).map(s => `<li class="tag">${escapeHtml(s)}</li>`).join("")}
              ${srv.services.length > 6 ? `<li class="tag tag-more">+${srv.services.length - 6}</li>` : ""}
            </ul>
          </div>
        </div>
        
        <div class="panel-footer">
          <div>
            <h4>Business Outcome</h4>
            <p>${escapeHtml(srv.outcome)}</p>
          </div>
          <a href="./contact.html" class="btn-panel-cta" aria-label="Discuss ${escapeHtml(srv.category)}">&rarr;</a>
        </div>
      </div>
    `;

    panel.appendChild(header);
    panel.appendChild(content);

    // Event listener for expanding
    panel.addEventListener("click", () => {
      // Collapse all
      panels.forEach(p => p.classList.remove("is-expanded"));
      // Expand this
      panel.classList.add("is-expanded");
    });
    
    // Optional: hover to expand on desktop feels more fluid
    panel.addEventListener("mouseenter", () => {
      if (window.innerWidth > 900) {
        panels.forEach(p => p.classList.remove("is-expanded"));
        panel.classList.add("is-expanded");
      }
    });

    panels.push(panel);
    layout.appendChild(panel);
  });

  container.appendChild(layout);
}
function renderApproach(container, steps) {
  clearElement(container);

  if (!steps.length) return;

  const wrapper = document.createElement("div");
  wrapper.className = "approach-timeline";

  steps.forEach((step, i) => {
    const item = document.createElement("div");
    item.className = "approach-item reveal";
    item.style.setProperty("--reveal-delay", `${i * 100}ms`);
    item.innerHTML = `
      <div class="approach-step-num">${escapeHtml(step.step)}</div>
      <div class="approach-content">
        <h3 class="approach-title">${escapeHtml(step.title)}</h3>
        <p class="approach-desc">${escapeHtml(step.description)}</p>
        <ul class="approach-focus-list">
          ${step.focus.map(f => `<li>${escapeHtml(f)}</li>`).join("")}
        </ul>
      </div>
    `;
    wrapper.appendChild(item);
  });

  container.appendChild(wrapper);
}

function renderOutcomes(container, outcomes) {
  clearElement(container);

  if (!outcomes.length) return;

  const grid = document.createElement("ul");
  grid.className = "outcomes-grid";

  outcomes.forEach((outcome, i) => {
    const item = document.createElement("li");
    item.className = "outcome-item reveal";
    item.style.setProperty("--reveal-delay", `${(i % 3) * 50}ms`);
    item.innerHTML = `
      <span class="outcome-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
      <span class="outcome-text">${escapeHtml(outcome)}</span>
    `;
    grid.appendChild(item);
  });

  container.appendChild(grid);
}

function renderFaq(container, faqs) {
  clearElement(container);

  if (!faqs.length) return;

  const wrapper = document.createElement("div");
  wrapper.className = "faq-wrapper";

  faqs.forEach((faq, i) => {
    const item = document.createElement("details");
    item.className = "faq-item reveal";
    item.style.setProperty("--reveal-delay", `${i * 50}ms`);
    item.innerHTML = `
      <summary class="faq-question">
        ${escapeHtml(faq.question)}
        <span class="faq-icon" aria-hidden="true">+</span>
      </summary>
      <div class="faq-answer">
        <p>${escapeHtml(faq.answer)}</p>
      </div>
    `;
    
    // Simple custom toggle for + / -
    item.addEventListener('toggle', (e) => {
      const icon = item.querySelector('.faq-icon');
      if (item.open) {
        icon.textContent = '-';
      } else {
        icon.textContent = '+';
      }
    });

    wrapper.appendChild(item);
  });

  container.appendChild(wrapper);
}

function initStaggeredReveal(root) {
  if (!root) {
    return;
  }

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
