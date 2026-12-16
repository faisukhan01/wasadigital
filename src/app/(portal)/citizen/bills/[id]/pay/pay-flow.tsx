"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { Card, CardHead, Empty } from "@/components/ui/card";
import { Button, LinkButton } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { payBill } from "../../actions";
import { fmtRs, fmtDate } from "@/lib/utils";

const METHODS = [
  ["JazzCash", "Mobile wallet — instant", "JC"],
  ["EasyPaisa", "Mobile wallet — instant", "EP"],
  ["Card", "Debit / credit card", "VISA"],
  ["Challan", "Pay at any bank branch", "CH"],
] as const;

type Bill = { id: string; amount: number; arrears: number; units: number; reading: number; status: string; dueISO: string };
type Citizen = { name: string; consumerNo: string; meterNo: string; plotSize: string; connType: string; mobile: string };

export function PayFlow({ bill, citizen }: { bill: Bill; citizen: Citizen }) {
  const router = useRouter();
  const toast = useToast();
  const [method, setMethod] = useState<string>("JazzCash");
  const [phase, setPhase] = useState<"form" | "processing" | "success">("form");
  const [txn, setTxn] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const run = async () => {
    setErr(null);
    setPhase("processing");
    await new Promise((r) => setTimeout(r, 850));
    const res = await payBill(bill.id, method);
    if (res.error) {
      setPhase("form");
      setErr(res.error);
      toast("error", "Payment failed (simulated)", res.error);
      return;
    }
    setTxn(res.txn ?? null);
    setPhase("success");
    toast("success", "Payment successful", `${fmtRs(bill.amount)} paid via ${method} — receipt generated.`);
    router.refresh();
  };

  if (bill.status === "Paid") {
    return (
      <Card>
        <Empty icon="circle-check-big" title="This bill is already paid" body="No payment is due — the receipt is available on the bills page.">
          <LinkButton href="/citizen/bills" variant="blue">Back to bills</LinkButton>
        </Empty>
      </Card>
    );
  }

  return (
    <div className="grid g2" style={{ maxWidth: 980 }}>
      <Card>
        <CardHead title="Bill summary" right={<span className={`chip ${bill.status === "Overdue" ? "chip-breach" : "chip-warn"}`}>{bill.status}</span>} />
        <div className="card-body">
          <div className="num" style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 800, color: "var(--navy)" }}>{fmtRs(bill.amount)}</div>
          <div className="kv" style={{ marginTop: 14 }}>
            <div className="k">Connection</div><div className="v">{citizen.name} · {citizen.plotSize} · {citizen.connType}</div>
            <div className="k">Consumer no</div><div className="v id-mono">{citizen.consumerNo}</div>
            <div className="k">Meter no</div><div className="v id-mono">{citizen.meterNo}</div>
            <div className="k">Billed units</div><div className="v num">{bill.units} units · reading {bill.reading}</div>
            <div className="k">Arrears</div><div className="v num">{fmtRs(bill.arrears)}</div>
            <div className="k">Due date</div><div className="v">{fmtDate(bill.dueISO)}</div>
          </div>
          <div className="tariff-row total"><span className="tr-k">Total payable</span><span className="tr-v num">{fmtRs(bill.amount)}</span></div>
        </div>
      </Card>

      <Card>
        <CardHead title={phase === "success" ? "Receipt" : "Payment method"} />
        <div className="card-body">
          {phase === "success" ? (
            <>
              <div style={{ textAlign: "center", margin: "8px 0 16px" }}>
                <span className="paid-stamp"><Icon name="check-circle-2" /> Paid</span>
              </div>
              <div className="kv">
                <div className="k">Method</div><div className="v">{method}</div>
                <div className="k">Transaction</div><div className="v id-mono">{txn}</div>
                <div className="k">Bill</div><div className="v id-mono">{bill.id}</div>
                <div className="k">Amount paid</div><div className="v num" style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 17, color: "var(--navy)" }}>{fmtRs(bill.amount)}</div>
              </div>
              <div className="sim-note"><Icon name="info" /> Payments are simulated for demonstration — nothing is charged.</div>
              <LinkButton href="/citizen/bills" variant="green" className="!mt-4 !w-full">Back to bills</LinkButton>
            </>
          ) : (
            <>
              <div className="pay-methods">
                {METHODS.map(([k, d, ic]) => (
                  <div key={k} className={`pay-method ${method === k ? "sel" : ""}`} onClick={() => setMethod(k)} role="button" tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && setMethod(k)}>
                    <span className="pm-ico">{ic}</span>
                    <div><div className="t">{k}</div><div className="d">{d}</div></div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16 }}>
                {method === "Card" ? (
                  <div className="form-grid">
                    <div className="field full">
                      <label htmlFor="cardNo">Card number</label>
                      <div className="input-wrap">
                        <i className="lead"><Icon name="credit-card" /></i>
                        <input id="cardNo" className="lead-pad" placeholder="4111 1111 1111 1111" inputMode="numeric" />
                      </div>
                    </div>
                    <div className="field"><label htmlFor="cardExp">Expiry</label><input id="cardExp" placeholder="12/28" /></div>
                    <div className="field"><label htmlFor="cardCvv">CVV</label><input id="cardCvv" placeholder="•••" type="password" /></div>
                  </div>
                ) : null}
                {method === "JazzCash" || method === "EasyPaisa" ? (
                  <div className="field">
                    <label htmlFor="walNo">Wallet mobile number</label>
                    <div className="input-wrap">
                      <i className="lead"><Icon name="smartphone" /></i>
                      <input id="walNo" className="lead-pad" defaultValue={citizen.mobile} inputMode="tel" />
                    </div>
                    <div className="hint">An OTP prompt is simulated on your wallet app.</div>
                  </div>
                ) : null}
                {method === "Challan" ? (
                  <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.7 }}>
                    A challan (32-A) will be generated against <span className="id-mono">{bill.id}</span>. Print it and pay at any HBL / BOP branch; the bill clears on next-day reconciliation.
                  </div>
                ) : null}
              </div>
              {err ? <div className="auth-error show" role="alert"><Icon name="alert-triangle" /><span>{err}</span></div> : null}
              <div className="sim-note"><Icon name="info" /> Payments are simulated for demonstration — nothing is charged.</div>
              <Button variant="green" size="lg" className="!mt-4 !w-full" icon="lock" onClick={run} disabled={phase === "processing"}>
                {phase === "processing" ? "Processing…" : `Pay ${fmtRs(bill.amount)} securely`}
              </Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
