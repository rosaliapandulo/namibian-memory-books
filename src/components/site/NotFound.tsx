import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { BTN_FLAT, LINK_HIT, PAGE_NARROW } from "@/components/site/layout";

export const NOT_FOUND_TITLE = "Page not found | Namibian Memory Books";

/** The 404 page: one plain sentence, one button, three places to go next. */
export function NotFound() {
  useEffect(() => {
    const before = document.title;
    document.title = NOT_FOUND_TITLE;
    return () => { document.title = before; };
  }, []);
  return (
    <div className={`${PAGE_NARROW} flex min-h-[60vh] flex-col justify-center py-16 text-center md:py-24`}>
      <p className="eyebrow text-xs! text-primary-deep">404</p>
      <h1 className="mt-3 text-5xl md:text-6xl">This page is missing</h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        The page you are looking for does not exist or has moved.
      </p>
      <div className="mt-8">
        <Button asChild size="lg" className={BTN_FLAT}>
          <Link to="/">Go home</Link>
        </Button>
      </div>
      <nav aria-label="Pages you might want" className="mt-8 flex flex-wrap justify-center gap-x-6 text-sm">
        <Link to="/shop" className={`${LINK_HIT} underline underline-offset-4 hover:text-primary`}>Shop photo books</Link>
        <Link to="/occasions" className={`${LINK_HIT} underline underline-offset-4 hover:text-primary`}>Choose an occasion</Link>
        <Link to="/contact" className={`${LINK_HIT} underline underline-offset-4 hover:text-primary`}>Contact us</Link>
      </nav>
    </div>
  );
}
