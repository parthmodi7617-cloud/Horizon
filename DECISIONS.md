# Decisions for the team

## Phase 1 implementation choices

- Match explicit party and invoice references. FIFO would conceal the older Bharat Rail exception.
- Rank positive customer balances by rupees above 60 days, then oldest last receipt, then balance. Ranking by total alone would lead with Ashoka. A 60-day rule is a proposed monitoring condition, not a contractual due date.
- Keep original signed amounts in paise. Report one-paisa exceptions and reject larger imbalances instead of changing postings.
- The Sunrise scenario removes receipts across the whole historical year while keeping supplies unchanged. A write-off of already unpaid balances would double-count missing cash. The 15% sales case uses a same-month collection proxy and no cost relief. These are proposed sensitivities for review.
- The four dates are historical checkpoints. No live monitoring is implied.

## Open questions

1. Which scenario should be highlighted when the historical ledger already enters deficit? What would make the team decline the loan after verification?
2. Can a teammate review the proposed Hindi copy, or should the second language be Marathi?
3. Confirm whether to retain the fixed-cost stress or add a documented variable-cost assumption within the same scenario.

## Working demo

The desktop lender and mobile owner share one SQLite workflow. Group customer information together so withholding collections also removes dependent aggregates, cash stress and proof. This sacrifices per-buyer disclosure granularity. Separate tab credentials replace a role switch that would grant anyone owner access. Ask uses a deterministic question router to keep answers reproducible. All credit outcomes remain indicative.

## Team decisions still open

Review the rule wording, design language, stress assumptions and lending recommendation together. Record genuine changes and contributions here.

## Phase 4 update

Sunrise can now be withheld independently of the other open customers. Withholding removes complete totals, repayment scenarios and replay. The assistant routes full-view questions through optional Groq structured output. The server renders the final answer from authorised tools. This trades conversational flexibility for traceable amounts. Customer-level permissions beyond Sunrise and production identities remain open.

## Phase 5 review

- Hindi was chosen provisionally based on the questions used during testing. Check the interface with a fluent speaker.
- The comparison uses invoice age on 29 November. Ashoka's oldest open bill is 43 days old. Keep contractual lateness separate from invoice age.
- The chart keeps one scale across scenarios for each set of terms. Independent rescaling could conceal how much cash deteriorates.
- The lender gets the historical replay only after acceptance. Full invoice disclosure still lets a lender calculate age independently.
- Review the draft recommendation, rejection criteria and documents in THINKING.md. Both teammates should record their own tradeoffs and contributions.
