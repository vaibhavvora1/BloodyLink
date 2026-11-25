import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import BrandLogo from './BrandLogo';

const iconByPlatform = {
  instagram: 'instagram', facebook: 'facebook', x: 'twitter-x',
  twitter: 'twitter-x', linkedin: 'linkedin', youtube: 'youtube',
  telegram: 'telegram', whatsapp: 'whatsapp'
};

function SiteLink({ item, className = 'footer-link' }) {
  const protocolLink = /^(https?:|mailto:|tel:)/i.test(item.path);
  const targetProps = item.openInNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  if (protocolLink) return <a className={className} href={item.path} {...targetProps}>{item.label}</a>;
  return <Link className={className} to={item.path} {...targetProps}>{item.label}</Link>;
}

function FooterSkeleton() {
  return <footer className="site-footer footer-config-skeleton" aria-label="Loading footer">
    <div className="container app-container py-5"><div className="row g-4">
      {[1, 2, 3, 4, 5, 6].map((item) => <div className="col-6 col-lg-2" key={item}><span /><span /><span /></div>)}
    </div></div>
  </footer>;
}

function contactLink(item, settings) {
  const label = item.label.toLowerCase();
  if (label.startsWith('email') && settings.contactEmail) return { ...item, label: settings.contactEmail, path: `mailto:${settings.contactEmail}` };
  if (label.startsWith('phone') && settings.contactPhone) return { ...item, label: settings.contactPhone, path: `tel:${settings.contactPhone}` };
  if (label.startsWith('address') && settings.address) return { ...item, label: settings.address, path: '/contact' };
  return item;
}

export default function Footer() {
  const { config, loading } = useSiteConfig();
  if (loading) return <FooterSkeleton />;
  const { settings } = config;
  const copyright = (settings.copyrightText || '').replace(/\{year\}/g, String(new Date().getFullYear()));

  return <footer className="site-footer mt-auto">
    <div className="container app-container py-5">
      <div className="row g-4">
        <div className="col-12 col-lg-2">
          <BrandLogo footer height={48} />
          <p className="fw-bold text-danger mt-3 mb-2">{settings.tagline}</p>
          {settings.contactEmail && <a className="footer-link d-block" href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}
          {settings.contactPhone && <a className="footer-link d-block" href={`tel:${settings.contactPhone}`}>{settings.contactPhone}</a>}
          {settings.address && <p className="footer-link mt-2 mb-0">{settings.address}</p>}
          <div className="d-flex gap-2 mt-3">
            {settings.socialLinks.map((social) => <a
              key={`${social.platform}-${social.url}`}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-icon"
              aria-label={`Visit ${social.platform}`}
            ><i className={`bi bi-${iconByPlatform[social.platform.toLowerCase()] || 'link-45deg'}`} /></a>)}
          </div>
        </div>
        {config.footer.map((section) => <section className="col-6 col-lg-2" key={section.sectionId}>
          <h2 className="footer-heading">{section.title}</h2>
          <nav aria-label={section.title}><ul className="footer-links">
            {section.links.map((rawItem) => {
              const item = section.sectionId === 'contact' ? contactLink(rawItem, settings) : rawItem;
              return <li key={item.id || `${item.label}-${item.path}`}><SiteLink item={item} /></li>;
            })}
          </ul></nav>
        </section>)}
      </div>
    </div>
    <div className="footer-bottom-bar">
      <div className="container app-container py-3"><small>{copyright}</small></div>
    </div>
  </footer>;
}
