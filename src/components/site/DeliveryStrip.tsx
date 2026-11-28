import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ORDER_DEADLINES } from "@/lib/business";

type Deadline = { label: string; service: string; orderBy: string };

/** Last-order dates that have not passed yet. `today` is an ISO date (YYYY-MM-DD). */
export function upcomingDeadlines(deadlines: Deadline[], today: string): Deadline[] {
  return deadlines.filter((d) => d.orderBy >= today);
}

/** Home-page strip pointing at the delivery dates. Shown only while the business has an upcoming last-order date. */
export function DeliveryStrip({ deadlines = ORDER_DEADLINES, today = new Date().toISOString().slice(0, 10) }: { deadlines?: Deadline[]; today?: string }) {
  if (upcomingDeadlines(deadlines, today).length === 0) return null;
  return (
    <section className="container-page">
      <div className="flex flex-col items-center justify-between gap-3 rounded-md bg-secondary px-6 py-5 text-center sm:flex-row sm:text-left">
        <p className="font-sans text-sm font-semibold uppercase tracking-wider">Order in time so your book arrives before the big day</p>
        <Button asChild variant="outline" className="rounded-full uppercase tracking-wider">
          <Link to="/delivery">View delivery dates</Link>
        </Button>
      </div>
    </section>
  );
}
