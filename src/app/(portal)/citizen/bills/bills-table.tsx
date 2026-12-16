"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/overlay";
import { Empty } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { fmtRs, fmtDate, fmtDT } from "@/lib/utils";

export type BillRowData = {
  id: string; issuedISO: string; dueISO: string;
  amount: number; arrears: number; units: number; reading: number;
  status: string; archive: boolean;
  payment: { id: string; method: string; txn: string; paidOnISO: string } | null;
};

export function BillsTable({ rows }: { rows: BillRowData[] }) {
  const [receipt, setReceipt] = useState<BillRowData | null>(null);
  const paidCount = useMemo(() => rows.filter((r) => r.status === "Paid").length, [rows]);

  return (
    <>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr><th>Bill</th><th>Issued</th><th>Units</th><th className="num">Amount</th><th>Due date</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id}>
                <td>
                  <div className="cell-main id-mono">{b.id}</div>
                  <div className="cell-sub">{b.archive ? "archive" : "current cycle"}</div>
                </td>
                <td>{fmtDate(b.issuedISO)}</td>
                <td className="num">{b.units} · {b.reading}</td>
                <td className="num">
                  <b>{fmtRs(b.amount)}</b>
                  {b.arrears ? <div className="cell-sub">incl. arrears {fmtRs(b.arrears)}</div> : null}
                </td>
                <td>{fmtDate(b.dueISO)}</td>
                <td>
                  {b.status === "Paid"
                    ? <span className="chip chip-resolved"><span className="dot" />Paid</span>
                    : b.status === "Overdue"
                      ? <span className="chip chip-breach"><span className="dot" />Overdue</span>
                      : <span className="chip chip-warn"><span className="dot" />Pending</span>}
                  {b.payment ? <div className="cell-sub">{b.payment.method} · {b.payment.txn}</div> : null}
                </td>
                <td>
                  {b.status === "Paid"
                    ? <button className="btn btn-ghost btn-sm" onClick={() => setReceipt(b)}>Receipt</button>
                    : <Link className="btn btn-blue btn-sm" href={`/citizen/bills/${b.id}/pay`}>Pay now</Link>}
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={7}><Empty icon="receipt" title="No bills yet" body="Your first billing run issues at the start of next month." /></td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="pagination"><span className="num">{rows.length} bills · {paidCount} paid</span><div /></div>

      <Modal
        open={!!receipt} onClose={() => setReceipt(null)}
        title="Payment Receipt" sub="WASA Digital · Government of Punjab"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setReceipt(null)}>Close</button>
            <button className="btn btn-blue" onClick={() => window.print()}><Icon name="printer" /> Print</button>
          </>
        }
      >
        {receipt?.payment ? (
          <>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <span className="paid-stamp"><Icon name="check-circle-2" /> Paid</span>
            </div>
            <div className="kv">
              <div className="k">Receipt no</div><div className="v id-mono">{receipt.payment.id}</div>
              <div className="k">Transaction</div><div className="v id-mono">{receipt.payment.txn} · {receipt.payment.method}</div>
              <div className="k">Paid on</div><div className="v">{fmtDT(receipt.payment.paidOnISO)}</div>
              <div className="k">Bill</div><div className="v id-mono">{receipt.id} · {fmtDate(receipt.issuedISO)}</div>
              <div className="k">Units billed</div><div className="v num">{receipt.units} · reading {receipt.reading}</div>
              <div className="k">Amount paid</div><div className="v num" style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 17, color: "var(--navy)" }}>{fmtRs(receipt.amount)}</div>
            </div>
            <div className="sim-note"><Icon name="info" /> Payments are simulated for demonstration — no real transaction has been processed.</div>
          </>
        ) : null}
      </Modal>
    </>
  );
}
