"use client";

import type { Project } from "@/db/schema";
import { getCoverImageSrc } from "@/lib/cover-image";
import { usePreferences } from "./PreferencesProvider";

export function WorkCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const { lang, t } = usePreferences();
  const title =
    lang === "en" && project.titleEn ? project.titleEn : project.title;
  const summary =
    lang === "en" && project.summaryEn ? project.summaryEn : project.summary;
  const num = String(index + 1).padStart(2, "0");
  const coverSrc = getCoverImageSrc(project.coverUrl);

  return (
    <li className="work-item">
      {coverSrc && (
        <img
          src={coverSrc}
          alt={title}
          className="post-cover-thumb"
          loading="lazy"
        />
      )}
      <div className="post-meta-row">
        <span>{num}</span>
        <span>·</span>
        <span className="badge">{project.category}</span>
        {project.displayDomain && <span>{project.displayDomain}</span>}
      </div>
      <h3 className="h-card">{title}</h3>
      <p className="post-summary">{summary}</p>
      <div className="post-meta-row" style={{ marginTop: "auto", paddingTop: "var(--space-2)", justifyContent: "space-between" }}>
        <span>{project.stack}</span>
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm"
        >
          {project.ctaLabel || t.visitWork} ↗
        </a>
      </div>
    </li>
  );
}
