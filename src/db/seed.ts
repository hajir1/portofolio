import "dotenv/config";
import { count, eq } from "drizzle-orm";
import { requireDb } from "./index";
import { categories, posts, projects } from "./schema";

async function seed() {
  const db = requireDb();

  const defaultCategories = [
    {
      name: "Engineering",
      nameEn: "Engineering",
      slug: "engineering",
      description: "Arsitektur web, backend, database, dan praktik rekayasa perangkat lunak.",
      sortOrder: 1,
      isVisible: true,
    },
    {
      name: "AI & ML",
      nameEn: "AI & ML",
      slug: "ai-ml",
      description: "Catatan belajar kecerdasan buatan dan machine learning.",
      sortOrder: 2,
      isVisible: true,
    },
    {
      name: "Catatan Kuliah",
      nameEn: "Study Notes",
      slug: "catatan-kuliah",
      description: "Ringkasan materi, proyek kampus, dan eksperimen mahasiswa.",
      sortOrder: 3,
      isVisible: true,
    },
  ];

  for (const cat of defaultCategories) {
    await db
      .insert(categories)
      .values(cat)
      .onConflictDoNothing({ target: categories.slug });
  }

  const [engCat] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, "engineering"))
    .limit(1);

  const [aiCat] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, "ai-ml"))
    .limit(1);

  const starterPosts = [
    {
      title: "Merancang Blog Portofolio Ringan di Vercel Hobby & Neon",
      slug: "merancang-blog-portofolio-vercel-neon",
      summary:
        "Bagaimana memadukan Next.js App Router, ISR, dan Neon PostgreSQL agar tetap cepat dan hemat kuota free tier.",
      content: `## Latar Belakang

Sebagai mahasiswa, menjaga biaya operasional proyek tetap nol tanpa mengorbankan performa adalah prioritas utama.

### Prinsip Desain

1. **Minimalkan query ke database** dengan memanfaatkan Incremental Static Regeneration (ISR) dan \`unstable_cache\`.
2. **Gunakan koneksi HTTP** (\`@neondatabase/serverless\`) agar serverless function di Vercel tidak terbebani TCP handshake.
3. **Desain editorial tanpa distraksi** menggunakan warna lembut dan pemisah border 1px.

\`\`\`ts
export const revalidate = 3600;
\`\`\`

Dengan pola ini, 99% trafik pengunjung dilayani langsung dari Edge Cache Vercel.`,
      coverUrl: "/img/epkl.webp",
      categoryId: engCat?.id ?? null,
      tags: ["nextjs", "neon", "vercel"],
      language: "id" as const,
      status: "published" as const,
      publishedAt: new Date("2026-11-20T09:00:00+07:00"),
    },
    {
      title: "Why Minimalist Typography Improves Technical Writing",
      slug: "why-minimalist-typography-improves-technical-writing",
      summary:
        "Notes on constrained font scales, warm off-white backgrounds, and eliminating visual noise in developer blogs.",
      content: `## Less Chrome, More Signal

When building a personal engineering blog, readers come for clarity. Using a strict 6-step type scale (\`12px\` to \`48px\`) and 1px hairline borders keeps hierarchy predictable.

- **Off-white background (\`#FAFAF9\`)** reduces glare compared to pure \`#FFFFFF\`.
- **Soft black (\`#1A1A1A\`)** keeps contrast high without harsh edges.
- **Zero shadows** forces layout structure to rely on spacing and alignment.`,
      coverUrl: null,
      categoryId: aiCat?.id ?? null,
      tags: ["design-tokens", "typography", "ux"],
      language: "en" as const,
      status: "published" as const,
      publishedAt: new Date("2026-11-25T10:00:00+07:00"),
    },
  ];

  for (const post of starterPosts) {
    await db
      .insert(posts)
      .values(post)
      .onConflictDoNothing({ target: posts.slug });
  }

  // Seed 10 proyek awal hanya jika tabel projects masih kosong
  const [{ value: existingProjects }] = await db
    .select({ value: count() })
    .from(projects);

  if (existingProjects === 0) {
    await db.insert(projects).values([
      {
        title: "Situs Utama Universitas Negeri Malang",
        titleEn: "Main website of Universitas Negeri Malang",
        category: "Institution",
        stack: "WordPress · Divi",
        summary: "Website resmi utama Universitas Negeri Malang menggunakan WordPress dan Divi.",
        summaryEn: "Built with WordPress and Divi.",
        url: "https://um.ac.id/",
        ctaLabel: "Visit website",
        displayDomain: "um.ac.id",
        coverUrl: null,
        sortOrder: 1,
        isVisible: true,
        isFeatured: true,
      },
      {
        title: "Situs Brand Universitas Negeri Malang",
        titleEn: "Brand website of Universitas Negeri Malang",
        category: "Institution",
        stack: "WordPress · Divi",
        summary: "Portal identitas merek Universitas Negeri Malang menggunakan WordPress dan Divi.",
        summaryEn: "Built with WordPress and Divi.",
        url: "https://brand.um.ac.id/",
        ctaLabel: "Visit website",
        displayDomain: "brand.um.ac.id",
        coverUrl: null,
        sortOrder: 2,
        isVisible: true,
        isFeatured: false,
      },
      {
        title: "Situs Utama SMKN 1 Gedangan",
        titleEn: "Main website of SMKN 1 Gedangan",
        category: "Institution",
        stack: "Laravel · MySQL · Blade · Tailwind",
        summary: "Portal informasi resmi SMKN 1 Gedangan berbasis Laravel dan MySQL.",
        summaryEn: "Built with Laravel, MySQL, Blade and Tailwind.",
        url: "https://smkn1gedangan-malang.sch.id/",
        ctaLabel: "Visit website",
        displayDomain: "smkn1gedangan.sch.id",
        coverUrl: "/img/smkn1gedangan.webp",
        sortOrder: 3,
        isVisible: true,
        isFeatured: false,
      },
      {
        title: "Survei Minat Siswa Baru SMKN 1 Gedangan",
        titleEn: "New-student interest survey, SMKN 1 Gedangan",
        category: "Education",
        stack: "Laravel · MySQL · React · Tailwind",
        summary: "Aplikasi survei peminatan jurusan siswa baru SMKN 1 Gedangan.",
        summaryEn: "Built with Laravel, MySQL, React and Tailwind.",
        url: "https://surveyminat.smkn1gedangan-malang.sch.id/",
        ctaLabel: "Visit website",
        displayDomain: "surveyminat.smkn1gedangan.sch",
        coverUrl: "/img/survey.webp",
        sortOrder: 4,
        isVisible: true,
        isFeatured: true,
      },
      {
        title: "E-PKL: Pendataan Siswa PKL",
        titleEn: "E-PKL: work-experience programme student data",
        category: "Education",
        stack: "Laravel · MySQL · React · Tailwind",
        summary: "Sistem pendataan dan monitoring siswa praktik kerja lapangan.",
        summaryEn: "Built with Laravel, MySQL, React and Tailwind.",
        url: "https://e-pklsija.smkn1gedangan-malang.sch.id/",
        ctaLabel: "Visit website",
        displayDomain: "e-pklsija.smkn1gedangan-malang.sch.id",
        coverUrl: "/img/epkl.webp",
        sortOrder: 5,
        isVisible: true,
        isFeatured: true,
      },
      {
        title: "OneWebDev SaaS",
        titleEn: "SaaS where users pick a template, customise it, and deploy",
        category: "SaaS",
        stack: "React · Tailwind · NestJS · PostgreSQL · Django",
        summary: "Platform SaaS untuk memilih template website, kustomisasi, dan deploy otomatis.",
        summaryEn: "Built with React, Tailwind, NestJS, PostgreSQL, Python and Django.",
        url: "https://one-web-dev-tools.vercel.app/",
        ctaLabel: "Visit website",
        displayDomain: "one-web-dev.vercel.app",
        coverUrl: null,
        sortOrder: 6,
        isVisible: true,
        isFeatured: true,
      },
      {
        title: "Imamuslim",
        titleEn: "Read the Quran, hadiths, prayers and Asmaul Husna",
        category: "Web app",
        stack: "Local API · React · Tailwind",
        summary: "Aplikasi web untuk membaca Al-Qur'an, hadis, doa harian, dan Asmaul Husna.",
        summaryEn: "Built with a local API, React and Tailwind.",
        url: "https://imamuslim.vercel.app/",
        ctaLabel: "Visit website",
        displayDomain: "imamuslim.vercel.app",
        coverUrl: "/img/imamuslim.webp",
        sortOrder: 7,
        isVisible: true,
        isFeatured: false,
      },
      {
        title: "Reacts-movie",
        titleEn: "Movie search, similar to IMDb",
        category: "Web app",
        stack: "Movie API · React · Tailwind",
        summary: "Aplikasi pencarian film dengan antarmuka mirip IMDb.",
        summaryEn: "Built with a movie API, React and Tailwind.",
        url: "https://reacts-movie.vercel.app/",
        ctaLabel: "Visit website",
        displayDomain: "reacts-movie.vercel.app",
        coverUrl: "/img/movie.webp",
        sortOrder: 8,
        isVisible: true,
        isFeatured: false,
      },
      {
        title: "Terraetloka",
        titleEn: "Faculty research website focused on community service",
        category: "Community",
        stack: "Laravel · MySQL · React · Tailwind",
        summary: "Website riset fakultas yang berfokus pada pengabdian masyarakat.",
        summaryEn: "Built with Laravel, MySQL, React and Tailwind.",
        url: "https://terraetloka.id/",
        ctaLabel: "Visit website",
        displayDomain: "terraetloka.id",
        coverUrl: null,
        sortOrder: 9,
        isVisible: true,
        isFeatured: false,
      },
      {
        title: "Kontributor Pedoman Branding Website UM 2026",
        titleEn: "Contributor to the UM 2026 website branding guidelines",
        category: "Institution",
        stack: "Web Standards · Design Guideline",
        summary: "Standar desain website untuk seluruh fakultas dan unit di Universitas Negeri Malang.",
        summaryEn: "Standards for every faculty and unit website at UM.",
        url: "https://brand.um.ac.id/wp-content/uploads/2026/08/GUIDELINE-WEBSITE-BRANDING-2026-1.pdf",
        ctaLabel: "Open document",
        displayDomain: "brand.um.ac.id · guideline 2026",
        coverUrl: null,
        sortOrder: 10,
        isVisible: true,
        isFeatured: false,
      },
    ]);
  }

  console.log("Seed selesai.");
}

seed().catch((err) => {
  console.error("Seed gagal:", err);
  process.exit(1);
});
