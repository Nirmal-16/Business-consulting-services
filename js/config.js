export const SITE_CONFIG = {
  name: "BCS Advisory",
  tagline: "Business Consulting Studio",
  email: "hello@bcsadvisory.com",
  phone: "+1 (800) 555-0192",
  offices: "New York, London, Singapore",
  copyrightSuffix: "All rights reserved.",
  legalLinks: [
    { label: "Privacy Policy" },
    { label: "Terms of Service" }
  ]
};

export const NAV_LINKS = [
  { label: "Home", href: "./index.html", page: "home" },
  { label: "About", href: "./about.html", page: "about" },
  { label: "Services", href: "./services.html", page: "services" },
  { label: "Case Studies", href: "./services.html", page: "services" },
  { label: "Contact", href: "./contact.html", page: "contact" }
];

export const DATA_PATHS = {
  site: "./data/data.json",
  index: "./data/index.json",
  services: "./data/services.json",
  testimonials: "./data/testimonials.json",
  company: "./data/company.json",
  contact: "./data/contact.json"
};

export const FALLBACK_SITE_DATA = {
  brand: {
    name: SITE_CONFIG.name,
    tagline: SITE_CONFIG.tagline,
    logo: {
      src: "./assets/images/logo/bcs-logo.svg",
      width: 42,
      height: 42
    }
  }
};

export const FALLBACK_INDEX = {
  name: SITE_CONFIG.name,
  description: "Senior-led strategy, operations, finance, and transformation consulting for companies that need practical momentum."
};

export const FALLBACK_CONTACT = {
  email: SITE_CONFIG.email,
  phone: SITE_CONFIG.phone,
  offices: SITE_CONFIG.offices,
  responseTime: "We respond within one business day."
};

export const FALLBACK_SERVICES = [
  {
    title: "Business Strategy",
    description: "Clarify your market position, growth priorities, and board-level choices with a practical strategy your team can execute.",
    process: ["Executive diagnosis", "Market and competitor review", "Strategic option design", "90-day operating roadmap"],
    outcomes: ["Clear growth thesis", "Prioritized initiatives", "Decision-ready executive narrative"]
  },
  {
    title: "Operations Optimization",
    description: "Improve margins, speed, and accountability by redesigning workflows, metrics, and management cadence.",
    process: ["Process mapping", "Cost and capacity analysis", "Operating rhythm design", "Implementation sprint planning"],
    outcomes: ["Reduced waste", "Cleaner accountability", "Improved throughput"]
  },
  {
    title: "Digital Transformation",
    description: "Modernize systems, data, and customer journeys without losing sight of business value and adoption.",
    process: ["Digital maturity assessment", "Technology roadmap", "Change readiness plan", "Adoption governance"],
    outcomes: ["Higher digital adoption", "Better data visibility", "Lower transformation risk"]
  },
  {
    title: "Financial Advisory",
    description: "Strengthen profitability, capital allocation, and performance management with finance-led decision support.",
    process: ["Financial baseline", "Scenario modeling", "Dashboard design", "Capital allocation recommendations"],
    outcomes: ["Improved margin visibility", "Sharper investment choices", "Better board reporting"]
  },
  {
    title: "Market Expansion",
    description: "Evaluate and launch new markets, channels, or segments with disciplined research and practical go-to-market planning.",
    process: ["Market screening", "Customer validation", "Entry strategy", "Launch roadmap"],
    outcomes: ["Validated expansion thesis", "Clear go-to-market plan", "Reduced launch risk"]
  },
  {
    title: "Change Management",
    description: "Help leaders mobilize teams, communicate decisions, and sustain transformation after the initial push.",
    process: ["Readiness assessment", "Change story design", "Capability roadmap", "Adoption measurement"],
    outcomes: ["Stronger adoption", "Clearer messaging", "Sustained behavior change"]
  }
];

export const FALLBACK_TESTIMONIALS = [
  {
    name: "Elena Ruiz",
    role: "CEO, Northstar Manufacturing",
    feedback: "BCS helped us simplify a messy expansion plan into three clear moves. Six months later, our leadership team was aligned and margins were improving."
  },
  {
    name: "Daniel Cho",
    role: "CFO, Atlas Health Group",
    feedback: "The team brought the rigor of a top-tier strategy firm and the practicality of operators. They stayed close until the plan was truly working."
  },
  {
    name: "Priya Menon",
    role: "COO, Meridian Retail",
    feedback: "Their operating model work gave our teams a cadence we still use every week. It changed how decisions get made across the company."
  }
];

export const FALLBACK_COMPANY = {
  companyName: "BCS Advisory",
  description: "A senior-led consulting firm helping ambitious organizations make better strategic decisions and execute them with discipline.",
  mission: "We help leadership teams define the right strategy, mobilize their organizations, and turn transformation priorities into measurable progress.",
  vision: "Our vision is a market where leaders can scale without losing discipline, culture, or customer trust.",
  founder: {
    name: "Maya Hart",
    role: "Founder and Managing Partner",
    bio: "Maya built BCS after two decades inside growth-stage companies, private equity portfolio operations, and enterprise transformation programs. Her work blends analytical depth with the operating judgment leaders need when the stakes are high."
  },
  values: [
    { title: "Clarity", description: "We reduce noise so leaders can make confident decisions." },
    { title: "Candor", description: "We say the useful thing, even when the useful thing is hard." },
    { title: "Ownership", description: "We stay accountable for outcomes, not just recommendations." },
    { title: "Momentum", description: "We turn analysis into practical action quickly." }
  ],
  advantages: [
    { title: "Senior-led work", description: "Every engagement is shaped by experienced operators and advisors." },
    { title: "Execution discipline", description: "Roadmaps include owners, cadence, and measurable decision points." },
    { title: "Tailored approach", description: "We adapt the work to your market, maturity, and operating constraints." }
  ]
};
