import Link from "next/link";
import { REPO_URL } from "../demos";
import { ArrowRight, ExternalLink } from "./Icons";

const MAIN_SITE = "https://parivox.net/";
const DEVELOPERS = "https://dev.parivox.net/";

/** Matches the parivox.net header: logo, links, one primary action. */
export default function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Parivox demos home">
        <img className="brand-logo" src="/parivox-logo-black.png" alt="Parivox" width={156} height={40} />
        <span className="brand-suffix">Demos</span>
      </Link>

      <nav aria-label="Main navigation">
        <Link href="/">All demos</Link>
        <a href={DEVELOPERS} target="_blank" rel="noopener noreferrer">
          Developers<span className="sr-only"> (opens in a new tab)</span>
          <ExternalLink className="external-icon" />
        </a>
        {REPO_URL && (
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub<span className="sr-only"> (opens in a new tab)</span>
            <ExternalLink className="external-icon" />
          </a>
        )}
      </nav>

      <div className="header-actions">
        <a className="btn btn-primary btn-sm" href={MAIN_SITE}>
          Parivox.net <ArrowRight />
        </a>
      </div>
    </header>
  );
}
