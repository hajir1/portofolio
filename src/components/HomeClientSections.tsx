"use client";

import Link from "next/link";
import type { Project } from "@/db/schema";
import type { PostWithCategory } from "@/lib/queries";
import { PostCard } from "./PostCard";
import { usePreferences } from "./PreferencesProvider";
import { WorkCard } from "./WorkCard";

export function HomeClientSections({
  posts,
  projects,
}: {
  posts: PostWithCategory[];
  projects: Project[];
}) {
  const { t } = usePreferences();

  return (
    <div className="container">
      {/* Hero Ringkas */}
      <section className="section-block" aria-labelledby="hero-heading">
        <p style={{ color:"#000" }} className="text-lead">{t.heroBadge}</p>
        <h1  id="hero-heading" className="h-hero">
          {t.heroTitle}
        </h1>
        <p style={{ color:"#000" }} className="text-lead">{t.heroLead}</p>
        <div className="header-actions" style={{ marginTop: "var(--space-6)" }}>
          <Link href="/blog" className="btn">
            {t.heroCtaBlog}
          </Link>
          <a href="#contact" className="btn btn-secondary">
            {t.heroCtaContact}
          </a>
        </div>
      </section>

      {/* Tulisan Terbaru (Fokus Utama) */}
      <section className="section-block" aria-labelledby="posts-heading">
        <div className="section-head">
          <h2 id="posts-heading" className="h-section" style={{ marginBottom: 0 }}>
            {t.latestPostsTitle}
          </h2>
          <Link href="/blog" className="text-sm">
            {t.viewAllPosts} →
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="card-subtle">
            <p className="text-sm" style={{ margin: 0 }}>
              {t.emptyPosts}
            </p>
          </div>
        ) : (
          <ul className="post-list">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </ul>
        )}
      </section>

      {/* Profil & Karya Pilihan Dinamis dari Neon */}
      <section className="section-block" id="works" aria-labelledby="works-heading">
        <div className="section-head">
          <h2 id="works-heading" className="h-section" style={{ marginBottom: 0 }}>
            {t.selectedWorksTitle}
          </h2>
          <Link href="/works" className="text-sm">
            {t.viewAllWorks} →
          </Link>
        </div>

        <p className="text-sm" style={{ marginTop: 0, marginBottom: "var(--space-6)" }}>
          {t.aboutBody}
        </p>

        {projects.length === 0 ? (
          <div className="card-subtle">
            <p className="text-sm" style={{ margin: 0 }}>
              {t.emptyWorks}
            </p>
          </div>
        ) : (
          <ul className="works-grid">
            {projects.map((project, idx) => (
              <WorkCard key={project.id} project={project} index={idx} />
            ))}
          </ul>
        )}
      </section>

      {/* Kontak Ringkas */}
      <section className="section-block" id="contact" aria-labelledby="contact-heading">
        <h2 id="contact-heading" className="h-section">
          {t.contactTitle}
        </h2>
        <p className="text-lead">{t.contactLead}</p>
        <div className="header-actions" style={{ marginTop: "var(--space-4)" }}>
          <a href="mailto:usammuhajir047@gmail.com" className="btn">
            usammuhajir047@gmail.com
          </a>
          <a
            href="https://github.com/hajir1"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            GitHub
          </a>
        </div>
      </section>
    </div>
  );
}
