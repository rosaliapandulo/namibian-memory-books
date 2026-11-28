import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { BTN_FLAT, PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";

export const ADMIN_LOCK_MESSAGE = "The admin is available only on the computer that runs the site.";

/** Shown instead of the admin pages when the site is opened through a public link while sign-in is switched off. */
export function AdminLocked() {
  return (
    <section className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
      <p className="max-w-md text-lg">{ADMIN_LOCK_MESSAGE}</p>
      <Button asChild className={`mt-6 ${BTN_FLAT}`}>
        <Link to="/">Go to the home page</Link>
      </Button>
    </section>
  );
}
