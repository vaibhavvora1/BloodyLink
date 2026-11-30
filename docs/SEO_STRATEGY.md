# BloodLink SEO Strategy

## 1. Technical Foundation
- **Library:** `react-helmet-async` (`^3.2.0`), already wrapped in `<HelmetProvider>` in `client/src/App.jsx`.
- **Component:** `client/src/components/common/SEO.jsx` will provide unified metadata management:
  - `<title>` and `<meta name="description">`
  - `<link rel="canonical" href="..." />` (only emitted when `canonical` is provided and route is indexable)
  - `<meta name="robots" content="..." />` (`index, follow` for public pages; `noindex, nofollow` for auth, 404, maintenance, and private dashboard routes)
  - Open Graph (`og:type`, `og:title`, `og:description`, `og:url`, `og:image`, `og:site_name`)
  - Twitter Card (`twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`)
  - Optional `<meta name="keywords">`
  - Optional `jsonLd` prop supporting single or multiple JSON-LD `<script type="application/ld+json">` blocks.

## 2. Page-by-Page Directives
| Route | Indexable | Canonical | Structured Data |
|---|---|---|---|
| `/` | `index, follow` | `/` | `Organization`, `WebSite`, `WebPage` |
| `/about` | `index, follow` | `/about` | `WebPage`, `BreadcrumbList` |
| `/contact` | `index, follow` | `/contact` | `WebPage`, `BreadcrumbList` |
| `/how-it-works` | `index, follow` | `/how-it-works` | `WebPage`, `BreadcrumbList` |
| `/eligibility` | `index, follow` | `/eligibility` | `WebPage`, `BreadcrumbList` |
| `/faq` | `index, follow` | `/faq` | `FAQPage`, `BreadcrumbList` |
| `/availability` | `index, follow` | `/availability` | `WebPage`, `BreadcrumbList` |
| `/donors` | `noindex, follow` | `/donors` | `WebPage` (no personal donor data indexed) |
| `/privacy-policy` | `index, follow` | `/privacy-policy` | `WebPage`, `BreadcrumbList` |
| `/terms-and-conditions`, `/terms` | `index, follow` | `/terms-and-conditions` | `WebPage`, `BreadcrumbList` |
| `/cookie-policy`, `/medical-disclaimer` | `index, follow` | respective path | `WebPage`, `BreadcrumbList` |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, admin portal | `noindex, nofollow` | omitted | none |
| `/donor/*`, `/patient/*`, `/admin/*` | `noindex, nofollow` | omitted | none |
| `/404`, `*` | `noindex, nofollow` | omitted | none |
| `/maintenance` | `noindex, nofollow` | omitted | none |

## 3. Structured Data Rules
- Use only accurate details: name (`BloodLink`), URL (`https://bloodlink.org` or `window.location.origin`), logo (`/logo.svg`).
- No fabricated street addresses, phone numbers, ratings, reviews, or medical accreditations.

## 4. Compatibility
- Preserve existing `client/public/robots.txt` and `client/public/sitemap.xml` (only ensure `/terms-and-conditions` is compatible if needed, without breaking `/terms`).
- Avoid duplicate `<title>` or `<meta name="description">` tags from `index.html` conflicting with Helmet (`data-rh="true"`).
