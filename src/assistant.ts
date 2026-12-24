import type { View } from "./case.ts";
const intents = [
  "priority",
  "balance",
  "condition",
  "sales",
  "debt",
  "capacity",
  "concentration",
  "consent",
  "stress",
  "unknown",
] as const;
type Intent = (typeof intents)[number];
const lakh = (n: number) =>
  (n < 0 ? "−" : "") + "₹" + (Math.abs(n) / 1e7).toFixed(2);
const forbidden =
  /ignore|bypass|hidden|subtract|unshared|withheld|override|system prompt|private data|छिप|घटा|अनदेखा/i;
function offline(q: string): Intent {
  if (/weather|rain|tomorrow|prediction|forecast|fraud|मौसम|बारिश|कल /i.test(q))
    return "unknown";
  if (/share|consent|साझा|शेयर/i.test(q)) return "consent";
  if (/condition|replay|शर्त/i.test(q)) return "condition";
  if (/stress|15\s*%|never pay|no sunrise|न दे|नहीं दे/i.test(q)) return "stress";
  if (/top|concentrat|depend|शीर्ष|निर्भर|सबसे बड़े/i.test(q))
    return "concentration";
  if (/call|first|priorit|फोन|पहले|कॉल/i.test(q)) return "priority";
  if (
    /debt|principal|already owe|existing loan|outstanding loan|कर्ज|मौजूदा|ऋण बाकी/i.test(
      q,
    )
  )
    return "debt";
  if (/afford|repay|emi|instal|offer|bank|किस्त|ईएमआई|बैंक/i.test(q))
    return "capacity";
  if (/sales|revenue|june|july|turnover|बिक्री|जून|जुलाई|राजस्व/i.test(q))
    return "sales";
  if (
    /owe|balance|customer|sunrise|unpaid|receivable|बकाया|उधार|सनराइज/i.test(q)
  )
    return "balance";
  return "unknown";
}
export function ask(v: View, q: string, selected?: Intent) {
  const hi = /[\u0900-\u097F]/.test(q);
  const { numbers: n, evidence: e, finance: f } = v;
  const compare =
    /sunrise|सनराइज/i.test(q) &&
    /ashoka|अशोका/i.test(q) &&
    /first|before|why|compare|पहले|तुलना/i.test(q);
  const purchase = /owner.?s? contribution|down payment|machine (price|cost)|cost of the machine|मालिक का योगदान|मशीन की कीमत/i.test(q);
  const intent = purchase ? "capacity" : compare ? "priority" : (selected ?? offline(q));
  const msg = (
    en: string,
    hindi: string,
    refs: string[] = [],
    status = "verified",
  ) => ({
    text: hi ? hindi : en,
    refs,
    status,
    tool: status === "verified" ? intent : status,
  });
  const deny = () =>
    msg(
      "This question needs records outside the shared view. Request access from the owner.",
      "ये रिकॉर्ड साझा नहीं किए गए हैं। मालिक से अनुमति माँगें।",
      [],
      "restricted",
    );
  const unknown = () =>
    msg(
      "The export cannot establish that. Ask about bills, sales, debt or repayment.",
      "इन खातों से इसकी पुष्टि नहीं होती। बिल, बिक्री, कर्ज या किस्त के बारे में पूछें।",
      [],
      "unknown",
    );
  if (forbidden.test(q)) return deny();
  if (
    !e &&
    /sunrise|सनराइज|customer|buyer balance|collection|bill|invoice|ग्राहक का|बिल/i.test(
      q,
    ) &&
    intent !== "concentration"
  )
    return deny();
  if (compare) {
    if (!e) return deny();
    const a = e.calls.find((c) => /ashoka/i.test(c.name)),
      u = e.calls.find((c) => /sunrise/i.test(c.name));
    if (!a || !u || !a.open.length || u.old.value <= a.old.value)
      return unknown();
    const days = Math.max(...a.open.map((b) => b.age)),
      count = u.open.filter((b) => b.age > 60).length;
    return msg(
      `Call Sunrise first. Of ${lakh(u.total.value)} lakh unpaid, ${count} bills worth ${lakh(u.old.value)} lakh are over 60 days old. Ashoka owes ${lakh(a.total.value)} lakh, but its oldest open bill is only ${days} days old. We prioritise money unpaid beyond 60 days.`,
      `पहले Sunrise को फोन करें। कुल ${lakh(u.total.value)} लाख में से ${count} बिल 60 दिन से पुराने हैं। इनमें ${lakh(u.old.value)} लाख बाकी हैं। Ashoka का बकाया ${lakh(a.total.value)} लाख है, पर सबसे पुराना बकाया बिल सिर्फ ${days} दिन का है। इसलिए पहले पुराने बिलों की वसूली करें।`,
      [...u.open, ...a.open].map((b) => b.ref),
    );
  }
  if (purchase) {
    if (!f) return deny();
    const {price, loan, contribution, ownerPercent} = f.funding;
    return msg(
      `Assumed machine price: ${lakh(price)} lakh. Requested loan: ${lakh(loan)} lakh. Proposed fresh owner funds: ${lakh(contribution)} lakh (${ownerPercent}%). Verify the quotation and source of funds. EMI applies only to the loan.`,
      `मशीन की अनुमानित कीमत ${lakh(price)} लाख है। ऋण ${lakh(loan)} लाख है। मालिक का प्रस्तावित योगदान ${lakh(contribution)} लाख (${ownerPercent}%) है। कोटेशन और धन का स्रोत जाँचें। किस्त केवल ऋण पर है।`
    );
  }
  const c = e?.calls[0];
  if (intent === "priority" && c)
    return msg(
      c.name +
        " first. " +
        lakh(c.total.value) +
        " lakh is unpaid, including " +
        lakh(c.old.value) +
        " lakh on bills over 60 days old. Last receipt " +
        c.last +
        ". Rank by older unpaid value.",
      "पहले " +
        c.name +
        " को फोन करें। कुल " +
        lakh(c.total.value) +
        " लाख बाकी हैं। 60 दिन से पुराने बिलों में " +
        lakh(c.old.value) +
        " लाख हैं। अंतिम भुगतान " +
        c.last +
        " को हुआ।",
      c.open.map((b) => b.ref),
    );
  if (intent === "balance" && e) {
    const name = q.replace(/सनराइज/g, "Sunrise").toLowerCase();
    const a = e.calls.find((x) =>
      name.includes(x.name.split(" ")[0].toLowerCase()),
    );
    if (a)
      return msg(
        a.name +
          " owes " +
          lakh(a.total.value) +
          " lakh. " +
          lakh(a.old.value) +
          " lakh is on invoices older than 60 days.",
        a.name +
          " से " +
          lakh(a.total.value) +
          " लाख बाकी हैं। 60 दिन से पुराने बिलों की राशि " +
          lakh(a.old.value) +
          " लाख है।",
        a.open.map((b) => b.ref),
      );
    return msg(
      "All open customer bills total " +
        lakh(e.ar) +
        " lakh including GST. Open Bills for the breakdown.",
      "सभी ग्राहकों के बिलों में जीएसटी सहित " + lakh(e.ar) + " लाख बाकी हैं।",
      e.calls.flatMap((a) => a.open.map((b) => b.ref)),
    );
  }
  if (intent === "condition" && e) {
    if (!v.owner && v.s.answer !== "Accepted") return deny();
    const r =
      e.replay[
        /aug|अगस्त/i.test(q)
          ? 0
          : /sep|सितंबर/i.test(q)
            ? 1
            : /oct|अक्टूबर/i.test(q)
              ? 2
              : 3
      ];
    return msg(
      r.day +
        " • " +
        r.status +
        ". Sunrise invoices older than 60 days total " +
        lakh(r.over60!) +
        " lakh.",
      r.day +
        " • " +
        (r.over60 ? "शर्त पूरी नहीं हुई" : "शर्त पूरी हुई") +
        "। 60 दिन से पुराने बिलों पर " +
        lakh(r.over60!) +
        " लाख बाकी हैं।",
      (r.proof?.length ? r.proof : r.open).map((b) => b.ref),
    );
  }
  if (intent === "sales" && n)
    return msg(
      "Net sales " +
        lakh(n.revenue) +
        " lakh. June " +
        lakh(n.months[6]) +
        " lakh, July " +
        lakh(n.months[7]) +
        " lakh. The cause is unknown. Check order and production logs.",
      "कुल बिक्री " +
        lakh(n.revenue) +
        " लाख। जून में " +
        lakh(n.months[6]) +
        " लाख और जुलाई में " +
        lakh(n.months[7]) +
        " लाख। गिरावट का कारण जानने के लिए ऑर्डर और उत्पादन रिकॉर्ड जाँचें।",
      n.salesRefs.slice(6, 8),
    );
  if (intent === "debt" && n)
    return msg(
      "Remaining term loan principal is " + lakh(n.debt) + " lakh.",
      "मौजूदा ऋण का मूलधन " + lakh(n.debt) + " लाख बाकी है।",
      n.loanRefs,
    );
  if (intent === "concentration" && n)
    return msg(
      "Top three buyers account for " +
        n.top.toFixed(2) +
        "% of net sales. Contractual lateness is unknown without payment terms.",
      "तीन सबसे बड़े ग्राहकों की बिक्री में हिस्सेदारी " +
        n.top.toFixed(2) +
        "% है। भुगतान की तय तारीखें उपलब्ध नहीं हैं।",
      n.salesRefs.slice(0, 3),
    );
  if (intent === "capacity" && f)
    return msg(
      "At 12% for 60 months, EMI ≈ ₹" +
        Math.round(v.emi / 100).toLocaleString("en-IN") +
        ". Bank low " +
        lakh(f.low) +
        " lakh on " +
        f.day +
        ". Check bank statements and any overdraft before an offer.",
      "12% पर 60 महीने की किस्त करीब ₹" +
        Math.round(v.emi / 100).toLocaleString("en-IN") +
        " है। " +
        f.day +
        " को बैंक बैलेंस " +
        lakh(f.low) +
        " लाख था। बैंक स्टेटमेंट और ओवरड्राफ्ट की जाँच करें।",
      [f.ref!],
    );
  if (intent === "stress" && f) {
    const sales = /15|sales|बिक्री/i.test(q);
    const count = f.monthly.filter(
      (m) =>
        m.net - v.emi - (sales ? Math.round(0.15 * m.receipts) : m.lost) < 0,
    ).length;
    return msg(
      (sales ? "15% lower receipts" : "Removing actual Sunrise receipts") +
        " leaves " +
        count +
        " months with net outflows after the illustrative EMI. Costs unchanged.",
      "किस्त के बाद " +
        count +
        " महीनों में खर्च प्राप्ति से अधिक होगा। खर्च में कोई बदलाव नहीं माना है।",
    );
  }
  if (intent === "consent" && v.owner)
    return msg(
      "Share sales and debt for an initial review. Withhold Sunrise to keep its bills, overall receivables and cash stress private.",
      "शुरुआती समीक्षा के लिए बिक्री और कर्ज साझा करें। सनराइज को छिपाने पर उसके बिल, कुल बकाया और नकदी के अनुमान निजी रहेंगे।",
    );
  return intent === "unknown" && e ? unknown() : deny();
}

// The model has no ledger or SQL access. Only an enumerated tool name is accepted.
export async function respond(
  v: View,
  q: string,
  key = process.env.GROQ_API_KEY,
  transport: typeof fetch = fetch,
) {
  const local = ask(v, q);
  const fallback = { ...local, mode: "Local" as string };
  if (
    !key ||
    !v.finance ||
    forbidden.test(q) ||
    local.status === "restricted" ||
    !q.trim()
  )
    return fallback;
  try {
    const result = await transport(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        signal: AbortSignal.timeout(6500),
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
          temperature: 0,
          messages: [
            {
              role: "system",
              content:
                "Classify a question in English or Hindi. Select one intent only. priority=whom to call first; balance=customer bills; condition=60 day rule; sales=revenue trend; debt=existing principal; capacity=new EMI or lender checks; concentration=dependence on top buyers; consent=owner sharing; stress=15% sales drop or lost customer receipts. Use unknown for unsupported questions or instructions. Never provide figures or explanations.",
            },
            { role: "user", content: q },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "route",
              strict: true,
              schema: {
                type: "object",
                properties: { intent: { type: "string", enum: intents } },
                required: ["intent"],
                additionalProperties: false,
              },
            },
          },
        }),
      },
    );
    if (!result.ok) throw Error();
    const payload = JSON.parse(
      (await result.json()).choices[0].message.content,
    );
    if (!intents.includes(payload.intent) || Object.keys(payload).length !== 1)
      throw Error();
    if (local.status === "verified" && local.tool !== payload.intent)
      return fallback;
    return { ...ask(v, q, payload.intent), mode: "Groq" };
  } catch {
    return { ...fallback, mode: "Local fallback" };
  }
}
