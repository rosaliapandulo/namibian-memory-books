import { useCallback, useEffect, useState } from "react";
import { fetchSuggestions, patchSuggestion, type AdminFilter, type AdminSuggestion } from "@/lib/suggestions/admin-client";
import { STATUSES, SUGGEST_KINDS, isKind, isStatus, kindLabel, type SuggestStatus } from "@/lib/suggestions/suggest-model";
import { EmptyState, PanelHeader, Pill, fieldCls, tableCls, tdCls, thColCls, theadCls, trCls, type Tone } from "./admin-ui";

const TONE: Record<SuggestStatus, Tone> = { new: "wait", seen: "off", planned: "info", done: "good" };
const day = (iso: string) => iso.slice(0, 10);

function Row({ s, onChange, fetchImpl }: { s: AdminSuggestion; onChange: (id: string, change: Partial<AdminSuggestion>) => void; fetchImpl?: typeof fetch | undefined }) {
  const [note, setNote] = useState(s.note);
  const [failed, setFailed] = useState(false);
  const save = async (change: { status?: SuggestStatus; note?: string }) => {
    const ok = await patchSuggestion(s.id, change, fetchImpl);
    setFailed(!ok);
    if (ok) onChange(s.id, change);
  };
  return (
    <tr className={trCls}>
      <td data-label="Kind" className={tdCls}>{kindLabel(s.kind)}</td>
      <td data-label="Suggestion" className={`${tdCls} max-w-sm`}>
        <span className="min-w-0 break-words">
          {s.text}
          {s.email && <span className="mt-1 block text-xs"><a className="underline underline-offset-4" href={`mailto:${s.email}`}>{s.email}</a></span>}
        </span>
      </td>
      <td data-label="Searched for" className={tdCls}>{s.query || "–"}</td>
      <td data-label="Where" className={tdCls}>
        <span className="min-w-0 break-words">{s.page || "–"}{s.panel ? <span className="block text-xs text-muted-foreground">{s.panel}</span> : null}</span>
      </td>
      <td data-label="Date" className={`${tdCls} whitespace-nowrap`}>{day(s.createdAt)}</td>
      <td data-label="Similar" className={tdCls}>{s.similar > 1 ? `${s.similar} alike` : "1"}</td>
      <td data-label="Status" className={tdCls}>
        <span className="flex items-center gap-2">
          <Pill tone={TONE[s.status]}>{STATUSES.find((x) => x.id === s.status)?.label}</Pill>
          <select aria-label={`Status of ${s.text.slice(0, 40)}`} className={fieldCls} value={s.status} onChange={(e) => { if (isStatus(e.target.value)) void save({ status: e.target.value }); }}>
            {STATUSES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
        </span>
      </td>
      <td data-label="Note" className={tdCls}>
        <span className="flex flex-col gap-1">
          <input aria-label={`Note on ${s.text.slice(0, 40)}`} className={`${fieldCls} w-full min-w-[10rem]`} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => { if (note !== s.note) void save({ note }); }} />
          {failed && <span role="alert" className="text-xs text-destructive">Could not save. Try again.</span>}
        </span>
      </td>
    </tr>
  );
}

export function SuggestionsPanel({ fetchImpl }: { fetchImpl?: typeof fetch }) {
  const [filter, setFilter] = useState<AdminFilter>({});
  const [rows, setRows] = useState<AdminSuggestion[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    fetchSuggestions(filter, fetchImpl).then(setRows).catch(() => { setRows([]); setFailed(true); });
  }, [filter, fetchImpl]);
  useEffect(() => { load(); }, [load]);

  const patchRow = (id: string, change: Partial<AdminSuggestion>) => setRows((list) => list?.map((r) => (r.id === id ? { ...r, ...change } : r)) ?? list);
  const filtered = !!(filter.status || filter.kind);

  return (
    <section className="space-y-6" aria-labelledby="suggestions-heading">
      <PanelHeader id="suggestions-heading" title="Suggestions" />

      <div className="flex flex-wrap items-end gap-4">
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Status</span>
          <select className={fieldCls} value={filter.status ?? ""} onChange={(e) => setFilter((f) => ({ ...f, status: isStatus(e.target.value) ? e.target.value : "" }))}>
            <option value="">All</option>
            {STATUSES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Kind</span>
          <select className={fieldCls} value={filter.kind ?? ""} onChange={(e) => setFilter((f) => ({ ...f, kind: isKind(e.target.value) ? e.target.value : "" }))}>
            <option value="">All</option>
            {SUGGEST_KINDS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
        </label>
      </div>

      {failed && <p role="alert" className="rounded-[4px] border border-border bg-muted/50 px-4 py-3 text-sm">Suggestions could not be loaded. Check that you are signed in as an administrator, then reload.</p>}
      {rows === null ? (
        <p role="status" className="text-sm text-muted-foreground">Loading</p>
      ) : rows.length === 0 && !failed ? (
        <EmptyState title={filtered ? "No suggestions match these filters" : "No suggestions yet"}>
          {filtered ? "Choose All to see every suggestion." : "When a customer says what they could not find, it will appear here."}
        </EmptyState>
      ) : rows.length > 0 ? (
        <div className="rounded-[4px] border border-border bg-card p-4 max-[820px]:p-3">
          <table className={tableCls}>
            <thead className={theadCls}>
              <tr>{["Kind", "Suggestion", "Searched for", "Where", "Date", "Similar", "Status", "Note"].map((h) => <th key={h} scope="col" className={thColCls}>{h}</th>)}</tr>
            </thead>
            <tbody>{rows.map((s) => <Row key={s.id} s={s} onChange={patchRow} fetchImpl={fetchImpl} />)}</tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}

export default SuggestionsPanel;
