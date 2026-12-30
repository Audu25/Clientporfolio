import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import ChatLauncher from "@/components/ChatLauncher";
import CommandMenu from "@/components/CommandMenu";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { readProfile } from "@/lib/profile";
import { site } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const title = `${site.name} — ${site.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s — ${site.name}` },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_GB",
    title,
    description: site.description,
  },
  twitter: { card: "summary_large_image" },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
  sameAs: [site.linkedin, site.github],
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Derby" },
  hasCredential: [
    { "@type": "EducationalOccupationalCredential", name: "AWS Certified Solutions Architect – Associate" },
    { "@type": "EducationalOccupationalCredential", name: "Certified Kubernetes Administrator (CKA)" },
  ],
};

// Applies the saved theme before first paint, so dark mode does not flash.
const themeScript = `try{var t=localStorage.getItem("ufedo-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-GB"
      className={`${geist.variable} ${geistMono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="btn sr-only bg-bg focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <CommandMenu />
        {readProfile().live && <ChatLauncher />}
      </body>
    </html>
  );
}
