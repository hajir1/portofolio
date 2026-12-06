"use client";

import { usePreferences } from "./PreferencesProvider";
import type { Certificate } from "@/db/schema";

interface CertificatesClientProps {
  certificates: Certificate[];
}

export function CertificatesClient({ certificates }: CertificatesClientProps) {
  const { t } = usePreferences();

  return (
    <div className="container">
      <header className="section-block" style={{ paddingTop: 0 }}>
        <h1 className="h-hero">{t.certificatesTitle}</h1>
        <p className="text-lead">{t.certificatesSubtitle}</p>
      </header>

      <section style={{ paddingTop: "var(--space-6)" }}>
        {certificates.length === 0 ? (
          <div className="card-subtle">
            <p className="text-sm" style={{ margin: 0 }}>
              {t.emptyCertificates}
            </p>
          </div>
        ) : (
          <ul className="certificate-grid">
            {certificates.map((certificate) => (
              <li key={certificate.title}>
                <article className="certificate-card">
                  <img
                    src={certificate.image}
                    alt={certificate.title}
                    className="certificate-image"
                  />
                  <div className="certificate-details">
                    <h2 className="h-card">{certificate.title}</h2>
                    <p className="certificate-description">
                      {certificate.description}
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
