import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getVisibleCategories } from "@/lib/queries";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Usam Muhazir · Full-stack Developer & Blog",
    template: "%s · Usam Muhazir",
  },
  description:
    "Portofolio dan blog teknis Usam Muhazir — catatan pengembangan web, arsitektur sistem, dan eksplorasi AI.",
  openGraph: {
    type: "website",
    title: "Usam Muhazir · Full-stack Developer & Blog",
    description:
      "Portofolio dan blog teknis Usam Muhazir — catatan pengembangan web, arsitektur sistem, dan eksplorasi AI.",
    siteName: "Usam Muhazir",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}var l=localStorage.getItem('lang');if(l==='en'||l==='id'){document.documentElement.lang=l;}}catch(e){}})();`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getVisibleCategories();

  return (
    <html
      lang="id"
      data-theme="light"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <PreferencesProvider>
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <SiteHeader categories={categories} />
          <main id="main-content" className="main-content">
            {children}
          </main>
          <SiteFooter />
        </PreferencesProvider>
      </body>
    </html>
  );
}
