import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ThemeToggle';
import { useSiteConfig } from '../../context/SiteConfigContext';
import BrandLogo from '../BrandLogo';

function MenuItem({ item, onClick }) {
  const isProtocolLink = /^(https?:|mailto:|tel:)/i.test(item.path);
  const className = item.type === 'button'
    ? 'btn btn-blood-primary btn-sm text-nowrap'
    : 'nav-link text-dark fw-medium';
  const targetProps = item.openInNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  if (isProtocolLink) return <a href={item.path} className={className} onClick={onClick} {...targetProps}>{item.label}</a>;
  if (item.type === 'button') return <Link to={item.path} className={className} onClick={onClick} {...targetProps}>{item.label}</Link>;
  return <NavLink className={className} to={item.path} onClick={onClick} {...targetProps}>{item.label}</NavLink>;
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { config, loading } = useSiteConfig();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const close = () => setIsOpen(false);
  const signOut = async () => {
    await logout();
    close();
    navigate('/');
  };
  const menuItems = config.navbar
    .filter((item) => (!item.requiresAuth || isAuthenticated)
      && (!item.roles?.length || item.roles.includes(user?.role))
      && !(isAuthenticated && /^\/(login|register)(?:[?#]|$)/.test(item.path)))
    .sort((a, b) => a.order - b.order);

  return (
    <nav className="navbar navbar-expand-lg sticky-top glass-navbar py-3">
      <div className="container app-container">
        <Link className="navbar-brand d-flex align-items-center m-0 p-0" to="/" onClick={close}>
          <BrandLogo />
        </Link>
        <button className="navbar-toggler border-0 shadow-none" type="button" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle navigation" aria-expanded={isOpen}>
          <i className={`bi ${isOpen ? 'bi-x-lg' : 'bi-list'} fs-3`} />
        </button>
        <div className={`collapse navbar-collapse ${isOpen ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3 gap-lg-2">
            {loading ? <li className="site-nav-skeleton" aria-label="Loading navigation">{Array.from({ length: 9 }, (_, index) => <span key={index} />)}</li> : menuItems.map((item) => <li className="nav-item" key={item.id || `${item.path}-${item.label}`}><MenuItem item={item} onClick={close} /></li>)}
          </ul>
          <div className="d-flex align-items-center gap-2">
            <ThemeToggle />
            {isAuthenticated ? <>
              <span className="badge bg-light text-dark border px-3 py-2 rounded-pill"><i className="bi bi-person-fill me-1 text-danger" />{user?.name}</span>
              <button className="btn btn-sm btn-outline-secondary rounded-pill" onClick={signOut}><i className="bi bi-box-arrow-right me-1" />Logout</button>
            </> : null}
          </div>
        </div>
      </div>
    </nav>
  );
}
