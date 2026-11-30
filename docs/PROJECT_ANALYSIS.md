# BloodLink Project Analysis

## 1. Architecture Overview
BloodLink is a full-stack MERN blood donation coordination platform:
- **Frontend (`client/`):** React 18.3, Vite 6, React Router v6 (`BrowserRouter`), Bootstrap 5.3 + React Bootstrap 2.10, Bootstrap Icons, Framer Motion, Lenis smooth scroll, Three.js (`@react-three/fiber` / `@react-three/drei`), and `react-helmet-async` v3.2.0 (already installed and wrapped in `HelmetProvider` in `client/src/App.jsx`).
- **Backend (`server/`):** Node.js + Express, MongoDB + Mongoose, JWT authentication (15m access token in memory + 7d refresh token in `httpOnly` cookie), role-based access control (`donor`, `patient`, `admin`), Zod validation, and rate limiting.

## 2. CSS & Design System
- Centralized CSS variables in `client/src/styles/variables.css` and `client/src/styles/theme.css`.
- Global styles in `client/src/styles/global.css` importing modular feature stylesheets (`navbar.css`, `footer.css`, `buttons.css`, `alert.css`, `dashboard.css`, etc.).
- Light-first healthcare palette with deep blood red (`--color-primary: #B3122B`) and refined gold (`--color-accent: #C9A24B`).

## 3. Existing Routing & Components
- **Public routes:** `/`, `/availability`, `/donors`, `/how-it-works`, `/eligibility`, `/faq`, `/privacy-policy`, `/terms`, `/cookie-policy`, `/medical-disclaimer`, `/contact`, `/about`.
- **Auth routes:** `/login`, `/register`, `/forgot-password`, `/reset-password`, and hidden admin portal (`VITE_ADMIN_LOGIN_PATH` / `/portal-x7k2`).
- **Protected routes:** `/donor/*`, `/patient/*`, `/admin/*` guarded by `ProtectedRoute.jsx` (UX guard; backend enforces RBAC).
- **Shared layout:** `Navbar.jsx`, `Footer.jsx`, `DashboardLayout.jsx`, `InfoLayout.jsx`, `CookieConsent.jsx`, `ScrollToTop.jsx`.

## 4. Identified Gaps
1. **SEO:** `InfoLayout.jsx` only sets `<title>` and `<meta name="description">`. There is no reusable `<SEO />` component for canonical URLs, Open Graph, Twitter cards, `robots` directives (`noindex, nofollow` on auth/404/maintenance/private routes), or JSON-LD structured data (`Organization`, `WebSite`, `WebPage`, `BreadcrumbList`).
2. **Routing:** `/terms-and-conditions`, `/404`, and `/maintenance` routes are not explicitly registered; `MaintenancePage.jsx` was previously removed and needs a clean, standalone implementation with an optional centralized config.
3. **Legal Pages:** `PrivacyPolicyPage.jsx` and `TermsPage.jsx` exist as compact drafts and can be upgraded to comprehensive, well-structured, healthcare-appropriate draft documents matching BloodLink's actual data practices.
4. **Accessibility:** Minor gaps in modal `aria-labelledby` attributes, drawer focus management, decorative icon `aria-hidden="true"`, heading hierarchy in `CookieConsent.jsx`, global `:focus-visible` outlines, and `prefers-reduced-motion` handling in `ScrollToTop.jsx`.

## 5. Features That Must Not Be Broken
- JWT + refresh-cookie auth flow (`AuthContext.jsx`, `apiClient.js`, `ProtectedRoute.jsx`).
- Fixed `navigation.js` links, React Bits `GooeyNav`/`Magnet`/`ShinyText` components, and `SiteConfigContext` (`/api/site/config`).
- Existing Donor, Patient, and Admin dashboards and Blood Stock management.
- Existing `robots.txt` and `sitemap.xml` compatibility.
