# BloodLink Implementation Plan

## Execution Phases
1. **Phase 1 — Analysis & Documentation:** Create `PROJECT_ANALYSIS.md`, `IMPLEMENTATION_PLAN.md`, `SEO_STRATEGY.md`, and `ACCESSIBILITY_AUDIT.md` in `docs/`.
2. **Phase 2 — Privacy Policy (`/privacy-policy`):** Upgrade `client/src/pages/public/PrivacyPolicyPage.jsx` with complete, accurate sections (data collected, usage, storage/protection, accounts, notifications, sharing, retention, user rights/deletion, cookies, security practices, contact, last updated date) and section navigation.
3. **Phase 3 — Terms and Conditions (`/terms-and-conditions` & `/terms`):** Upgrade `client/src/pages/public/TermsPage.jsx` with all required legal draft sections, clear draft notice requiring legal review, and no unsupported medical/certification claims. Register `/terms-and-conditions` alongside `/terms` in `App.jsx` and `navigation.js`.
4. **Phase 4 — Custom 404 Page (`/404` & `*`):** Upgrade `client/src/pages/public/NotFoundPage.jsx` with healthcare-inspired visual design, BloodLink branding, subtle motion respecting `prefers-reduced-motion`, homepage and donor/stock actions, and `noindex, nofollow` SEO metadata.
5. **Phase 5 — Accessibility Pass:** Fix modal `aria-labelledby`, drawer focus management + escape restore, global `:focus-visible` outlines, decorative `aria-hidden="true"` icons, `CookieConsent.jsx` heading hierarchy, and `ScrollToTop.jsx` reduced-motion support.
6. **Phase 6 — Maintenance Mode (`/maintenance`):** Create centralized `client/src/config/maintenance.js` (disabled by default) and `client/src/pages/public/MaintenancePage.jsx` with BloodLink branding, optional ETA, contact/help links, and `noindex` metadata. Integrate route-safe maintenance guard in `App.jsx` that allows admin login/panel access without redirect loops.
7. **Phase 7 & 8 — Reusable `<SEO />` & Structured Data:** Create `client/src/components/common/SEO.jsx` using `react-helmet-async` and JSON-LD helpers (`Organization`, `WebSite`, `WebPage`, `BreadcrumbList`). Apply across public, auth, 404, maintenance, and protected pages.
8. **Phase 9–11 — Audit, Verification & Build:** Verify routes, direct URLs, metadata, accessibility attributes, and run `npm run build` and `node --test`.

## Testing Strategy
- Run `npm run build` in `client/` to verify zero syntax/bundle errors and proper lazy chunking.
- Run `node --test` in `server/` to ensure backend tests remain green.
- Verify route definitions in `App.jsx` cover all public, legal, auth, 404, and maintenance paths without breaking existing navigation.
- Audit JSX files for `SEO` props, `aria-label`, `aria-hidden`, `aria-labelledby`, and `prefers-reduced-motion` rules.
