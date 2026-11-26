import React from 'react';
import { Helmet } from 'react-helmet-async';
import { NAVIGATION } from '../../config/navigation';
import siteConfig from '../../config/siteConfig';

export default function InfoLayout({
  title,
  subtitle,
  toc = [],
  metaDescription,
  children
}) {
  return (
    <>
      <Helmet>
        <title>{title} | {NAVIGATION.brand.name}</title>
        {metaDescription && <meta name="description" content={metaDescription} />}
      </Helmet>
      <div className="container app-container py-5">
        <header className="mb-5 pb-4 border-bottom text-center text-lg-start">
          <span className="badge bg-danger-subtle text-danger fw-semibold px-3 py-1 rounded-pill mb-2">
            Official Documentation &amp; Governance
          </span>
          <h1 className="display-5 fw-bold text-dark mb-2">{title}</h1>
          {subtitle && <p className="lead text-muted mb-2">{subtitle}</p>}
          <div className="text-muted small">
            <i className="bi bi-clock me-1" /> Last revised: <strong>{siteConfig.lastUpdated}</strong>
          </div>
        </header>

        <div className="row g-5">
          {toc.length > 0 && (
            <aside className="col-12 col-lg-3">
              <div className="sticky-top" style={{ top: '100px', zIndex: 10 }}>
                <div className="premium-card p-3">
                  <h2 className="h6 fw-bold text-dark text-uppercase mb-3 tracking-wide">
                    Table of Contents
                  </h2>
                  <nav aria-label="Table of contents">
                    <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                      {toc.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="text-muted text-decoration-none d-block py-1 px-2 rounded hover-bg-light"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </div>
            </aside>
          )}

          <main className={toc.length > 0 ? 'col-12 col-lg-9' : 'col-12'}>
            <article className="premium-card p-4 p-md-5">
              {children}
            </article>
          </main>
        </div>
      </div>
    </>
  );
}
