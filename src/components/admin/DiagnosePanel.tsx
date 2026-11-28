import { useEffect, useState } from "react";
import { useAuth, useHostIsLocal, useIsAdmin } from "@/lib/auth";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { describeAccess } from "@/lib/access";
import { launchChecklist } from "@/lib/launch-readiness";
import { usePricesShown } from "@/lib/pricing/price-store";
import { AdminCard, PanelHeader, Pill, tableCls, tdCls, thColCls, thRowCls, theadCls, trCls } from "./admin-ui";

type StorageInfo = { indexedDb: boolean; persisted: boolean | null; usage: string | null };

const mb = (n: number) => `${(n / 1048576).toFixed(1)} MB`;

async function readStorage(): Promise<StorageInfo> {
  const indexedDb = typeof indexedDB !== "undefined";
  let persisted: boolean | null = null;
  let usage: string | null = null;
  try {
    const s = typeof navigator !== "undefined" ? navigator.storage : undefined;
    if (s?.persisted) persisted = await s.persisted();
    if (s?.estimate) {
      const e = await s.estimate();
      if (typeof e.usage === "number" && typeof e.quota === "number") {
        usage = `${mb(e.usage)} used of about ${mb(e.quota)}`;
      }
    }
  } catch {
    /* the browser refused to say: shown as "unknown" */
  }
  return { indexedDb, persisted, usage };
}

/** Admin-only view of who this account is, what it can open and why, and what the site is set up with. */
export default function DiagnosePanel() {
  const { user } = useAuth();
  const { isAdmin } = useIsAdmin();
  const hostIsLocal = useHostIsLocal();
  const pricesShown = usePricesShown();
  const [storage, setStorage] = useState<StorageInfo | null>(null);
  useEffect(() => {
    let live = true;
    void readStorage().then((s) => {
      if (live) setStorage(s);
    });
    return () => {
      live = false;
    };
  }, []);

  const roles = isAdmin ? ["admin"] : [];
  const routes = describeAccess(roles, AUTH_BYPASS, !!user, hostIsLocal);
  const checklist = launchChecklist();
  const mode = import.meta.env.MODE;

  const th = (t: string) => <th scope="col" className={thColCls}>{t}</th>;
  const card = (label: string, children: React.ReactNode) => (
    <div className="rounded-[4px] border border-border bg-card p-4">
      <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</h3>
      <div className="mt-2">{children}</div>
    </div>
  );

  return (
    <section className="space-y-6" aria-labelledby="diagnose-title">
      <PanelHeader id="diagnose-title" title="Diagnose" intro="What is going on: who is signed in, what they can open, and what is set up. Nothing private is shown here." />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4">
        {card("Sign-in mode", (
          <>
            <p className="font-display text-2xl font-medium">{AUTH_BYPASS ? "Preview mode" : "Sign-in on"}</p>
            <p data-testid="diagnose-signin-mode" className="mt-1 text-sm text-muted-foreground">
              {AUTH_BYPASS
                ? "Preview mode is on: sign-in is switched off and a pretend visitor is signed in. Only for demos. The admin opens only on the computer that runs the site."
                : "Preview mode is off: sign-in is on and visitors must sign in for private pages."}
            </p>
          </>
        ))}
        {card("Account", (
          <>
            <p className="break-words font-display text-2xl font-medium"><span>{user?.email ?? "Nobody is signed in"}</span></p>
            <p className="mt-1 text-sm text-muted-foreground">The account you are using now.</p>
          </>
        ))}
        {card("Role", (
          <>
            <p data-testid="diagnose-roles" className="font-display text-2xl font-medium">
              Roles: {roles.length ? roles.join(", ") : "none (a regular account)"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Roles are set in the database. Ask the developer to add or remove the admin role.</p>
          </>
        ))}
      </div>

      <AdminCard title="Pages this account can open" help="Each page, whether this account gets in, and why.">
        <table className={tableCls}>
          <thead className={theadCls}><tr>{th("Page")}{th("Address")}{th("Result")}{th("Why")}</tr></thead>
          <tbody className="max-[820px]:block">
            {routes.map((r) => (
              <tr key={r.path} className={trCls}>
                <th scope="row" className={thRowCls}>{r.label}</th>
                <td data-label="Address" className={`${tdCls} font-mono text-xs text-muted-foreground`}>{r.path}</td>
                <td data-label="Result" className={tdCls}><Pill tone={r.allowed ? "good" : "bad"}>{r.allowed ? "Open" : "Blocked"}</Pill></td>
                <td data-label="Why" className={`${tdCls} text-muted-foreground max-[820px]:text-right`}>{r.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>

      <AdminCard title="What is set up" help="The launch list and the price switch, as the site itself reads them.">
        <ul className="divide-y divide-border text-sm">
          {checklist.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span>{i.label}</span>
              <Pill tone={i.done ? "good" : "wait"}>{i.done ? "Done" : "To do"}</Pill>
            </li>
          ))}
          <li className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span>{pricesShown ? "Prices are set, so they show on the site." : "No prices set, so no prices show anywhere."}</span>
            <Pill tone={pricesShown ? "good" : "wait"}>{pricesShown ? "Done" : "To do"}</Pill>
          </li>
        </ul>
      </AdminCard>

      <AdminCard title="This browser" help="Where the settings on this device are kept.">
        <ul className="divide-y divide-border text-sm">
          <li className="py-3">
            Saved settings storage:{" "}
            {!storage ? "checking..." : storage.indexedDb ? "available" : "not available, so settings cannot be saved here"}
          </li>
          <li className="py-3">
            {!storage || storage.persisted === null
              ? "Kept safe from clean-up: unknown"
              : storage.persisted
                ? "Saved data is kept safe from automatic clean-up."
                : "Saved data may be removed by the browser if space runs low."}
          </li>
          {storage?.usage && <li className="py-3">Space: {storage.usage}</li>}
          <li data-testid="diagnose-build" className="py-3">
            Build mode: {mode}
            {import.meta.env.DEV ? " (development)" : ""}
          </li>
        </ul>
      </AdminCard>
    </section>
  );
}
