"use client";

import { useRouter } from "next/navigation";

/** Dense pagination bar — page state lives in the URL for shareable triage views. */
export function Pagination({
  total, page, per, basePath, extraQuery = {},
}: {
  total: number; page: number; per: number; basePath: string; extraQuery?: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const pages = Math.max(1, Math.ceil(total / per));
  const go = (p: number) => {
    const q = new URLSearchParams({ page: String(p), ...Object.fromEntries(Object.entries(extraQuery).filter(([, v]) => v)) });
    router.push(`${basePath}?${q.toString()}`);
  };
  const btns: React.ReactNode[] = [];
  for (let p = 1; p <= pages; p++) {
    if (pages > 7 && p > 3 && p < pages && Math.abs(p - page) > 1) {
      if (btns[btns.length - 1] !== "…") btns.push(<button key={`e${p}`} disabled>…</button>);
      continue;
    }
    btns.push(
      <button key={p} className={p === page ? "cur" : ""} onClick={() => go(p)}>{p}</button>,
    );
  }
  return (
    <div className="pagination">
      <span className="num">{total.toLocaleString()} records · page {page} of {pages}</span>
      <div className="pages">
        <button onClick={() => go(Math.max(1, page - 1))} disabled={page === 1}>Prev</button>
        {btns}
        <button onClick={() => go(Math.min(pages, page + 1))} disabled={page === pages}>Next</button>
      </div>
    </div>
  );
}
