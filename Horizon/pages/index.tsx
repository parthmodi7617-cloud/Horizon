import { useEffect, useState, useRef } from "react";
import Head from "next/head";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  LockKeyhole,
  ShieldCheck,
  FileText,
  House,
  MessageCircle,
  Handshake,
  Landmark,
  X,
  Check,
  ChevronRight,
  Send,
  Clock3,
  Eye,
  Wallet,
  Layers,
} from "lucide-react";
import type { View } from "../src/case";
import { emi } from "../src/finance";
type Call = NonNullable<View["evidence"]>["calls"][number];
type Bill = Call["open"][number];
const lakh = (v: number) =>
  (v < 0 ? "−" : "") + "₹" + (Math.abs(v) / 1e7).toFixed(2) + "L";
const rs = (v: number) =>
  "₹" + (v / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const date = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
async function api(action: string, key: string, fields: object = {}) {
  const res = await fetch("/api/case", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Horizon": "demo",
      ...(key ? { Authorization: "Bearer " + key } : {}),
    },
    body: JSON.stringify({ action, ...fields }),
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.error);
  return result;
}
function Blocks({ items, open }: { items: Bill[]; open: (b: Bill) => void }) {
  return (
    <div className="blocks">
      {items.map((b) => (
        <button
          key={b.ref}
          title={b.ref + " • " + b.age + " days"}
          className={b.age > 60 ? "hot" : "warm"}
          onClick={() => open(b)}
        >
          {b.age > 60 ? "!" : "–"}
          <small>{b.ref.slice(-4)}</small>
        </button>
      ))}
    </div>
  );
}
function Loan({ data }: { data: NonNullable<View["finance"]> }) {
  const [rate, R] = useState(12),
    [term, T] = useState(60),
    [scenario, S] = useState(0);
  const payment = emi(450000000, rate, term);
  const flows = data.monthly.map(
    (m) =>
      m.net -
      payment -
      (scenario === 1
        ? m.lost
        : scenario === 2
          ? Math.round(m.receipts * 0.15)
          : 0),
  );
  const max = Math.max(...flows.map(Math.abs));
  return (
    <article>
      <label>Historical replay • ₹45 lakh</label>
      <h2>Can I afford the machine?</h2>
      <div className="line">
        <strong>
          {rs(Math.round(payment / 100) * 100)} <small>/ month</small>
        </strong>
        <div>
          <select
            aria-label="Interest"
            value={rate}
            onChange={(e) => R(+e.target.value)}
          >
            {[10, 12, 14, 16].map((x) => (
              <option key={x} value={x}>
                {x}%
              </option>
            ))}
          </select>{" "}
          <select
            aria-label="Term"
            value={term}
            onChange={(e) => T(+e.target.value)}
          >
            {[36, 48, 60, 72].map((x) => (
              <option key={x} value={x}>
                {x} mo
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="choices">
        {["Base", "No Sunrise", "Sales −15%"].map((l, i) => (
          <button
            key={l}
            className={scenario === i ? "active" : ""}
            onClick={() => S(i)}
          >
            {l}
          </button>
        ))}
      </div>
      <h3>{flows.filter((v) => v < 0).length} months with net outflows</h3>
      <small>Monthly bank movement after EMI • Dec 2025 – Nov 2026</small>
      <div className="chart">
        {flows.map((v, i) => (
          <div key={i} title={rs(v)}>
            <i
              style={{
                bottom: v >= 0 ? "50%" : undefined,
                top: v < 0 ? "50%" : undefined,
                height: (Math.abs(v) * 47) / max + "%",
                background: v < 0 ? "#d67560" : "#216553",
              }}
            />
            <small>{"DJFMAMJJASON"[i]}</small>
          </div>
        ))}
      </div>
      <p>
        {
          [
            "One additional EMI each month.",
            "Remove actual Sunrise receipts once, keeping supply unchanged.",
            "Assume a 15% sales decline cuts receipts by 15% in those same months.",
          ][scenario]
        }{" "}
        Keep recorded payments, tax and existing debt service unchanged. No
        additional machine income. Illustrative terms.
      </p>
      <aside>
        Recorded bank low of {lakh(data.low)} on {date(data.day)}. Check
        statements and any overdraft before borrowing.
      </aside>
      <details>
        <summary>View monthly calculations</summary>
        <div className="line">
          <b>Month</b>
          <b>Actual net</b>
          <b>Scenario</b>
        </div>
        {data.monthly.map((m, i) => (
          <div className="line" key={m.month}>
            {m.month}
            <span>{lakh(m.net)}</span>
            {lakh(flows[i])}
          </div>
        ))}
      </details>
    </article>
  );
}
function Replay({
  e,
  open,
}: {
  e: NonNullable<View["evidence"]>;
  open: (b: Bill) => void;
}) {
  const [idx, I] = useState(3);
  const r = e.replay[idx];
  return (
    <article>
      <div className="line">
        <label>Living conditions</label>
        <b className={r.over60 ? "bad" : "ok"}>{r.status}</b>
      </div>
      <h2>No Sunrise bill unpaid beyond 60 days</h2>
      <p>
        Historical replay • {date(r.day!)} • {lakh(r.outstanding!)} unpaid
      </p>
      <Blocks items={r.open} open={open} />
      <p>! Over 60 days　 – Up to 60 days</p>
      <aside>
        {r.proof?.length
          ? lakh(r.over60!) +
            " across " +
            r.proof.length +
            " older bills. Select a bill for proof."
          : "All open bills are within 60 days."}
      </aside>
      <div className="choices">
        {e.replay.map((r, i) => (
          <button
            key={r.day}
            className={idx === i ? "active" : ""}
            onClick={() => I(i)}
          >
            {date(r.day!).slice(0, 6)}
          </button>
        ))}
      </div>
      <small>
        Invoice age is measured at each checkpoint. Contractual due dates are
        unavailable.
      </small>
    </article>
  );
}
function Figures({ v }: { v: View }) {
  const n = v.numbers;
  return (
    <article>
      <label>From books • 29 Nov 2026</label>
      <h2>Business summary</h2>
      {n ? (
        <>
          <div className="line">
            Net sales <b>{lakh(n.revenue)}</b>
          </div>
          <div className="line">
            Existing loan <b>{lakh(n.debt)}</b>
          </div>
          <div className="line">
            Top three buyers <b>{n.top.toFixed(2)}%</b>
          </div>
          <details>
            <summary>Why did sales fall?</summary>
            <p>
              Sales fell from {lakh(n.months[5])} in May to {lakh(n.months[6])}{" "}
              in June and {lakh(n.months[7])} in July. The books do not explain
              why. Check production and order records.
            </p>
          </details>
          {v.finance && (
            <details>
              <summary>
                Indicative cover · {v.finance.cover.toFixed(2)}×
              </summary>
              <p>
                {lakh(v.finance.earnings)} operating earnings proxy ÷ (
                {lakh(v.finance.service)} recorded debt service + 12
                illustrative EMIs of {rs(Math.round(v.emi / 100) * 100)}).
                Ignores stock changes, depreciation, tax and cash conversion.
                Terms assumed at 12% over 60 months.
              </p>
            </details>
          )}
        </>
      ) : (
        <p>Summary withheld by owner.</p>
      )}
    </article>
  );
}
export default function Index() {
  const [v, V] = useState<View>(),
    [tab, Tab] = useState("Home"),
    [bill, BillOpen] = useState<Bill>(),
    [message, Msg] = useState(""),
    [error, Err] = useState(""),
    [answer, Ans] = useState<{ text: string; refs: string[] }>(),
    [draft, Draft] = useState({ summary: false, collections: false }),
    [preview, Preview] = useState<View>(),
    [text, Text] = useState(""),
    [q, Q] = useState("");
  const key = useRef(""),
    version = useRef(-1);
  function go(t: string) {
    Tab(t);
    Msg("");
    Err("");
    Preview(undefined);
    window.scrollTo(0, 0);
  }
  function apply(r: View) {
    if (r.s.version <= version.current) return;
    version.current = r.s.version;
    V(r);
    BillOpen(undefined);
    Ans(undefined);
    Preview(undefined);
    Msg("");
    Draft({ summary: r.s.summary, collections: r.s.collections });
  }
  useEffect(() => {
    const token = new URLSearchParams(location.hash.slice(1)).get("owner");
    if (token) {
      sessionStorage.setItem("horizonOwner", token);
      history.replaceState(null, "", "/");
    }
    key.current = sessionStorage.getItem("horizonOwner") || "";
    const poll = () =>
      api("view", key.current)
        .then(apply)
        .catch((e) => {
          Err(e.message);
          if (!key.current) {
            V(undefined);
            version.current = -1;
            BillOpen(undefined);
            Ans(undefined);
          }
        });
    poll();
    const id = setInterval(poll, 2500);
    window.addEventListener("focus", poll);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", poll);
    };
  }, []);
  const banner = (
    <Head>
      <title>Horizon • Machine finance</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </Head>
  );
  if (!v)
    return (
      <main>
        {banner}
        {error || "Opening Horizon…"}
        {error && (
          <button
            onClick={() => {
              sessionStorage.clear();
              location.reload();
            }}
          >
            Open lender view
          </button>
        )}
      </main>
    );
  const { s, owner, evidence: e, finance } = v,
    c = e?.calls[0];
  async function act(action: string, note = "") {
    try {
      Err("");
      const r = await api(action, key.current, {
        ...draft,
        version: s.version,
        note,
      });
      if (action === "preview") {
        Preview(r);
        return;
      }
      if (action === "ask") {
        if (r.version === version.current) Ans(r);
        return;
      }
      apply(r);
      Text("");
      Msg("Saved · Both views will update.");
    } catch (err) {
      Err((err as Error).message);
    }
  }
  const links = [
    ["Home", House],
    ["Bills", FileText],
    ["Loan", Wallet],
    ["Share", Handshake],
    ["Ask", MessageCircle],
  ] as const;
  const locked = (
    <article>
      <LockKeyhole />
      <h2>Cannot assess</h2>
      <p>
        Some records are withheld. Related totals, scenarios and evidence are
        unavailable.
      </p>
      <button onClick={() => go("Share")}>
        Request evidence <ArrowRight />
      </button>
    </article>
  );
  const chat = (
    <article>
      <label>Guided answers • Tally</label>
      <h2>Ask Horizon</h2>
      <p>Search verified answers using the records available to this view.</p>
      <form
        onSubmit={(ev) => {
          ev.preventDefault();
          act("ask", q);
        }}
      >
        <input
          aria-label="Question"
          value={q}
          onChange={(ev) => Q(ev.target.value)}
          placeholder="Ask about sales, bills or debt"
          required
        />
        <button aria-label="Ask question">
          <Send />
        </button>
      </form>
      <div className="wrap">
        {[
          "Who to call first?",
          "Annual sales",
          "Existing debt",
          "Can I afford it?",
          "Top three buyers?",
          "Why did June sales fall?",
        ].map((k) => (
          <button
            className="quiet"
            key={k}
            onClick={() => {
              Q(k);
              act("ask", k);
            }}
          >
            {k}
          </button>
        ))}
      </div>
      {answer && (
        <aside>
          {answer.text}
          <div className="wrap">
            {answer.refs.map((id) => {
              const b = e?.calls
                .flatMap((c) => c.open)
                .find((x) => x.ref === id);
              return b ? (
                <button key={id} className="quiet" onClick={() => BillOpen(b)}>
                  {id}
                </button>
              ) : (
                <small key={id}>Sample voucher · {id}</small>
              );
            })}
          </div>
        </aside>
      )}
    </article>
  );
  const conversation = (
    <article>
      <label>Loan file • Requests</label>
      <h2>{owner ? "The bank will ask" : "Ask the owner"}</h2>
      {s.request && (
        <aside>
          <b>Ms. Iyer</b>
          <p>{s.request}</p>
        </aside>
      )}
      {s.reply && (
        <aside>
          <b>Owner says</b>
          <p>{s.reply}</p>
        </aside>
      )}
      {owner && !s.request && (
        <p>
          No lender requests yet. Check the January balance and recent
          collections before sharing.
        </p>
      )}
      {owner && s.request && !s.collections && (
        <p>
          Share collection evidence above to reply. Replies are visible to the
          lender.
        </p>
      )}
      {(!owner || (s.request && s.collections)) && (
        <>
          <textarea
            aria-label="Message"
            maxLength={450}
            placeholder={
              owner
                ? "Write a reply for Ms. Iyer"
                : "Ask for a collection plan or clarification"
            }
            value={text}
            onChange={(ev) => Text(ev.target.value)}
          />
          <button
            disabled={!text.trim()}
            onClick={() => act(owner ? "reply" : "request", text)}
          >
            {owner ? "Send reply" : "Send request"} <Send />
          </button>
        </>
      )}
      {s.reply && !owner && !s.proposed && (
        <button className="quiet" onClick={() => act("propose")}>
          Propose 60-day condition
        </button>
      )}
      {s.proposed && (
        <>
          <h3>Proposed condition</h3>
          <p>
            No Sunrise invoice unpaid beyond 60 days. Acceptance allows the
            lender to check the four historical dates.
          </p>
          <b>{s.answer || "Awaiting owner decision"}</b>
          {owner && (
            <div className="wrap">
              {["Accepted", "Counter · 90 days", "Declined"].map((a) => (
                <button
                  key={a}
                  className="quiet"
                  onClick={() => act("answer", a)}
                >
                  {a}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </article>
  );
  return (
    <>
      {banner}
      <header>
        <div className="line">
          <div className="brand">
            <i />
            <i />
            <i />
            Horizon
          </div>
          <div className="wrap">
            <b className="badge">{owner ? "Owner" : "Lender"}</b>
            {owner ? (
              <a href="/" target="_blank" rel="noopener noreferrer">
                Lender <ArrowUpRight />
              </a>
            ) : (
              <button className="quiet" onClick={() => go("Access")}>
                Owner access
              </button>
            )}
          </div>
        </div>
      </header>
      <main>
        <div className="line intro">
          <div>
            <label>
              {owner
                ? "Shree Ganesh Polymers"
                : "Credit review  /  machinery finance"}
              　·　29 NOV 2026
            </label>
            <h1>{owner ? "Namaste, Mr. Kulkarni" : "Shree Ganesh Polymers"}</h1>
            <p>Chakan, Pune　 /　 ₹45 lakh machine loan</p>
          </div>
          <div className="circle">{owner ? "MK" : "MI"}</div>
        </div>
        <nav>
          {links.map(([name, Icon]) => (
            <button
              key={name}
              onClick={() => go(name)}
              className={tab === name ? "active" : ""}
            >
              <Icon />
              {name === "Share" && !owner ? "Requests" : name}
              {name === "Share" && s.request && !s.reply ? " •" : ""}
            </button>
          ))}
        </nav>
        {error && <aside>{error}</aside>}
        {message && <aside role="status">{message}</aside>}
        {tab === "Access" && (
          <article>
            <h2>Owner access</h2>
            <p>
              Use the private owner link printed in the server terminal. This
              lender session has no owner credentials.
            </p>
            <button onClick={() => go("Home")}>Back to lender</button>
          </article>
        )}
        {tab === "Home" && (
          <div className="grid2">
            <div>
              {owner && c ? (
                <article className="hero">
                  <label>Call first</label>
                  <h2>{c.name}</h2>
                  <h1>{lakh(c.total.value).replace("L", " lakh")}</h1>
                  <p>
                    {c.open.length} unpaid bills • Last receipt {date(c.last!)}
                  </p>
                  <Blocks items={c.open} open={BillOpen} />
                  <p>
                    {c.open.filter((b) => b.age > 60).length} bills over 60 days
                    old total {lakh(c.old.value)}.
                  </p>
                  <div className="wrap">
                    <button onClick={() => go("Bills")}>
                      See bills <ArrowRight />
                    </button>
                    <button className="ghost" onClick={() => go("Reminder")}>
                      Write message
                    </button>
                  </div>
                </article>
              ) : (
                <article className="hero">
                  <label>Indicative assessment</label>
                  <h2>{finance ? "Review before offer" : "Cannot assess"}</h2>
                  <p>
                    {finance
                      ? "Reconcile the January bank deficit, review recovery of older bills and verify machine earnings."
                      : "Evidence is incomplete. Ask for permission before assessing repayment."}
                  </p>
                  <button onClick={() => go("Share")}>
                    Review requests <ArrowRight />
                  </button>
                </article>
              )}
              {owner ? (
                <button className="tile" onClick={() => go("Share")}>
                  <ShieldCheck />
                  <div>
                    What will the bank see?
                    <p>Preview permissions and requests</p>
                  </div>
                  <ChevronRight />
                </button>
              ) : (
                <Figures v={v} />
              )}
            </div>
            <div>
              {owner ? (
                <>
                  <article>
                    <label>Machine loan • ₹45 lakh</label>
                    <strong>
                      {rs(Math.round(v.emi / 100) * 100)}{" "}
                      <small>per month</small>
                    </strong>
                    <p>Illustrative EMI at 12% for 60 months</p>
                    <button onClick={() => go("Loan")}>
                      Check affordability <ArrowRight />
                    </button>
                  </article>
                  <Figures v={v} />
                </>
              ) : e && s.answer === "Accepted" ? (
                <Replay e={e} open={BillOpen} />
              ) : e ? (
                conversation
              ) : (
                locked
              )}
            </div>
          </div>
        )}
        {tab === "Reminder" && c && (
          <article>
            <h2>Reminder draft</h2>
            <p>
              Hello {c.name}, please confirm the payment date for the open bills
              older than 60 days totalling {rs(c.old.value)}. Can I resend any
              of these invoices?
            </p>
            <p>
              {c.open
                .filter((b) => b.age > 60)
                .map((b) => b.ref)
                .join(", ")}
            </p>
            <button
              onClick={async (ev) => {
                try {
                  await navigator.clipboard.writeText(
                    ev.currentTarget
                      .parentElement!.innerText.split("draft")[1]
                      .split("Copy message")[0],
                  );
                  Msg("Copied. Review before sending.");
                } catch {
                  Err("Select and copy the draft manually.");
                }
              }}
            >
              Copy message
            </button>
          </article>
        )}
        {tab === "Bills" &&
          (e ? (
            <div className="grid2">
              <article>
                <label>Open bills • {lakh(e.ar)}</label>
                <h2>Who to call first</h2>
                <p>
                  Ranked by amount over 60 days, then oldest last receipt. Age
                  alone cannot establish lateness.
                </p>
                {e.calls.map((a, i) => (
                  <details key={a.name} open={i === 0}>
                    <summary>
                      {a.name} · {lakh(a.total.value)}
                    </summary>
                    <p>
                      {lakh(a.old.value)} over 60 days • Last receipt {a.last}
                    </p>
                    {a.open.map((b) => (
                      <button
                        key={b.ref}
                        className="bill"
                        onClick={() => BillOpen(b)}
                      >
                        <b className={b.age > 60 ? "bad" : "ok"}>{b.age}d</b>
                        {b.ref}
                        <span>{rs(b.open)}</span>
                      </button>
                    ))}
                  </details>
                ))}
              </article>
              {owner || s.answer === "Accepted" ? (
                <Replay e={e} open={BillOpen} />
              ) : (
                conversation
              )}
            </div>
          ) : (
            locked
          ))}
        {tab === "Loan" &&
          (finance ? (
            <div className="grid2">
              <Loan data={finance} />
              <Figures v={v} />
            </div>
          ) : (
            locked
          ))}
        {tab === "Ask" && chat}
        {tab === "Share" && (
          <div className="grid2">
            <div>
              {owner ? (
                <article>
                  <label>Owner control</label>
                  <h2>What will the bank see?</h2>
                  {(["summary", "collections"] as const).map((k) => (
                    <label className="switch" key={k}>
                      <input
                        type="checkbox"
                        checked={draft[k]}
                        onChange={() => {
                          Draft({ ...draft, [k]: !draft[k] });
                          Preview(undefined);
                        }}
                      />
                      {k === "summary"
                        ? "Sales, top three share & debt"
                        : "All buyer names, bills & receipts including Sunrise"}
                    </label>
                  ))}
                  <p>
                    Sharing both includes bank balances and stress scenarios.
                    Hiding collections clears the discussion and condition.
                    Previously viewed records cannot be recalled.
                  </p>
                  <div className="wrap">
                    <button className="quiet" onClick={() => act("preview")}>
                      <Eye /> Preview
                    </button>
                    <button onClick={() => act("share")}>
                      Confirm sharing
                    </button>
                  </div>
                  <p>
                    Now shared ·{" "}
                    {[
                      s.summary ? "Summary" : "",
                      s.collections ? "Collections" : "",
                    ]
                      .filter(Boolean)
                      .join(" + ") || "Nothing"}
                  </p>
                  {preview && (
                    <aside>
                      <b>Lender preview</b>
                      <p>
                        {preview.finance
                          ? "Review before offer"
                          : "Cannot assess repayment"}
                      </p>
                      {preview.evidence ? (
                        <p>
                          All named buyer bills including{" "}
                          {preview.evidence.calls[0].name} ·{" "}
                          {lakh(preview.evidence.ar)} total
                        </p>
                      ) : (
                        "Customer evidence withheld."
                      )}
                      <Figures v={preview} />
                    </aside>
                  )}
                </article>
              ) : (
                <Figures v={v} />
              )}
            </div>
            <div>
              {conversation}
              {e && s.answer === "Accepted" && <Replay e={e} open={BillOpen} />}
            </div>
          </div>
        )}
        <footer>Horizon　 /　 Tally export · Historical demonstration</footer>
      </main>
      {bill && (
        <div className="shade" onClick={() => BillOpen(undefined)}>
          <article role="dialog" onClick={(ev) => ev.stopPropagation()}>
            <div className="line">
              <label>From books • Sales voucher</label>
              <button className="quiet" onClick={() => BillOpen(undefined)}>
                <X />
              </button>
            </div>
            <h2>{bill.party}</h2>
            <strong>{rs(bill.open)}</strong>
            <p>Unpaid including GST • {bill.age} days at this checkpoint</p>
            <aside>
              {bill.ref}　 /　 {date(bill.date)}
            </aside>
            <p>Matched receipts · {bill.ids.slice(1).join(", ") || "None"}</p>
          </article>
        </div>
      )}
    </>
  );
}
