"use client";

import { usePreferences } from "./PreferencesProvider";
import type { CertificateWithCategory } from "@/lib/queries";

interface CertificatesClientProps {
  certificates: CertificateWithCategory[];
}

export function CertificatesClient({ certificates }: CertificatesClientProps) {
  const { t, lang } = usePreferences();

  return (
    <div className="container">
      <header className="section-block" style={{ paddingTop: 0 }}>
        <h1 className="h-hero">{t.certificatesTitle}</h1>
        <p style={{ color:"#000" }} className="text-lead">{t.certificatesSubtitle}</p>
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
            {certificates.map((certificate) => {
              const title =
                lang === "en" && certificate.titleEn
                  ? certificate.titleEn
                  : certificate.title;
              const description =
                lang === "en" && certificate.descriptionEn
                  ? certificate.descriptionEn
                  : certificate.description;
              const categoryName =
                lang === "en" && certificate.category?.nameEn
                  ? certificate.category.nameEn
                  : certificate.category?.name;

              return (
                <li key={certificate.id}>
                  <article className="certificate-card">
                    <img
                      src={certificate.image}
                      alt={title}
                      className="certificate-image"
                    />
                    <div className="certificate-details">
                      <h2 className="h-card">{title}</h2>
                      {categoryName && (
                        <span className="badge">{categoryName}</span>
                      )}
                      <p className="certificate-description">{description}</p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
