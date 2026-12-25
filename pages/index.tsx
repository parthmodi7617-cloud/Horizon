import { firstFailure, traceBill } from "../src/trail";
import { createContext, useContext } from "react";
const Hindi = createContext(false);
function choice(a: string) {
  return a === "Accepted"
    ? "स्वीकृत"
    : a === "Declined"
      ? "अस्वीकृत"
      : a
        ? "90 दिन का प्रस्ताव"
        : "मालिक के जवाब का इंतज़ार";
}
function useLabels() {
  const hi = useContext(Hindi);
  return (en: string, hn: string) => (hi ? hn : en);
}
import { useEffect, useState, useRef } from "react";
import Head from "next/head";
import {
  PhoneCall,
  Play,
  Pause,
  Sparkles,
  Languages,
  CalendarDays,
  MapPin,
  MessageSquareText,
  CircleAlert,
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
function useFormats() {
  const hi = useContext(Hindi);
  const lakh = (v: number) =>
    (v < 0 ? "−" : "") +
    "₹" +
    (Math.abs(v) / 1e7).toFixed(2) +
    (hi ? " लाख" : "L");

  const date = (d: string) =>
    new Date(d + "T00:00:00Z").toLocaleDateString(hi ? "hi-IN" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  return { date, lakh };
}
const rs = (v: number) =>
  "₹" + (v / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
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
function HorizonMark() {
  return (
    <svg viewBox="0 0 44 38" aria-hidden="true" className="hmark">
      <path fill="#f9a75e" d="M5 20a17 17 0 0 1 34 0Z" />
      <path
        fill="#104b42"
        d="M0 16q13 0 24 5t20 0q-4 7-16 7C18 28 13 20 0 21Z M4 25c13-2 18 10 34 5-10 11-21 3-34-5"
      />
    </svg>
  );
}
function Mill() {
  return (
    <svg className="mill" viewBox="0 0 340 218" aria-hidden="true">
      <defs>
        <linearGradient id="rise" x2="0" y2="1">
          <stop stopColor="#ffca80" />
          <stop offset="1" stopColor="#ff895b" />
        </linearGradient>
        <linearGradient id="fade">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset=".44" stopColor="#fff" />
        </linearGradient>
        <mask id="field">
          <rect width="340" height="218" fill="url(#fade)" />
        </mask>
        <pattern id="roof" width="5" height="4" patternUnits="userSpaceOnUse">
          <path stroke="#9eded1" strokeWidth=".6" d="M0 4L5 0" />
        </pattern>
      </defs>
      <g mask="url(#field)">
        <g stroke="#a7e3cf" fill="none" opacity=".19">
          {[85, 102, 120, 139, 159, 181].map((r) => (
            <circle key={r} cx="241" cy="110" r={r} />
          ))}
        </g>
        <circle cx="241" cy="110" r="65" fill="url(#rise)" />
        <path
          fill="#437c70"
          d="M0 166L95 90l19 8 36-26 24 24 16-4 46 31 42-39 11 2 45-33 20 7v146H0"
        />
        <path
          fill="#235b53"
          d="M0 166L108 113l42 22 50-23 52 19 30-24 29-6 32-26v130H0"
        />
        <g stroke="#f1eac6" strokeWidth="1.5" strokeLinecap="round" fill="none">
          <path d="M127 52q5-2 8 3 3-6 9-6M154 33q4-1 7 3 2-5 7-5M144 64q3 0 5 3 2-4 6-4" />
        </g>
        <g stroke="#92bdab" strokeWidth="1.2" fill="#15473f">
          <path d="M264 155l3-78h11l3 78M289 147l2-54h10l3 54" />
          <path strokeWidth="4" d="M267 86h11M291 102h10" />
          <path d="M119 183v-35l46-25v19l47-25v21l47-26v71Z" />
          <path fill="url(#roof)" d="M259 112l71 26v45h-71Z" />
          <path
            fill="#1a544d"
            d="M107 186v-23l58-17 41 17v23Z M208 183v-25h103v25Z"
          />
        </g>
        <g fill="#ffdb98">
          {Array.from({ length: 10 }, (_, i) => (
            <rect
              key={i}
              width="5"
              height="9"
              x={216 + i * 9}
              y="165"
              opacity={i % 4 === 1 ? 0.45 : 1}
            />
          ))}
          {[127, 136, 145, 176, 185, 194].map((x) => (
            <rect key={x} x={x} y="165" width="6" height="10" />
          ))}
        </g>
        <path fill="#103e37" d="M0 160Q50 122 110 170T240 180T360 158V218H0Z" />
        <g stroke="#9ecfbb" strokeWidth=".9" opacity=".6" fill="none">
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M22 ${148 + i * 6} C110 ${129 + i * 9} 135 ${231 + i * 3} 270 ${175 + i * 6} Q308 ${161 + i * 7} 346 ${170 + i * 6}`}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
function SalesTrace({ values }: { values: number[] }) {
  const tr = useLabels(),
    { lakh } = useFormats();
  const [k, set] = useState(11);
  const min = Math.min(...values),
    spread = Math.max(...values) - min || 1;
  const y = (v: number) => 65 - ((v - min) / spread) * 52;
  const d = values
    .map((v, i) => (i ? "L" : "M") + (i * 40 + 20) + " " + y(v))
    .join(" ");
  const months = tr(
    "Dec Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov",
    "दिस जन फर मार्च अप्रै मई जून जुल अग सित अक्टू नव",
  ).split(" ");
  return (
    <div className="trace">
      <div className="traceTop">
        <small>{tr("Monthly sales", "मासिक बिक्री")}</small>
        <b aria-live="polite">
          {months[k]} · {lakh(values[k])}
        </b>
      </div>
      <svg viewBox="0 0 480 84" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="water" x2="0" y2="1">
            <stop stopColor="#58bd9e" stopOpacity=".35" />
            <stop offset="1" stopColor="#58bd9e" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {[14, 40, 66].map((v) => (
          <path
            key={v}
            d={"M0 " + v + "h480"}
            stroke="#dce5df"
            strokeDasharray="3 4"
          />
        ))}
        <path d={d + " V84 H20 Z"} fill="url(#water)" />
        <path
          d={d}
          fill="none"
          stroke="#157764"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d={"M" + (20 + k * 40) + " 1v82"}
          stroke="#49897b"
          strokeDasharray="3 3"
        />
        {values.map((v, i) => (
          <circle
            key={i}
            cx={20 + i * 40}
            cy={y(v)}
            r={i === k ? 6 : 4}
            fill={i === 6 || i === 7 ? "#e68c39" : "#157764"}
            stroke="white"
            strokeWidth="2"
          />
        ))}
      </svg>
      <div className="months">
        {values.map((v, i) => (
          <button
            key={i}
            aria-pressed={k === i}
            aria-label={months[i] + " " + lakh(v)}
            onFocus={() => set(i)}
            onMouseEnter={() => set(i)}
            onClick={() => set(i)}
          >
            {months[i]}
          </button>
        ))}
      </div>
    </div>
  );
}
function AccessSlip({ v, accepted = false }: { v: View; accepted?: boolean }) {
  const tr = useLabels();
  return (
    <div className="accessSlip">
      <label>
        <ShieldCheck />
        {tr("Lender access", "बैंक की अनुमति")}
      </label>
      {[
        [tr("Sales & existing debt", "बिक्री और कर्ज"), !!v.numbers],
        [tr("All buyer balances", "सभी खरीदारों का बकाया"), !!v.evidence],
        [tr("Cash stress tests", "नकदी के अनुमान"), !!v.finance],
        [
          tr("Condition history", "शर्त का इतिहास"),
          !!v.evidence?.replay.length || (accepted && !!v.evidence),
        ],
      ].map(([name, ok]) => (
        <div key={String(name)}>
          <span>{name}</span>
          <b className={ok ? "permitted" : ""}>
            {ok ? <Check /> : <LockKeyhole />}
            {ok ? tr("Shared", "साझा") : tr("Unavailable", "उपलब्ध नहीं")}
          </b>
        </div>
      ))}
    </div>
  );
}

function Blocks({ items, open }: { items: Bill[]; open: (b: Bill) => void }) {
  const tr = useLabels();
  const { date, lakh } = useFormats();
  return (
    <div className="blocks">
      {items.map((b) => (
        <button
          key={b.ref}
          aria-label={
            b.ref + " · " + b.age + tr(" days · ", " दिन · ") + lakh(b.open)
          }
          title={b.ref + " • " + b.age + tr(" days", " दिन")}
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
function Purchase({ data }: { data: NonNullable<View["finance"]> }) {
  const tr = useLabels(),
    { lakh } = useFormats();
  return (
    <article className="purchase">
      <b>
        {tr(
          "Proposed purchase · quotation pending",
          "प्रस्तावित खरीद · कोटेशन बाकी है",
        )}
      </b>
      <div className="line">
        {tr("Assumed machine price", "अनुमानित मशीन मूल्य")}{" "}
        <b>{lakh(data.funding.price)}</b>
      </div>
      <div className="line">
        {tr("Requested loan", "ऋण की माँग")} <b>{lakh(data.funding.loan)}</b>
      </div>
      <div className="line">
        {tr("Owner contribution", "मालिक का योगदान")} (
        {data.funding.ownerPercent}%) <b>{lakh(data.funding.contribution)}</b>
      </div>
      <small>
        {tr(
          "Assumes fresh owner funds at purchase. Verify the source before release. Only the loan attracts EMI.",
          "खरीद के समय मालिक अलग से पैसा लगाएंगे। ऋण देने से पहले स्रोत जाँचें। किस्त केवल ऋण पर है।",
        )}
      </small>
    </article>
  );
}
function Loan({ data }: { data: NonNullable<View["finance"]> }) {
  const tr = useLabels();
  const { date, lakh } = useFormats();
  const [rate, R] = useState(12),
    [term, T] = useState(60),
    [scenario, S] = useState(0);
  const payment = emi(data.funding.loan, rate, term);
  const scenarios = [0, 1, 2].map((i) =>
    data.monthly.map(
      (m) =>
        m.net -
        payment -
        (i === 1 ? m.lost : i === 2 ? Math.round(m.receipts * 0.15) : 0),
    ),
  );
  const flows = scenarios[scenario];
  const [month, selectMonth] = useState(11);
  const max = Math.max(1, ...scenarios.flat().map(Math.abs));
  return (
    <article className="loanCard">
      <label>
        {tr("Historical replay • ₹45 lakh", "पिछले आँकड़ों पर गणना • ₹45 लाख")}
      </label>
      <h2>
        {tr("Can I afford the machine?", "क्या मैं मशीन की किस्त चुका सकता हूँ?")}
      </h2>
      <div className="line">
        <strong>
          {rs(Math.round(payment / 100) * 100)}{" "}
          <small>{tr("/ month", "प्रति माह")}</small>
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
                {x} {tr("mo", "महीने")}{" "}
              </option>
            ))}
          </select>
        </div>
      </div>
      <label>
        {tr("Compare 12-month cash changes", "12 महीने की नकदी की तुलना")}
      </label>
      <div className="choices compare">
        {[
          tr("Base", "सामान्य"),
          tr("No Sunrise", "सनराइज से शून्य"),
          tr("Sales −15%", "बिक्री −15%"),
        ].map((l, i) => (
          <button
            key={l}
            aria-pressed={scenario === i}
            className={scenario === i ? "active" : ""}
            onClick={() => S(i)}
          >
            <span>{l}</span>
            <b>{lakh(scenarios[i].reduce((a, b) => a + b, 0))}</b>
          </button>
        ))}
      </div>
      <h3>
        {flows.filter((v) => v < 0).length}{" "}
        {tr("months with net outflows", "महीनों में खाते से ज़्यादा पैसा गया")}
      </h3>
      <small>
        {tr(
          "Monthly bank movement after EMI • Dec 2025 – Nov 2026",
          "किस्त के बाद मासिक नकदी • दिस॰ 2025 – नव॰ 2026",
        )}
      </small>

      <div className="chart">
        {flows.map((v, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={month === i}
            aria-label={data.monthly[i].month + " " + rs(v)}
            onClick={() => selectMonth(i)}
            title={rs(v)}
          >
            <i
              style={{
                bottom: v >= 0 ? "50%" : undefined,
                top: v < 0 ? "50%" : undefined,
                height: (Math.abs(v) * 47) / max + "%",
                background: v < 0 ? "#d67560" : "#216553",
              }}
            />
            <small>
              {tr(
                "DJFMAMJJASON"[i],
                "दि ज फ मा अ म जू जु अ सि अ न".split(" ")[i],
              )}
            </small>
          </button>
        ))}
      </div>
      <div className="line" aria-live="polite">
        <small>
          {tr("Select a month", "महीना चुनें")} · {data.monthly[month].month}
        </small>
        <b>{rs(flows[month])}</b>
      </div>
      <p>
        {
          [
            tr("One additional EMI each month.", "हर महीने एक अतिरिक्त किस्त।"),
            tr(
              "Remove actual Sunrise receipts once, keeping supply unchanged.",
              "सनराइज से मिले भुगतान हटा दिए हैं। आपूर्ति वही मानी है।",
            ),
            tr(
              "Assume a 15% sales decline cuts receipts by 15% in those same months.",
              "15% बिक्री घटने पर उन्हीं महीनों में वसूली भी 15% कम मानी है।",
            ),
          ][scenario]
        }{" "}
        {tr(
          "Keep recorded payments, tax and existing debt service unchanged. No additional machine income. Illustrative terms.",
          "खर्च, कर और पुराने कर्ज की किस्तें वही मानी हैं। नई मशीन से अतिरिक्त आय नहीं जोड़ी है। ये अनुमान हैं।",
        )}{" "}
      </p>
      <aside>
        {" "}
        {tr("Recorded bank low of", "सबसे कम बैंक बैलेंस")} {lakh(data.low)}{" "}
        {tr("on", "तारीख")} {date(data.day)}
        {tr(
          ". Check statements and any overdraft before borrowing.",
          "। ऋण लेने से पहले बैंक स्टेटमेंट और ओवरड्राफ्ट की जाँच करें।",
        )}{" "}
      </aside>
      <details>
        <summary>{tr("View monthly calculations", "महीनेवार हिसाब देखें")}</summary>
        <div className="line">
          <b>{tr("Month", "महीना")}</b>
          <b>{tr("Actual net", "असल अंतर")}</b>
          <b>{tr("Scenario", "अनुमान")}</b>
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
function BillTrail({e, bill, open}: {
  e: NonNullable<View["evidence"]>;
  bill: Bill;
  open: (bill: Bill) => void;
}) {
  const tr = useLabels();
  const {date, lakh} = useFormats();
  const series = traceBill(e, bill.ref);
  if (!series.some(r => r.bill)) return null;
  return <section className="billTrail">
    <b>{tr("Follow this invoice", "इस बिल का इतिहास")}</b>
    <p>{tr("Historical replay · choose a checkpoint", "पुराने रिकॉर्ड · तारीख चुनें")}</p>
    <div className="ageTrack">{series.map(({day,bill:b,flagged}) =>
      <button key={day} disabled={!b} data-old={flagged}
        aria-pressed={!!b && b.age === bill.age}
        onClick={() => b && open(b)}>
        <span>{date(day).split(" ").slice(0,2).join(" ")}</span>
        <strong>{b ? b.age + tr("d"," दिन") : "—"}</strong>
        <span>{b ? lakh(b.open) : tr("No entry","रिकॉर्ड नहीं")}</span>
      </button>
    )}</div>
    <small>{bill.age > 60 ? tr("Over 60 days at this checkpoint.", "इस तारीख पर 60 दिन से पुराना।") : tr("Within 60 days at this checkpoint.", "इस तारीख पर 60 दिन के भीतर।")} {tr("Age is measured from issue, not a payment deadline.", "उम्र बिल की तारीख से गिनी गई है। भुगतान की अंतिम तारीख अज्ञात है।")}</small>
  </section>;
}

function PriorityProof({calls}: {calls: Call[]}) {
  const tr = useLabels();
  const {lakh} = useFormats();
  const first = calls[0];
  const biggest = calls.reduce((a,b)=>a.total.value>b.total.value?a:b);
  if(first===biggest || first.old.value <= biggest.old.value) return null;
  const short = (c:Call) => c.name.split(" ")[0];
  return <details className="priorityProof">
    <summary><Layers/>{tr(`Why ${short(first)} before ${short(biggest)}?`,`${short(biggest)} से पहले ${short(first)} क्यों?`)}<ChevronRight/></summary>
    <div className="proofContent">
      <div className="barLabels"><span>{tr("Unpaid", "बकाया")}</span><span>{tr("Over 60 days","60 दिन से अधिक")}</span></div>
      {[first, biggest].map(c=><div key={c.name}>
        <div className="barValues"><b>{short(c)} · {lakh(c.total.value)}</b><b>{lakh(c.old.value)}</b></div>
        <div className="barRail"><i style={{width:100*c.total.value/biggest.total.value+"%"}}><em style={{width:100*c.old.value/c.total.value+"%"}}/></i></div>
      </div>)}
      <small>{tr(`${short(biggest)} owes more, but ${short(first)} has more money tied up in bills older than 60 days. That sets the call order.`,`${short(biggest)} का कुल बकाया अधिक है, पर ${short(first)} के पुराने बिलों में अधिक पैसा अटका है। इसलिए पहले उसे फ़ोन करें।`)}</small>
    </div>
  </details>
}

function Replay({
  e,
  open,
}: {
  e: NonNullable<View["evidence"]>;
  open: (b: Bill) => void;
}) {
  const tr = useLabels();
  const { date, lakh } = useFormats();
  const [idx, I] = useState(3);
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (idx === 3) {
      play(false);
      return;
    }
    const timer = setTimeout(() => I(idx + 1), 2000);
    return () => clearTimeout(timer);
  }, [idx, playing]);
  const r = e.replay[idx];
  const first = firstFailure(e);
  const previous = e.replay[idx-1];
  const newlyFlagged = r.proof?.filter(b => !previous?.proof?.some(p => p.ref === b.ref)) ?? [];
  return (
    <article className={"history " + (r.over60 ? "failed" : "passed")}>
      <div className="line">
        <label>{tr("Living conditions", "शर्त की जाँच")}</label>
        <b className={r.over60 ? "bad" : "ok"}>
          {tr(r.status, r.over60 ? "शर्त पूरी नहीं हुई" : "शर्त पूरी हुई")}
        </b>
      </div>
      <h2>
        {tr(
          "No Sunrise bill unpaid beyond 60 days",
          "सनराइज का कोई बिल 60 दिन से ज़्यादा बकाया न हो",
        )}
      </h2>
      <p>
        {" "}
        {tr("Historical replay •", "पुराने रिकॉर्ड •")} {date(r.day!)} •{" "}
        {lakh(r.outstanding!)} {tr("unpaid", "बकाया")}{" "}
      </p>
      <div className="conditionAmount" aria-live="polite" key={idx}>
        <b>{lakh(r.over60 ?? 0)}</b>
        <span>{tr("unpaid over 60 days", "60 दिन से अधिक बकाया")}</span>
      </div>
      <Blocks items={r.open} open={open} />
      <p>
        {tr("! Over 60 days – Up to 60 days", "! 60 दिन से अधिक   – 60 दिन तक")}
      </p>
      <aside>
        {r.proof?.length
          ? lakh(r.over60!) +
            tr(" across ", " • ") +
            r.proof.length +
            tr(
              " older bills. Select a bill for proof.",
              " पुराने बिल। प्रमाण के लिए बिल चुनें।",
            )
          : tr(
              "All open bills are within 60 days.",
              "सभी बकाया बिल 60 दिन तक के हैं।",
            )}
      </aside>
      {first >= 0 && <div className="turning">
        <button type="button" onClick={() => { play(false); I(first); }}>
          <Clock3/>{tr("First failed check","पहली असफल जाँच")} · {date(e.replay[first].day!)} <ArrowRight/>
        </button>
        {previous && newlyFlagged.length > 0 && <div>
          <small>{tr("Newly over 60 days since the previous check", "पिछली जाँच के बाद 60 दिन पार करने वाले बिल")}</small>
          <div className="wrap">{newlyFlagged.map(b=>
            <button key={b.ref} onClick={()=>{play(false);open(b)}}>
              <FileText/> {b.ref.split("/").pop()} · {rs(b.open)} <ArrowUpRight/>
            </button>)}</div>
        </div>}
      </div>}
      <div className="choices timeline">
        {e.replay.map((r, i) => (
          <button
            key={r.day}
            aria-label={
              date(r.day!) +
              " · " +
              tr(r.status, r.over60 ? "शर्त पूरी नहीं हुई" : "शर्त पूरी हुई")
            }
            aria-pressed={i === idx}
            data-failed={!!r.over60}
            className={idx === i ? "active" : ""}
            onClick={() => {
              play(false);
              I(i);
            }}
          >
            {tr(
              date(r.day!).slice(0, 6),
              ["31 अग", "30 सित", "31 अक्टू", "29 नव"][i],
            )}
          </button>
        ))}
      </div>
      <button
        className="quiet replay"
        onClick={() => {
          if (!playing && idx === 3) I(0);
          play(!playing);
        }}
      >
        {playing ? <Pause /> : <Play />}
        {playing ? tr("Pause", "रोकें") : tr("Play history", "पुराने रिकॉर्ड चलाएँ")}
      </button>
      <small>
        {" "}
        {tr(
          "Invoice age is measured at each checkpoint. Contractual due dates are unavailable.",
          "हर तारीख पर बिल जारी होने से बीते दिन गिने गए हैं। भुगतान की तय तारीखें उपलब्ध नहीं हैं।",
        )}{" "}
      </small>
    </article>
  );
}
function Figures({ v }: { v: View }) {
  const tr = useLabels();
  const { date, lakh } = useFormats();
  const n = v.numbers;
  return (
    <article className="figures">
      <label>{tr("From books • 29 Nov 2026", "बहीखाते से • 29 नवंबर 2026")}</label>
      <h2>{tr("Business summary", "कारोबार का सार")}</h2>
      {n ? (
        <>
          <div className="line">
            {" "}
            {tr("Net sales", "कर रहित बिक्री")} <b>{lakh(n.revenue)}</b>
          </div>
          <div className="line">
            {" "}
            {tr("Existing loan", "मौजूदा कर्ज")} <b>{lakh(n.debt)}</b>
          </div>
          <div className="line">
            {" "}
            {tr("Top three buyers", "तीन सबसे बड़े ग्राहकों का हिस्सा")}{" "}
            <b>{n.top.toFixed(2)}%</b>
          </div>
          <SalesTrace values={n.months} />
          <details>
            <summary>{tr("Why did sales fall?", "बिक्री क्यों घटी?")}</summary>
            {n.units.slice(5, 9).map((qty, i) => (
              <div key={i} className="line">
                <b>
                  {tr(
                    ["May", "June", "July", "August"][i],
                    ["मई", "जून", "जुलाई", "अगस्त"][i],
                  )}
                </b>
                <span>
                  {qty.toLocaleString("en-IN")} {tr("units", "इकाइयाँ")}
                </span>
                {lakh(n.months[i + 5])}
              </div>
            ))}
            <p>
              {" "}
              {tr("Sales fell from", "मई की बिक्री")} {lakh(n.months[5])}{" "}
              {tr("in May to", "से घटकर जून में")} {lakh(n.months[6])}{" "}
              {tr("in June and", "और जुलाई में")} {lakh(n.months[7])}{" "}
              {tr(
                "in July. The books do not explain why. Check production and order records.",
                "हुई। कारण जानने के लिए उत्पादन और ऑर्डर रिकॉर्ड देखें।",
              )}{" "}
            </p>
          </details>
          {v.finance && (
            <details>
              <summary>
                {" "}
                {tr("Indicative cover ·", "कर्ज चुकाने की अनुमानित क्षमता ·")}{" "}
                {v.finance.cover.toFixed(2)}×
              </summary>
              <p>
                {lakh(v.finance.earnings)}{" "}
                {tr("operating earnings proxy ÷ (", "अनुमानित परिचालन आय ÷ (")}{" "}
                {lakh(v.finance.service)}{" "}
                {tr(
                  "recorded debt service + 12 illustrative EMIs of",
                  "पुराने कर्ज का भुगतान + 12 नई किस्तें, प्रत्येक",
                )}{" "}
                {rs(Math.round(v.emi / 100) * 100)}
                {tr(
                  "). Ignores stock changes, depreciation, tax and cash conversion. Terms assumed at 12% over 60 months.",
                  ")। स्टॉक में बदलाव, मूल्यह्रास, कर और वसूली का समय शामिल नहीं हैं। 12% ब्याज और 60 महीने माने हैं।",
                )}{" "}
              </p>
            </details>
          )}
        </>
      ) : (
        <p>{tr("Summary withheld by owner.", "मालिक ने सार साझा नहीं किया।")}</p>
      )}
    </article>
  );
}
export default function Index() {
  const [hi, set] = useState(false);
  useEffect(() => set(localStorage.getItem("horizon-language") === "hi"), []);
  useEffect(() => {
    document.documentElement.lang = hi ? "hi" : "en";
  }, [hi]);
  return (
    <Hindi.Provider value={hi}>
      <Dashboard
        toggle={() => {
          localStorage.setItem("horizon-language", hi ? "en" : "hi");
          set(!hi);
        }}
      />
    </Hindi.Provider>
  );
}
function Dashboard({ toggle }: { toggle: () => void }) {
  const tr = useLabels();
  const { date, lakh } = useFormats();
  const hi = useContext(Hindi);

  const [v, V] = useState<View>(),
    [tab, Tab] = useState("Home"),
    [bill, BillOpen] = useState<Bill>(),
    [message, Msg] = useState(""),
    [error, Err] = useState(""),
    [answer, Ans] = useState<{
      text: string;
      refs: string[];
      mode: string;
      status: string;
    }>(),
    [busy, Busy] = useState(false),
    [draft, Draft] = useState({
      summary: false,
      collections: false,
      limited: false,
    }),
    [preview, Preview] = useState<View>(),
    [text, Text] = useState(""),
    [q, Q] = useState("");
  const key = useRef(""),
    version = useRef(-1);
  useEffect(() => {
    if (!bill) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") BillOpen(undefined);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [bill]);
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
    Draft({
      summary: r.s.summary,
      collections: r.s.collections,
      limited: r.s.limited,
    });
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
      <title>{tr("Horizon • Machine finance", "Horizon • मशीन ऋण")}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </Head>
  );
  if (!v)
    return (
      <main>
        {banner}
        {error || tr("Opening Horizon…", "Horizon खुल रहा है…")}
        {error && (
          <button
            onClick={() => {
              sessionStorage.clear();
              location.reload();
            }}
          >
            {" "}
            {tr("Open lender view", "बैंक का पेज खोलें")}{" "}
          </button>
        )}
      </main>
    );
  const { s, owner, evidence: e, finance } = v,
    c = e?.calls[0];
  async function act(action: string, note = "") {
    try {
      Err("");
      if (action === "ask") {
        if (busy) return;
        Busy(true);
        Ans(undefined);
      }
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
      Msg(tr("Saved · Both views will update.", "सहेज लिया। दोनों पेज अपडेट होंगे।"));
    } catch (err) {
      Err((err as Error).message);
    } finally {
      if (action === "ask") Busy(false);
    }
  }
  const links = [
    ["Home", House],
    ["Bills", FileText],
    ["Loan", Wallet],
    ["Share", Handshake],
    ["Ask", Sparkles],
  ] as const;
  const locked = (
    <article className="lockCard">
      <LockKeyhole />
      <h2>
        {tab === "Home"
          ? tr("What’s missing?", "क्या बाकी है?")
          : tr("Cannot assess", "आकलन अधूरा")}
      </h2>
      <p>
        {" "}
        {tr(
          "Some records are withheld. Related totals, scenarios and evidence are unavailable.",
          "कुछ रिकॉर्ड साझा नहीं हुए हैं। संबंधित कुल राशि, अनुमान और प्रमाण उपलब्ध नहीं हैं।",
        )}{" "}
      </p>
      <AccessSlip v={v} />
      <button onClick={() => go("Share")}>
        {" "}
        {tr("Request evidence", "प्रमाण माँगें")} <ArrowRight />
      </button>
    </article>
  );
  const chat = (
    <article className="chatCard">
      <Sparkles />
      <label>
        {tr("Ask in English or हिंदी • Tally", "हिंदी या अंग्रेज़ी में पूछें • Tally")}
      </label>
      <h2>{tr("Ask Horizon", "Horizon से पूछें")}</h2>
      <p>
        {" "}
        {tr(
          "Answers use the current sharing permissions. If Groq routing is enabled, your question may be sent to Groq. Leave out sensitive details.",
          "साझा करने की अनुमति के अनुसार जवाब मिलते हैं। Groq चालू होने पर सवाल उसे भेजा जा सकता है। निजी जानकारी न लिखें।",
        )}{" "}
      </p>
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
          placeholder={tr(
            "Ask about sales, bills or debt",
            "बिक्री, बिल या कर्ज के बारे में पूछें",
          )}
          required
        />
        <button disabled={busy} aria-label={tr("Ask question", "सवाल पूछें")}>
          <Send />
        </button>
      </form>
      {busy && (
        <p role="status">
          {tr("Checking the available records…", "रिकॉर्ड जाँचे जा रहे हैं…")}
        </p>
      )}
      {answer && (
        <aside>
          <small>
            {hi && answer.mode.startsWith("Local") ? "स्थानीय" : answer.mode} ·{" "}
            {answer.status === "verified"
              ? tr(
                  "From records or stated assumptions",
                  "रिकॉर्ड या बताए गए अनुमानों से",
                )
              : tr("No figures released", "कोई राशि नहीं दिखाई गई")}
          </small>
          <p>{answer.text}</p>
          {answer.status === "restricted" && !owner && (
            <button
              onClick={() => {
                Text(
                  tr(
                    "Please review access to the records needed for this assessment.",
                    "कृपया इस आकलन के लिए ज़रूरी रिकॉर्ड साझा करें।",
                  ),
                );
                go("Share");
              }}
            >
              {" "}
              {tr("Request access", "अनुमति माँगें")}{" "}
            </button>
          )}
          <div className="wrap">
            {answer.refs.map((id) => {
              const b =
                e?.replay
                  .find((r) => answer.text.startsWith(r.day!))
                  ?.open.find((x) => x.ref === id) ||
                e?.calls.flatMap((c) => c.open).find((x) => x.ref === id);
              return b ? (
                <button key={id} className="quiet" onClick={() => BillOpen(b)}>
                  {id}
                </button>
              ) : (
                <small key={id}>
                  {tr("Sample voucher ·", "उदाहरण वाउचर ·")} {id}
                </small>
              );
            })}
          </div>
        </aside>
      )}
      <div className="wrap">
        {(hi
          ? [
              "पहले किसे फोन करें?",
              ...(e ? ["सनराइज को अशोका से पहले फोन क्यों करें?"] : []),
              "कुल बिक्री",
              "मौजूदा कर्ज",
              "किस्त कितनी होगी?",
              "मालिक का योगदान कितना है?",
              "शीर्ष तीन ग्राहक",
              "जून में बिक्री क्यों घटी?",
              "अक्टूबर की शर्त",
              "बिक्री 15% गिरी तो?",
            ]
          : [
              "Who to call first?",
              ...(e ? ["Why call Sunrise before Ashoka?"] : []),
              "Annual sales",
              "Existing debt",
              "Can I afford it?",
              "Owner contribution?",
              "Top three buyers?",
              "Why did June sales fall?",
              "October condition?",
              "Sales fall 15%?",
              "पहले किसे फोन करें?",
              "मौजूदा कर्ज कितना है?",
            ]
        ).map((k) => (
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
    </article>
  );
  const conversation = (
    <article>
      <label>{tr("Loan file • Requests", "ऋण आवेदन • अनुरोध")}</label>
      <h2>
        {owner
          ? tr("The bank will ask", "बैंक क्या पूछेगा?")
          : tr("Ask the owner", "मालिक से पूछें")}
      </h2>
      {e?.calls
        .find((c) => /Bharat Rail/i.test(c.name))
        ?.open.filter((b) => b.date.startsWith("2026-08"))
        .map((b) => (
          <aside key={b.ref}>
            <b>Bharat Rail · {lakh(b.open)}</b>
            <p>
              {tr(
                "An August bill remains open despite later bills being paid. Check the payment reference before assuming a dispute.",
                "बाद के बिल चुकाए गए, लेकिन अगस्त का बिल बाकी है। विवाद मानने से पहले भुगतान का संदर्भ जाँचें।",
              )}
            </p>
            <button className="quiet" onClick={() => BillOpen(b)}>
              {b.ref}
            </button>
          </aside>
        ))}
      {s.request && (
        <aside>
          <b>{tr("Ms. Iyer", "सुश्री अय्यर")}</b>
          <p>{s.request}</p>
        </aside>
      )}
      {s.reply && (
        <aside>
          <b>{tr("Owner says", "मालिक का जवाब")}</b>
          <p>{s.reply}</p>
        </aside>
      )}
      {owner && !s.request && (
        <p>
          {" "}
          {tr(
            "No lender requests yet. Check the January balance and recent collections before sharing.",
            "बैंक से अभी कोई अनुरोध नहीं है। साझा करने से पहले जनवरी का बैलेंस और हाल की वसूली जाँचें।",
          )}{" "}
        </p>
      )}
      {owner && s.request && (!s.collections || s.limited) && (
        <p>
          {" "}
          {tr(
            "Share collection evidence above to reply. Replies are visible to the lender.",
            "जवाब देने के लिए ऊपर वसूली के सभी रिकॉर्ड साझा करें। बैंक आपका जवाब देख सकेगा।",
          )}{" "}
        </p>
      )}
      {(!owner || (s.request && s.collections && !s.limited)) && (
        <>
          <textarea
            aria-label="Message"
            maxLength={450}
            placeholder={
              owner
                ? tr("Write a reply for Ms. Iyer", "सुश्री अय्यर के लिए जवाब लिखें")
                : tr(
                    "Ask for a collection plan or clarification",
                    "वसूली की योजना या स्पष्टीकरण माँगें",
                  )
            }
            value={text}
            onChange={(ev) => Text(ev.target.value)}
          />
          <button
            disabled={!text.trim()}
            onClick={() => act(owner ? "reply" : "request", text)}
          >
            {owner
              ? tr("Send reply", "जवाब भेजें")
              : tr("Send request", "अनुरोध भेजें")}{" "}
            <Send />
          </button>
        </>
      )}
      {s.reply &&
        !owner &&
        (!s.proposed || s.answer === "Counter · 90 days") && (
          <button className="quiet" onClick={() => act("propose")}>
            {" "}
            {tr("Propose 60-day condition", "60 दिन की शर्त रखें")}{" "}
          </button>
        )}
      {s.proposed && (
        <>
          <h3>{tr("Proposed condition", "प्रस्तावित शर्त")}</h3>
          <p>
            {" "}
            {tr(
              "No Sunrise invoice unpaid beyond 60 days. Acceptance allows the lender to check the four historical dates.",
              "सनराइज का कोई बिल 60 दिन से ज़्यादा बकाया न हो। मंज़ूरी के बाद बैंक चार पुरानी तारीखों पर यह शर्त जाँच सकेगा।",
            )}{" "}
          </p>
          <b>{tr(s.answer || "Awaiting owner decision", choice(s.answer))}</b>
          {owner && (
            <div className="wrap">
              {["Accepted", "Counter · 90 days", "Declined"].map((a) => (
                <button
                  key={a}
                  className="quiet"
                  onClick={() => act("answer", a)}
                >
                  {tr(a, choice(a))}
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
            <HorizonMark />
            Horizon
          </div>{" "}
          <nav>
            {links.map(([name, Icon]) => (
              <button
                key={name}
                aria-current={tab === name ? "page" : undefined}
                onClick={() => go(name)}
                className={tab === name ? "active" : ""}
              >
                <Icon />
                {tr(
                  name === "Share" && !owner ? "Requests" : name,
                  {
                    Home: "होम",
                    Bills: "बिल",
                    Loan: "ऋण",
                    Share: owner ? "साझा करें" : "अनुरोध",
                    Ask: "पूछें",
                  }[name],
                )}
                {name === "Share" && s.request && !s.reply ? " •" : ""}
              </button>
            ))}
          </nav>{" "}
          <div className="wrap">
            <button
              className="language"
              onClick={() => {
                toggle();
                Ans(undefined);
                Msg("");
              }}
            >
              <Languages />
              {tr("हिंदी", "English")}
            </button>
            <b className="badge">
              {owner ? tr("Owner", "मालिक") : tr("Lender", "बैंक")}
            </b>
            {owner ? (
              <a href="/" target="_blank" rel="noopener noreferrer">
                {" "}
                {tr("Lender", "बैंक")} <ArrowUpRight />
              </a>
            ) : (
              <button className="quiet" onClick={() => go("Access")}>
                {" "}
                {tr("Owner access", "मालिक का पेज")}{" "}
              </button>
            )}
          </div>
        </div>
      </header>
      <main className={owner ? "owner" : "lender"}>
        <div className="line intro">
          <div>
            <label>
              {owner
                ? "Shree Ganesh Polymers"
                : tr(
                    "Credit review  /  machinery finance",
                    "ऋण समीक्षा / मशीन",
                  )}{" "}
            </label>
            <h1>
              {owner
                ? tr("Namaste, Mr. Kulkarni", "नमस्ते, कुलकर्णी जी")
                : "Shree Ganesh Polymers"}
            </h1>
            <p>
              <MapPin />
              {tr(
                "Chakan, Pune   ·   ₹45 lakh machine loan",
                "चाकण, पुणे / मशीन के लिए ₹45 लाख का ऋण",
              )}
            </p>
          </div>
          <div className="asof">
            <CalendarDays />
            <div>
              <small>{tr("Books through", "बहीखाते की तारीख")}</small>
              <b>{tr("29 Nov 2026", "29 नवंबर 2026")}</b>
            </div>
          </div>
        </div>

        {error && <aside>{error}</aside>}
        {message && <aside role="status">{message}</aside>}
        {tab === "Access" && (
          <article>
            <h2>{tr("Owner access", "मालिक का पेज")}</h2>
            <p>
              {" "}
              {tr(
                "Use the private owner link printed in the server terminal. This lender session has no owner credentials.",
                "सर्वर टर्मिनल में दिया गया निजी लिंक खोलें। बैंक के इस पेज से मालिक की जानकारी नहीं खुलती।",
              )}{" "}
            </p>
            <button onClick={() => go("Home")}>
              {tr("Back to lender", "बैंक के पेज पर लौटें")}
            </button>
          </article>
        )}
        {tab === "Home" && (
          <div className="grid2 dashboard">
            <div>
              {owner && c ? (
                <article className="hero priority">
                  <Mill />
                  <label>
                    <PhoneCall />
                    {tr("Call first", "पहले फ़ोन करें")}
                  </label>
                  <h2>{c.name}</h2>
                  <h1>
                    {lakh(c.total.value).replace("L", tr(" lakh", " लाख"))}
                  </h1>
                  <p>
                    {c.open.length}{" "}
                    {tr(
                      "unpaid bills • Last receipt",
                      "बकाया बिल • अंतिम भुगतान",
                    )}{" "}
                    {date(c.last!)}
                  </p>
                  <div className="scan">
                    <span>{tr("Invoice trail", "बिल का विवरण")}</span>
                    <span>
                      {tr("Select a bill for proof", "प्रमाण के लिए बिल चुनें")}{" "}
                      <ArrowUpRight />
                    </span>
                  </div>
                  <Blocks items={c.open} open={BillOpen} />
                  <p className="alarm">
                    <CircleAlert />
                    <span>
                      {c.open.filter((b) => b.age > 60).length}{" "}
                      {tr(
                        "bills over 60 days old total",
                        "बिल 60 दिन से पुराने हैं। कुल राशि",
                      )}{" "}
                      {lakh(c.old.value)}.
                    </span>
                  </p>
                  {e && <PriorityProof calls={e.calls}/>}
                  <div className="wrap">
                    <button onClick={() => go("Bills")}>
                      {" "}
                      {tr("See bills", "बिल देखें")} <ArrowRight />
                    </button>
                    <button className="ghost" onClick={() => go("Reminder")}>
                      {" "}
                      <MessageSquareText />
                      {tr("Write message", "संदेश लिखें")}{" "}
                    </button>
                  </div>
                </article>
              ) : (
                <article className="hero decision">
                  <label>
                    <ShieldCheck />
                    {tr("Indicative assessment", "प्रारंभिक आकलन")}
                  </label>
                  <h2>
                    {finance
                      ? tr("Conditional review", "शर्तों के साथ समीक्षा")
                      : tr("Cannot assess", "आकलन अधूरा")}
                  </h2>
                  <p>
                    {finance
                      ? tr(
                          "Reconcile the January bank deficit, review recovery of older bills and verify machine earnings.",
                          "जनवरी का नकारात्मक बैलेंस, पुराने बिलों की वसूली और मशीन की अनुमानित कमाई जाँचें।",
                        )
                      : tr(
                          "Evidence is incomplete. Ask for permission before assessing repayment.",
                          "रिकॉर्ड अधूरे हैं। भुगतान क्षमता जाँचने के लिए अनुमति माँगें।",
                        )}
                  </p>
                  {finance && e && s.answer === "Accepted" && (
                    <div className="checkpoint">
                      <Clock3 />{" "}
                      {tr("Latest check · 29 Nov", "अंतिम जाँच · 29 नव")}{" "}
                      <b>
                        {tr(
                          e.replay[3].status,
                          e.replay[3].over60 ? "शर्त पूरी नहीं हुई" : "शर्त पूरी हुई",
                        )}
                      </b>
                    </div>
                  )}
                  <button onClick={() => go("Share")}>
                    {" "}
                    {tr("Review requests", "अनुरोध देखें")} <ArrowRight />
                  </button>
                </article>
              )}
              {owner ? (
                <button className="tile" onClick={() => go("Share")}>
                  <ShieldCheck />
                  <div>
                    {" "}
                    {tr("What will the bank see?", "बैंक क्या देखेगा?")}{" "}
                    <p>
                      {tr(
                        "Preview permissions and requests",
                        "अनुमति और अनुरोध देखें",
                      )}
                    </p>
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
                  <article className="machine">
                    {finance && (
                      <div
                        className="ratio"
                        style={{
                          background:
                            "conic-gradient(#16765e " +
                            (100 - finance.funding.ownerPercent) +
                            "%,#ffba73 0)",
                        }}
                      >
                        <div>
                          <b>{100 - finance.funding.ownerPercent}%</b>
                          <small>{tr("financed", "ऋण")}</small>
                        </div>
                      </div>
                    )}
                    <label>
                      <Landmark />
                      {tr("Machine loan • ₹45 lakh", "मशीन ऋण • ₹45 लाख")}
                    </label>
                    <strong>
                      {rs(Math.round(v.emi / 100) * 100)}{" "}
                      <small>{tr("per month", "प्रति माह")}</small>
                    </strong>
                    <p>
                      {tr(
                        "Illustrative EMI at 12% for 60 months",
                        "12% ब्याज और 60 महीने पर अनुमानित किस्त",
                      )}
                    </p>
                    {finance && (
                      <div className="funds">
                        <span>
                          {tr("Assumed cost", "अनुमानित मूल्य")}{" "}
                          <b>{lakh(finance.funding.price)}</b>
                        </span>
                        <span>
                          {tr("Owner share", "मालिक का हिस्सा")}{" "}
                          <b>{lakh(finance.funding.contribution)}</b>
                        </span>
                      </div>
                    )}
                    {finance && <div className="cashStrip">
                      <div>{tr("Cash after EMI", "किस्त के बाद नकदी")}<b>{finance.monthly.filter(m=>m.after<0).length} {tr("months down","महीने गिरावट")}</b></div>
                      <div className="cashTicks">{finance.monthly.map(m=><span key={m.month} data-loss={m.after<0} title={m.month+" · "+lakh(m.after)}>{m.after<0?"−":"+"}</span>)}</div>
                      <small>{tr("Dec → Nov · historical monthly changes", "दिसंबर से नवंबर · मासिक बदलाव")}</small>
                    </div>}
                    <button onClick={() => go("Loan")}>
                      {" "}
                      {tr("Check affordability", "किस्त का असर देखें")}{" "}
                      <ArrowRight />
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
            <h2>{tr("Reminder draft", "संदेश का मसौदा")}</h2>
            <p>
              {" "}
              {tr("Hello", "नमस्ते")} {c.name}
              {tr(
                ", please confirm the payment date for the open bills older than 60 days totalling",
                ", कृपया 60 दिन से पुराने बिलों के भुगतान की तारीख बताएँ। कुल बकाया",
              )}{" "}
              {rs(c.old.value)}
              {tr(
                ". Can I resend any of these invoices?",
                "। क्या मैं इनकी प्रतियाँ दोबारा भेजूँ?",
              )}{" "}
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
                    Array.from(
                      ev.currentTarget.parentElement!.querySelectorAll("p"),
                    )
                      .map((p) => p.textContent)
                      .join("\n"),
                  );
                  Msg(
                    tr(
                      "Copied. Review before sending.",
                      "कॉपी हुआ। भेजने से पहले जाँचें।",
                    ),
                  );
                } catch {
                  Err(
                    tr(
                      "Select and copy the draft manually.",
                      "मसौदा चुनकर कॉपी करें।",
                    ),
                  );
                }
              }}
            >
              {" "}
              {tr("Copy message", "संदेश कॉपी करें")}{" "}
            </button>
          </article>
        )}
        {tab === "Bills" &&
          (e || v.visible.length ? (
            <div className="grid2">
              <article>
                <label>
                  {e
                    ? tr("Open bills • ", "बकाया बिल • ") + lakh(e.ar)
                    : tr(
                        "Partial file · totals withheld",
                        "आंशिक जानकारी · कुल राशि छिपी है",
                      )}
                </label>
                <h2>{tr("Who to call first", "पहले किसे फ़ोन करें?")}</h2>
                <p>
                  {" "}
                  {tr(
                    "Ranked by amount over 60 days, then oldest last receipt. Age alone cannot establish lateness.",
                    "पहले 60 दिन से पुराने बिलों की राशि, फिर अंतिम भुगतान की तारीख देखी है। केवल बिल की उम्र से देरी साबित नहीं होती।",
                  )}{" "}
                </p>
                {(e?.calls ?? v.visible).map((a, i) => (
                  <details key={a.name} open={i === 0}>
                    <summary>
                      {a.name} · {lakh(a.total.value)}
                    </summary>
                    <p>
                      {lakh(a.old.value)}{" "}
                      {tr(
                        "over 60 days • Last receipt",
                        "60 दिन से अधिक • अंतिम भुगतान",
                      )}{" "}
                      {a.last}
                    </p>
                    {a.open.map((b) => (
                      <button
                        key={b.ref}
                        className="bill"
                        onClick={() => BillOpen(b)}
                      >
                        <b className={b.age > 60 ? "bad" : "ok"}>
                          {b.age}
                          {tr("d", "दिन")}
                        </b>
                        {b.ref}
                        <span>{rs(b.open)}</span>
                      </button>
                    ))}
                  </details>
                ))}
              </article>
              {!e ? (
                locked
              ) : owner || s.answer === "Accepted" ? (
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
              <div>
                <Purchase data={finance} />
                <Figures v={v} />
              </div>
            </div>
          ) : (
            locked
          ))}
        {tab === "Ask" && chat}
        {tab === "Share" && (
          <div className="grid2 sharing">
            <div className="steps">
              {[
                tr("Request", "अनुरोध"),
                tr("Reply", "जवाब"),
                tr("Condition", "शर्त"),
                tr("Decision", "निर्णय"),
              ].map((step, i) => {
                const done = [s.request, s.reply, s.proposed, s.answer];
                return (
                  <div
                    key={i}
                    data-stage={
                      done[i]
                        ? "done"
                        : i === 0 || done[i - 1]
                          ? "next"
                          : "later"
                    }
                  >
                    <b>{done[i] ? <Check /> : i + 1}</b>
                    {step}
                  </div>
                );
              })}
            </div>
            <div>
              {owner ? (
                <article>
                  <label>{tr("Owner control", "मालिक की अनुमति")}</label>
                  <h2>{tr("What will the bank see?", "बैंक क्या देखेगा?")}</h2>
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
                        ? tr(
                            "Sales, top three share & debt",
                            "बिक्री, शीर्ष तीन ग्राहकों का हिस्सा और कर्ज",
                          )
                        : tr(
                            "Buyer names, bills & receipt history",
                            "ग्राहकों के नाम, बिल और भुगतान रिकॉर्ड",
                          )}
                    </label>
                  ))}
                  {draft.collections && (
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={draft.limited}
                        onChange={() => {
                          Draft({ ...draft, limited: !draft.limited });
                          Preview(undefined);
                        }}
                      />{" "}
                      {tr(
                        "Hide Sunrise and dependent totals",
                        "सनराइज और उससे जुड़े कुल आँकड़े छिपाएँ",
                      )}{" "}
                    </label>
                  )}
                  <p>
                    {" "}
                    {tr(
                      "Sharing both in full includes bank balances and stress scenarios. Restricting Sunrise or hiding collections clears the discussion and condition. Previously viewed records cannot be recalled.",
                      "दोनों चुनने पर बैंक बैलेंस और नकदी के अनुमान भी दिखेंगे। सनराइज या वसूली छिपाने पर पिछली बातचीत और शर्त हटेंगी। पहले देखी गई जानकारी वापस नहीं ली जा सकती।",
                    )}{" "}
                  </p>
                  <div className="wrap">
                    <button className="quiet" onClick={() => act("preview")}>
                      <Eye /> {tr("Preview", "पहले देखें")}{" "}
                    </button>
                    <button onClick={() => act("share")}>
                      {" "}
                      {tr("Confirm sharing", "साझा करने की पुष्टि")}{" "}
                    </button>
                  </div>
                  <p>
                    {" "}
                    {tr("Now shared ·", "अभी साझा है ·")}{" "}
                    {[
                      s.summary ? tr("Summary", "सार") : "",
                      s.collections
                        ? s.limited
                          ? tr("Partial collections", "आंशिक वसूली")
                          : tr("Collections", "वसूली")
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" + ") || tr("Nothing", "कुछ नहीं")}
                  </p>
                  {preview && (
                    <aside>
                      <b>{tr("Lender preview", "बैंक का दृश्य")}</b>
                      <AccessSlip
                        v={preview}
                        accepted={s.answer === "Accepted"}
                      />
                      <p>
                        {preview.finance
                          ? tr("Conditional review", "शर्तों के साथ समीक्षा")
                          : tr(
                              "Cannot assess repayment",
                              "भुगतान क्षमता का आकलन अधूरा",
                            )}
                      </p>
                      {preview.evidence ? (
                        <p>
                          {" "}
                          {tr(
                            "All named buyer bills including",
                            "सभी ग्राहकों के नाम और बिल, जैसे",
                          )}{" "}
                          {preview.evidence.calls[0].name} ·{" "}
                          {lakh(preview.evidence.ar)} {tr("total", "कुल")}{" "}
                        </p>
                      ) : preview.visible.length ? (
                        tr(
                          "Selected buyer bills only. Totals and replay withheld.",
                          "केवल चुने हुए ग्राहकों के बिल। कुल राशि और पुरानी जाँच छिपी है।",
                        )
                      ) : (
                        tr(
                          "Customer evidence withheld.",
                          "ग्राहकों के रिकॉर्ड छिपे हैं।",
                        )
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
        <footer>
          {tr(
            "Horizon / Tally export · Historical demonstration",
            "Horizon / Tally रिकॉर्ड · पुराना उदाहरण",
          )}
        </footer>
      </main>
      {bill && (
        <div className="shade" onClick={() => BillOpen(undefined)}>
          <article role="dialog" onClick={(ev) => ev.stopPropagation()}>
            <div className="line">
              <label>
                {tr("From books • Sales voucher", "बहीखाते से • बिक्री वाउचर")}
              </label>
              <button
                aria-label={tr("Close invoice", "बिल बंद करें")}
                className="quiet"
                onClick={() => BillOpen(undefined)}
              >
                <X />
              </button>
            </div>
            <h2>{bill.party}</h2>
            <strong>{rs(bill.open)}</strong>
            <p>
              {tr("Unpaid including GST •", "जीएसटी सहित बकाया •")} {bill.age}{" "}
              {tr("days at this checkpoint", "दिन इस तारीख तक")}
            </p>
            <aside>
              {bill.ref}　 /　 {date(bill.date)}
            </aside>
            <p>
              {tr("Matched receipts ·", "मिले हुए भुगतान ·")}{" "}
              {bill.ids.slice(1).join(", ") || tr("None", "कोई नहीं")}
            </p>
            {e && <BillTrail e={e} bill={bill} open={BillOpen}/>}
          </article>
        </div>
      )}
    </>
  );
}
