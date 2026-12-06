import type { Metadata, Viewport } from "next";
// Fonts are bundled with the site (no request to Google Fonts).
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { ConsentBanner } from "@/components/consent";

const title = "Humza Malak — Cloud & Platform Engineer";
const description = "Humza Malak works alongside the people who use his systems and ships them in their environment: AWS, Kubernetes, Terraform, Python and research computing.";
const socialDescription = "Cloud and platform engineer, looking for forward deployed engineering roles.";
const ogImage = { url: "/og-image.jpg", width: 1200, height: 630, alt: title };

export const metadata: Metadata = {
  metadataBase: new URL("https://humzamalak.dev"),
  title: { default: title, template: "%s | Humza Malak" },
  description,
  authors: [{ name: "Humza Malak" }],
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: { type: "website", url: "https://humzamalak.dev", siteName: "Humza Malak", locale: "en_GB", title, description: socialDescription, images: [ogImage] },
  twitter: { card: "summary_large_image", title, description: socialDescription, images: [ogImage.url] },
};

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#fbfbfa" }, { media: "(prefers-color-scheme: dark)", color: "#0f1012" }],
};

// Sets the saved theme before the first paint, so a dark-mode visitor never sees a white flash.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;

// Structured data so search engines can show name, role and profiles.
const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Humza Malak",
  jobTitle: "Cloud & Platform Engineer",
  worksFor: { "@type": "Organization", name: "London School of Economics and Political Science" },
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
  url: "https://humzamalak.dev",
  sameAs: ["https://github.com/humzamalak", "https://medium.com/@humzatmalak", "https://www.linkedin.com/in/humza-m-64607514b/"],
  knowsAbout: ["Forward deployed engineering", "AWS", "Kubernetes", "Terraform", "Python", "CI/CD", "High Performance Computing"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      </head>
      <body>
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}
