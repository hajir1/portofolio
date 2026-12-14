"use client";

import { useState } from "react";
import type { Project } from "@/db/schema";
import { usePreferences } from "./PreferencesProvider";
import { WorkCard } from "./WorkCard";

export function WorksListClient({ projects }: { projects: Project[] }) {
  const { t } = usePreferences();
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const categories = Array.from(new Set(projects.map((p) => p.category)));
  const filtered =
    selectedCategory === "ALL"
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <div className="container">
      <header className="section-block" style={{ paddingTop: 0 }}>
        <h1 className="h-hero">{t.worksTitle}</h1>
        <p style={{ color:"#000" }} className="text-lead">{t.worksSubtitle}</p>
      </header>

      <section style={{ paddingTop: "var(--space-6)" }}>
        {categories.length > 1 && (
          <div className="category-bar" role="group" aria-label="Filter proyek">
            <button
              type="button"
              className={`cat-pill ${selectedCategory === "ALL" ? "active" : ""}`}
              style={{ cursor: "pointer" }}
              onClick={() => setSelectedCategory("ALL")}
            >
              {t.allCategories} ({projects.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cat-pill ${selectedCategory === cat ? "active" : ""}`}
                style={{ cursor: "pointer" }}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="card-subtle">
            <p className="text-sm" style={{ margin: 0 }}>
              {t.emptyWorks}
            </p>
          </div>
        ) : (
          <ul className="works-grid">
            {filtered.map((project, idx) => (
              <WorkCard key={project.id} project={project} index={idx} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
