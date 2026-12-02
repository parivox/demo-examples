import { REPO_URL } from "../demos";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <a className="brand footer-brand" href="https://parivox.net/">
        <img className="brand-logo footer-logo" src="/parivox-logo-black.png" alt="Parivox" width={126} height={32} />
      </a>

      <p>Let the meeting flow.</p>

      <nav className="footer-links" aria-label="Footer navigation">
        <a href="https://parivox.net/">parivox.net</a>
        <a href="https://dev.parivox.net/" target="_blank" rel="noopener noreferrer">
          Developers<span className="sr-only"> (opens in a new tab)</span>
        </a>
        {REPO_URL && (
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            Demo source<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
        <a href="/privacy/">Privacy</a>
        <a href="https://parivox.net/terms/">Terms</a>
        <span>&copy; {new Date().getFullYear()} Parivox, Inc.</span>
      </nav>
    </footer>
  );
}
