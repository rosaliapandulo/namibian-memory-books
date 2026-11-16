import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { OCCASIONS } from "@/lib/occasions";

export function SiteFooter() {
  return (
    <footer className="bg-ink-grad text-ink-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
            Personalised photo books, designed by you and printed with care in Namibia. Delivered
            nationwide from Windhoek.
          </p>
        </div>
        <div>
          <div className="eyebrow text-ink-muted">Occasions</div>
          <ul className="mt-4 space-y-2 text-sm">
            {OCCASIONS.map((o) => (
              <li key={o.id}>
                <Link to="/occasions/$slug" params={{ slug: o.id }} className="hover:text-gold">
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="eyebrow text-ink-muted">Help</div>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to="/how-it-works" className="hover:text-gold">How it works</Link>
            </li>
            <li>
              <Link to="/pricing" className="hover:text-gold">Sizes & pricing</Link>
            </li>
            <li>
              <Link to="/books" className="hover:text-gold">My books</Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-gold">Track an order</Link>
            </li>
            <li>
              <Link to="/delivery" className="hover:text-gold">Delivery & order dates</Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-gold">Questions & answers</Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-gold">Contact us</Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-gold">Terms of service</Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-gold">Privacy policy</Link>
            </li>
            <li>
              <Link to="/returns" className="hover:text-gold">Returns & refunds</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-ink-muted sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Namibian Memory Books · Windhoek, Namibia</span>
          <span>Prices will be shown in Namibian dollars (N$).</span>
        </div>
      </div>
    </footer>
  );
}
