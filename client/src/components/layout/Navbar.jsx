import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Dropdown, Offcanvas } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { NAVIGATION, ROLE_LINKS } from '../../config/navigation';
import BrandLogo from '../BrandLogo';
import ThemeToggle from '../ThemeToggle';
import GooeyNav from '../reactbits/GooeyNav';
import Magnet from '../reactbits/Magnet';

function getActiveCenterIndex(items, location) {
  const fullPath = `${location.pathname}${location.search}`;
  const exactMatch = items.findIndex((item) => item.path === fullPath);
  if (exactMatch >= 0) return exactMatch;
  return items.findIndex((item) => item.path.split('?')[0] === location.pathname);
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const centerItems = NAVIGATION.navbar.center;
  const activeIndex = getActiveCenterIndex(centerItems, location);
  const rolePaths = ROLE_LINKS[user?.role] || { dashboard: '/', profile: '/' };

  return (
    <>
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      <nav
        aria-label="Main"
        className={`navbar sticky-top glass-navbar site-navbar ${scrolled ? 'is-scrolled' : ''} ${shouldReduce ? 'reduced-motion' : ''}`}
      >
        <div className="container app-container site-navbar-inner">
          <Link className="navbar-brand d-flex align-items-center m-0 p-0 site-navbar-brand" to={NAVIGATION.brand.homePath}>
            <BrandLogo height={scrolled && !shouldReduce ? 34 : 40} />
          </Link>

          <div className="d-none d-lg-flex align-items-center justify-content-center site-navbar-center">
            <GooeyNav items={centerItems} activeIndex={activeIndex} />
          </div>

          <div className="d-none d-lg-flex align-items-center gap-2 site-navbar-actions">
            <Magnet padding={28} magnetStrength={7}>
              <Link to={NAVIGATION.navbar.cta.path} className="btn btn-blood-primary btn-sm text-nowrap site-cta-btn">
                {NAVIGATION.navbar.cta.label}
              </Link>
            </Magnet>

            <ThemeToggle />

            {isAuthenticated ? (
              <Dropdown align="end">
                <Dropdown.Toggle variant="outline-secondary" size="sm" id="nav-profile-menu" className="site-profile-toggle">
                  <i className="bi bi-person-circle me-1 text-danger" aria-hidden="true" />
                  <span className="text-truncate" style={{ maxWidth: 110 }}>{user?.name || 'Account'}</span>
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item as={Link} to={rolePaths.dashboard}>
                    <i className="bi bi-speedometer2 me-2" aria-hidden="true" />Dashboard
                  </Dropdown.Item>
                  {user?.role !== 'admin' && (
                    <Dropdown.Item as={Link} to={rolePaths.profile}>
                      <i className="bi bi-person me-2" aria-hidden="true" />Profile
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout} className="text-danger">
                    <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <div className="d-flex align-items-center gap-1">
                {NAVIGATION.navbar.auth.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="btn btn-sm btn-outline-secondary site-auth-link"
                    aria-current={location.pathname === item.path ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="d-flex d-lg-none align-items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="btn btn-outline-secondary site-mobile-toggle"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-offcanvas"
              onClick={() => setMobileOpen(true)}
            >
              <i className="bi bi-list fs-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </nav>

      <Offcanvas
        id="mobile-nav-offcanvas"
        show={mobileOpen}
        onHide={() => setMobileOpen(false)}
        placement="end"
        aria-label="Mobile navigation"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>
            <BrandLogo height={34} />
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="d-flex flex-column justify-content-between gap-3">
          <ul className="list-unstyled d-flex flex-column gap-1 mb-0">
            {centerItems.map((item, index) => {
              const isActive = activeIndex === index;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`site-mobile-link ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="d-flex flex-column gap-2 pt-3 border-top">
            <Link
              to={NAVIGATION.navbar.cta.path}
              className="btn btn-blood-primary w-100 site-mobile-btn"
              onClick={() => setMobileOpen(false)}
            >
              {NAVIGATION.navbar.cta.label}
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to={rolePaths.dashboard}
                  className="btn btn-outline-secondary w-100 site-mobile-btn"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </Link>
                {user?.role !== 'admin' && (
                  <Link
                    to={rolePaths.profile}
                    className="btn btn-outline-secondary w-100 site-mobile-btn"
                    onClick={() => setMobileOpen(false)}
                  >
                    Profile
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-outline-danger w-100 site-mobile-btn"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              NAVIGATION.navbar.auth.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="btn btn-outline-secondary w-100 site-mobile-btn"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))
            )}
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
