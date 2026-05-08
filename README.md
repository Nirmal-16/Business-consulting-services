# BCS Advisory - Business Consulting Website

A production-ready static business consulting website built with HTML, modular CSS, vanilla JavaScript ES modules, and JSON-powered dynamic data.

## Structure

```text
business-consulting-website/
  index.html
  about.html
  services.html
  contact.html
  assets/
  css/
  js/
  data/
```

## Run

Open the project through a local static server so ES modules and `fetch()` can load JSON consistently:

```bash
python -m http.server 5500
```

Then visit:

```text
http://localhost:5500
```

Some browsers block ES modules and JSON fetches from `file://` URLs. The code includes fallback data for resilience, but a local server is the reliable production-like way to preview.

## Data

- `data/services.json` powers service previews, service detail pages, and the contact dropdown.
- `data/testimonials.json` powers homepage testimonials.
- `data/company.json` powers about-page company, founder, value, and advantage content.

## Image Credits

Photography assets are sourced from Unsplash and stored locally in `assets/images/` for reliable loading.
