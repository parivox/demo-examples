import Link from "next/link";
import LegacyRoomRedirect from "./components/LegacyRoomRedirect";
import { ArrowRight, GitHub } from "./components/Icons";
import SiteShell from "./components/SiteShell";
import { DEMOS, REPO_URL, sourceUrl } from "./demos";

export default function DemosHome() {
  return (
    <SiteShell>
      <LegacyRoomRedirect />
      <section className="hero">
        <p className="kicker">Parivox demos</p>
        <h1>Real problems, solved with Parivox.</h1>
        <p className="lede">
          Try a live Parivox demo and see how to add the integration to your own product.
          {REPO_URL && " The example source is open to copy and adapt."}
        </p>
        {REPO_URL && (
          <a className="btn btn-outline btn-sm" href={REPO_URL} target="_blank" rel="noopener noreferrer">
            <GitHub /> Demo source on GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </section>

      <section className="demo-grid" aria-label="Demos">
        {DEMOS.map((demo) => (
          <article key={demo.slug} className="demo-card">
            <ul className="tag-list" aria-label="Topics">
              {demo.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <h2>
              <Link href={`/${demo.slug}/`}>{demo.title}</Link>
            </h2>
            <dl>
              <dt>The problem</dt>
              <dd>{demo.problem}</dd>
              <dt>With Parivox</dt>
              <dd>{demo.solution}</dd>
            </dl>
            <div className="card-actions">
              <Link className="btn btn-primary btn-sm" href={`/${demo.slug}/`}>
                Try the demo <ArrowRight />
              </Link>
              {REPO_URL && (
                <a className="text-link" href={sourceUrl(demo)} target="_blank" rel="noopener noreferrer">
                  View code<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </article>
        ))}
        <article className="demo-card demo-card-soon">
          <p className="kicker">Coming next</p>
          <p>More demos are on the way. Each one shows a single problem and the smallest working fix.</p>
        </article>
      </section>
    </SiteShell>
  );
}
