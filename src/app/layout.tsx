import type { Metadata, Viewport } from "next";
// Fonts are bundled with the site (no request to Google Fonts).
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "./globals.css";
import { ConsentBanner } from "@/components/consent";

const title = "Humza Malak — Infrastructure & HPC Engineer";
const description = "Humza Malak builds and runs the compute that researchers run on: HPC, research cloud, AWS and Kubernetes.";
const socialDescription = "Infrastructure and HPC engineer. Research computing, distributed systems, automation.";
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

export const viewport: Viewport = { themeColor: "#f2f0ea" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body>
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}
