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
  if (/afford|repay|\bemi\b|instal|monthly payment|किस्त|ईएमआई/i.test(q))
    return "capacity";
  if (/sales|revenue|june|july|turnover|बिक्री|जून|जुलाई|राजस्व/i.test(q))
    return "sales";
  if (
    /owe|balance|customer|sunrise|unpaid|receivable|बकाया|उधार|सनराइज/i.test(q)
  )
    return "balance";
  return "unknown";
}
// The questions in the challenge brief, matched on the whole question.
const briefPatterns = [
  ["ask", /(ask|request).*owner.*(offer|before)|(documents?|papers|proof).*(need|ask|before)|मालिक से क्या माँग/i],
  ["share", /(should|can) i share.*say about|(bank|lender).*(learn|see|know).*(about )?me|क्या साझा.*मेरे बारे/i],
  ["sales", /(sales|बिक्री|june|july)(?!.*15\s*%).*(drop|fall|fell|dip|weak|low|गिर)|(drop|fall|dip).*sales/i],
  ["carry", /(carry|take on|handle).*(45|more|another)|already owe.*more|और.*45.*कर्ज/i],
  ["top", /(depend|निर्भर).*(top|शीर्ष)|(top (3|three)|शीर्ष).*(late|paying|देर)|late.*(top|biggest|largest)|(top|biggest|largest) customers?.*late/i],
  ["stable", /(revenue|sales|बिक्री|राजस्व).*(stable|steady|consistent|स्थिर)/i],
  ["afford", /afford.*(loan|45|machine)|(45|ऋण|लोन).*(उठा सक|वहन)/i],
  ["owes", /who owes.*(call|first)|किस.*बकाया.*पहले/i],
] as const;
const briefKind = (q: string) => briefPatterns.find(([, p]) => p.test(q))?.[0];
const marathi = /(^|\s)(मी|कुणाला|कुणाकडे|आधी|घेऊ|शकतो|शकते|परवडेल|विक्री|थकबाकी|करायचे|सांगू|कर्जाची|कसा|कशी|कसे|आहे|आहेत|कोणाला|करावा|काय|मला|माझे|माझा|माझी|किती)(?=\s|[?।.,]|$)/;
const rupees = (n: number) => "₹" + Math.round(n / 100).toLocaleString("en-IN");

function briefAnswer(v: View, kind: string): [string, string, string[], Intent] | null {
  const { numbers: n, evidence: e, finance: f } = v;
  const L = (x: number) => lakh(x) + " lakh";
  const H = (x: number) => lakh(x) + " लाख";
  const stress = () => ({
    sunrise: f!.monthly.filter((m) => m.zeroSunrise < 0).length,
    sales: f!.monthly.filter((m) => m.lowerSales < 0).length,
    base: f!.monthly.filter((m) => m.after < 0).length,
  });
  if (kind === "owes" && e) {
    const c = e.calls[0];
    const list = e.calls.map((x) => `${x.name} ${L(x.total.value)}`).join("; ");
    return [
      `Call ${c.name} first: ${L(c.old.value)} is on bills over 60 days old. Customers owe ${L(e.ar)} including GST: ${list}.`,
      `पहले ${c.name} को फोन करें: ${H(c.old.value)} 60 दिन से पुराने बिलों पर हैं। ग्राहकों पर GST सहित ${H(e.ar)} बाकी हैं: ${list.replace(/lakh/g, "लाख")}।`,
      e.calls.flatMap(customer => customer.open.map(b => b.ref)),
      "priority",
    ];
  }
  if (kind === "afford" && f && n) {
    const s = stress();
    const stressed = (field: "zeroSunrise" | "lowerSales") => L(f.monthly.reduce((sum,m) => sum + m[field], 0));
    const net = f.monthly.reduce((a, m) => a + m.net, 0);
    return [
      `Draft view: possible with conditions, not a safe yes. EMI is about ${rupees(v.emi)} (assumed 12%, 60 months). Recorded 12-month bank movement was ${L(net)}; after 12 EMIs it would be ${L(net - 12 * v.emi)}. Months with cash falling: ${s.base}; without Sunrise receipts ${s.sunrise} (net ${stressed("zeroSunrise")}), with 15% lower receipts ${s.sales} (net ${stressed("lowerSales")}). Each case keeps costs, taxes and existing loan payments unchanged. The reconstructed low was ${L(f.low)} on ${f.day}, so check bank statements first.`,
      `मसौदा राय: शर्तों के साथ संभव, पक्की हाँ नहीं। किस्त करीब ${rupees(v.emi)} (माना गया 12%, 60 महीने)। 12 महीनों में बैंक में बदलाव ${H(net)} था; 12 किस्तों के बाद ${H(net - 12 * v.emi)} होता। नकदी घटने वाले महीने: ${s.base}; Sunrise की प्राप्ति के बिना ${s.sunrise}; 15% कम प्राप्ति पर ${s.sales}। सबसे कम बैलेंस ${H(f.low)} (${f.day}) था, पहले बैंक स्टेटमेंट जाँचें।`,
      f.ref ? [f.ref] : [],
      "capacity",
    ];
  }
  if (kind === "sales" && n) {
    const [may, jun, jul, aug] = n.months.slice(5, 9);
    const u = n.units.slice(5, 9).map((x) => x.toLocaleString("en-IN"));
    return [
      `The books show lower volumes. May ${L(may)} (${u[0]} units), June ${L(jun)} (${u[1]}), July ${L(jul)} (${u[2]}) and August ${L(aug)} (${u[3]}). The books do not show why. Before replying to the bank, write down the actual reason and support it with order or production records. Do not guess.`,
      `खातों में बिक्री: मई ${H(may)}, जून ${H(jun)}, जुलाई ${H(jul)}, अगस्त ${H(aug)}। यूनिट: ${u.join(", ")}। कारण खातों में नहीं है। बैंक को जवाब देने से पहले असली कारण लिखें और ऑर्डर या उत्पादन रिकॉर्ड लगाएँ। अनुमान न लगाएँ।`,
      n.salesRefs.slice(5, 9),
      "sales",
    ];
  }
  if (kind === "share" && v.owner && n && e && f) {
    return [
      `Start with sales and debt; add customer bills so the bank can assess repayment. The file says: net sales ${L(n.revenue)}, existing loan ${L(n.debt)}, top three buyers ${n.top.toFixed(2)}%, and ${L(e.calls[0].old.value)} from ${e.calls[0].name} over 60 days old. The bank low of ${L(f.low)} will also need explaining. Nothing is shared until you confirm.`,
      `पहले बिक्री और कर्ज साझा करें; किस्त के आकलन के लिए ग्राहक बिल भी चाहिए। खाते बताते हैं: बिक्री ${H(n.revenue)}, मौजूदा कर्ज ${H(n.debt)}, शीर्ष तीन ग्राहक ${n.top.toFixed(2)}%, और ${e.calls[0].name} पर 60 दिन से पुराने ${H(e.calls[0].old.value)}। कम बैंक बैलेंस ${H(f.low)} भी समझाना होगा। पुष्टि से पहले कुछ साझा नहीं होता।`,
      [],
      "consent",
    ];
  }
  if (kind === "stable" && n) {
    const min = Math.min(...n.months), max = Math.max(...n.months);
    return [
      `Not fully stable. Monthly net sales ranged from ${L(min)} to ${L(max)}. June (${L(n.months[6])}) and July (${L(n.months[7])}) dipped, and August recovered to ${L(n.months[8])}. One year cannot show whether this is seasonal.`,
      `पूरी तरह स्थिर नहीं। मासिक बिक्री ${H(min)} से ${H(max)} रही। जून (${H(n.months[6])}) और जुलाई (${H(n.months[7])}) में गिरावट आई, अगस्त में ${H(n.months[8])}। एक साल से मौसमी असर तय नहीं होता।`,
      n.salesRefs.slice(6, 9),
      "sales",
    ];
  }
  if (kind === "carry" && n) {
    if (!f)
      return [
        `Existing loan principal is ${L(n.debt)}. Whether it can carry ₹45 lakh more cannot be assessed with the records shared. Request access from the owner.`,
        `मौजूदा कर्ज का मूलधन ${H(n.debt)} है। साझा रिकॉर्ड से ₹45 लाख और उठाने की क्षमता तय नहीं हो सकती। मालिक से अनुमति माँगें।`,
        n.loanRefs,
        "debt",
      ];
    const s = stress();
    return [
      `It owes ${L(n.debt)} on the term loan and paid ${L(f.service)} in principal and interest over the year. The new EMI is about ${rupees(v.emi)}. Operating earnings of ${L(f.earnings)} give an indicative cover of ${f.cover.toFixed(2)}×, before tax, depreciation and stock changes. Cash is the constraint: ${s.base} months show cash falling after the EMI. Draft view: yes only with conditions.`,
      `टर्म लोन पर ${H(n.debt)} बाकी है; साल में मूलधन और ब्याज ${H(f.service)} दिया। नई किस्त करीब ${rupees(v.emi)}। परिचालन आय ${H(f.earnings)} से अनुमानित कवर ${f.cover.toFixed(2)}× है (टैक्स, घिसावट और स्टॉक से पहले)। किस्त के बाद ${s.base} महीनों में नकदी घटती है। मसौदा राय: केवल शर्तों के साथ।`,
      n.loanRefs,
      "capacity",
    ];
  }
  if (kind === "top" && n) {
    const calls = e?.calls ?? [];
    const line = (c: (typeof calls)[number]) =>
      `${c.name} ${L(c.total.value)}, oldest open bill ${Math.max(...c.open.map((b) => b.age))} days`;
    const top = n.topNames.flatMap((name) => calls.filter((c) => c.name === name));
    const other = calls.find((c) => c.old.value > 0 && !n.topNames.includes(c.name));
    const detail = e
      ? top.map(line).join("; ") + "." + (other ? ` Outside the top three, ${line(other)}, with ${L(other.old.value)} over 60 days.` : "")
      : "Their bill status is not fully shared; request access.";
    return [
      `Top three buyers are ${n.top.toFixed(2)}% of net sales. ${detail} Contractual lateness is unknown without payment terms.`,
      `शीर्ष तीन ग्राहक बिक्री का ${n.top.toFixed(2)}% हैं। ${e ? detail : "बिलों की पूरी जानकारी साझा नहीं है; अनुमति माँगें।"} भुगतान शर्तें न होने से देरी तय नहीं की जा सकती।`,
      [...top, ...(other ? [other] : [])].flatMap(c => c.open.map(b => b.ref)),
      "concentration",
    ];
  }
  if (kind === "ask" && !v.owner) {
    const recovery = e ? " a written recovery plan for Sunrise;" : " access to customer bills;";
    return [
      `Ask for: 12 months of bank statements and any overdraft terms; GST and income-tax returns; the machine quotation; proof of the owner's contribution;${recovery} and the reason for the June–July sales dip.`,
      `माँगें: 12 महीने के बैंक स्टेटमेंट और ओवरड्राफ्ट शर्तें; GST और आयकर रिटर्न; मशीन का कोटेशन; मालिक के योगदान का प्रमाण; ${e ? "Sunrise वसूली की लिखित योजना" : "ग्राहक बिलों की अनुमति"}; और जून–जुलाई की गिरावट का कारण।`,
      [],
      "capacity",
    ];
  }
  return null;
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
  if (marathi.test(q))
    return {
      text: "Marathi is not supported yet. Please ask in English or Hindi.",
      refs: [] as string[],
      status: "unknown",
      tool: "unknown",
    };
  const kind = briefKind(q);
  if (kind) {
    const a = briefAnswer(v, kind);
    if (!a) return deny();
    const [en, hindi, refs, tool] = a;
    return { text: hi ? hindi : en, refs, status: "verified", tool };
  }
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
    marathi.test(q) ||
    briefKind(q) ||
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
