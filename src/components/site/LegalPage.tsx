import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { CONTACT, LEGAL_REVIEWED } from "@/lib/business";
import { LINK_HIT, PAGE_NARROW, PAGE_PAD } from "@/components/site/layout";

export type LegalSection = { title: string; body: ReactNode };

/** Shared layout for the Terms, Privacy and Returns pages. */
export function LegalPage({ eyebrow, title, intro, sections }: { eyebrow: string; title: string; intro: string; sections: LegalSection[] }) {
  return (
    <article className={`${PAGE_NARROW} ${PAGE_PAD}`}>
      {!LEGAL_REVIEWED && (
        <p role="note" className="mb-6 text-sm text-muted-foreground">
          Draft: this page is waiting for the business to review it.
        </p>
      )}
      <p className="eyebrow text-xs! text-primary-deep">{eyebrow}</p>
      <h1 className="mt-3 text-4xl md:text-5xl">{title}</h1>
      <p className="mt-5 max-w-[65ch] text-lg text-muted-foreground">{intro}</p>
      <nav aria-label="On this page" className="mt-8 rounded-[4px] border border-border bg-card p-5">
        <p className="eyebrow text-xs! text-muted-foreground">On this page</p>
        <ol className="mt-2 list-decimal space-y-0 pl-5 text-sm">
          {sections.map((s, i) => (
            <li key={s.title}>
              <a href={`#s${i + 1}`} className={`${LINK_HIT} underline underline-offset-2 hover:text-primary`}>{s.title}</a>
            </li>
          ))}
        </ol>
      </nav>
      {sections.map((s, i) => (
        <section key={s.title} id={`s${i + 1}`} className="mt-12 scroll-mt-24 border-t border-border pt-8 md:mt-14">
          <h2 className="text-2xl md:text-3xl">{s.title}</h2>
          <div className="mt-3 max-w-[65ch] space-y-3 leading-relaxed text-muted-foreground">{s.body}</div>
        </section>
      ))}
      <p className="mt-12 text-sm text-muted-foreground">
        Questions about this page? {CONTACT.configured ? "Use the details on our" : "See our"} <Link to="/contact" className="underline">Contact page</Link>.
      </p>
    </article>
  );
}

/** Page title and description tags for a legal page. */
export const legalHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} | Goodness Bindery` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} | Goodness Bindery` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});
