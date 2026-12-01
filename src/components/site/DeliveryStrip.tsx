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
      <div className="flex flex-col items-start justify-between gap-3 border-y border-border py-5 sm:flex-row sm:items-center">
        <p className="font-display text-xl leading-[1.3]">Order in time so your book arrives before the big day</p>
        <Button asChild variant="outline" className="rounded-[4px]">
          <Link to="/delivery">View delivery dates</Link>
        </Button>
      </div>
    </section>
  );
}
