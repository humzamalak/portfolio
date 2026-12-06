import Link from "next/link";
import { CookieSettingsButton } from "@/components/consent";
import { PrintButton, ReadProgress, ThemeToggle } from "@/components/chrome-client";

export const CONTACT_EMAIL = "humzatmalak@gmail.com";
export const LINKEDIN_URL = "https://www.linkedin.com/in/humza-m-64607514b/";
export const GITHUB_URL = "https://github.com/humzamalak";
export const CV_URL = "/Humza-Malak-CV.pdf";
export const MEDIUM_URL = "https://medium.com/@humzatmalak";

// On the home page the nav links scroll in place; elsewhere they go back to the home page.
export function SiteHeader({ home = false }: { home?: boolean }) {
  const base = home ? "" : "/";
  const hasNotes = process.env.NEXT_PUBLIC_HAS_NOTES === "1";
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <Link href="/" className="site-mark">Humza Malak<span>runbook</span></Link>
        <nav aria-label="Main" className="site-nav">
          <a className="nav-hide" href={`${base}#work`}>Work</a>
          {hasNotes && <Link className="nav-hide" href="/notes/">Notes</Link>}
          <a className="nav-hide" href={`${base}#experience`}>Experience</a>
          <a className="nav-hide" href={GITHUB_URL} target="_blank" rel="me noopener noreferrer">GitHub</a>
          <a className="nav-hide" href={MEDIUM_URL} target="_blank" rel="me noopener noreferrer">Medium</a>
          <a className="nav-hide" href={LINKEDIN_URL} target="_blank" rel="me noopener noreferrer">LinkedIn</a>
          <a className="nav-cv" href={CV_URL} download aria-label="Download CV (PDF)">CV</a>
          <a className="nav-cta" href={`${base}#contact`}>Contact</a>
          <ThemeToggle />
        </nav>
        <ReadProgress />
      </header>
    </>
  );
}

export function SiteFooter({ print = false }: { print?: boolean }) {
  return (
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} Humza Malak · London, UK · <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></span>
      <nav aria-label="Footer">
        <a href={LINKEDIN_URL} target="_blank" rel="me noopener noreferrer">LinkedIn</a>
        <a href={GITHUB_URL} target="_blank" rel="me noopener noreferrer">GitHub</a>
        <a href={MEDIUM_URL} target="_blank" rel="me noopener noreferrer">Medium</a>
        <a href={CV_URL} download>CV (PDF)</a>
        <Link href="/projects/">Projects</Link>
        <Link href="/privacy/">Privacy</Link>
        <Link href="/terms/">Terms</Link>
        <CookieSettingsButton />
        {print && <PrintButton className="footer-button" />}
      </nav>
    </footer>
  );
}

export function SimplePage({ label, title, children, wide = false }: { label: string; title: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="page">
        <div className="page-head">
          <p className="kicker">{label}</p>
          <h1 className="page-title">{title}</h1>
        </div>
        <div className={wide ? "case" : "prose"}>{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
