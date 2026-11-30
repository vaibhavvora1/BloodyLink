# BloodLink Accessibility Audit

## 1. Current Strengths
- `Navbar.jsx` includes `<a href="#main-content" className="skip-to-content">`, `<nav aria-label="Main">`, `aria-current="page"`, and `44px` minimum touch targets.
- `FormInput.jsx` and `PasswordInput.jsx` associate `<label htmlFor>`, `aria-invalid`, and `aria-describedby` error/helper text.
- `Alert.jsx` uses `role="alert"` and `aria-live` (`assertive` for errors, `polite` for success/warning).
- `global.css` includes a `@media (prefers-reduced-motion: reduce)` block.

## 2. Issues Identified & Remediation Plan
1. **Modal `aria-labelledby`:** `AdminDashboard.jsx`, `UserConfirmModal.jsx`, `UserDetailsModal.jsx`, and `UserEditModal.jsx` use React Bootstrap `<Modal>` without `aria-labelledby` linking `<Modal.Title>`. Add explicit `id` and `aria-labelledby` to each modal.
2. **Focus Management in Drawers & Route Transitions:**
   - `DashboardLayout.jsx` mobile drawer should move focus into the drawer close button when opened and restore focus to the menu trigger button when closed.
   - `ScrollToTop.jsx` should respect `prefers-reduced-motion` (`auto` instead of `smooth`) and have `:focus-visible` styling.
3. **Decorative Icons:** Ensure decorative `<i>` icons in `PasswordInput.jsx`, `CookieConsent.jsx`, `InfoLayout.jsx`, and `NotFoundPage.jsx` include `aria-hidden="true"`.
4. **Heading Hierarchy:** `CookieConsent.jsx` uses `<h3>` inside the banner without a preceding `<h2>`; change to `<h2 className="h6 fw-bold mb-0 text-dark">` so heading levels remain logical.
5. **Global Focus Indicators:** Add consistent `:focus-visible` outline rules in `global.css` using `--color-accent` / `--color-primary` so keyboard focus is always clearly visible without removing outlines.
6. **Landmarks:** Ensure `NotFoundPage.jsx` and `MaintenancePage.jsx` render inside proper `<section>` / `<main>` landmarks with a single `<h1>`.
