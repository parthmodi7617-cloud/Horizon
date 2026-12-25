# Implementation decisions

## Phase 1 implementation choices

- Match explicit party and invoice references. FIFO would conceal the older Bharat Rail exception.
- Rank positive customer balances by rupees above 60 days, then oldest last receipt, then balance. Ranking by total alone would lead with Ashoka. A 60-day rule is a proposed monitoring condition, not a contractual due date.
- Keep original signed amounts in paise. Report one-paisa exceptions and reject larger imbalances instead of changing postings.
- The Sunrise scenario removes receipts across the whole historical year while keeping supplies unchanged. A write-off of already unpaid balances would double-count missing cash. The 15% sales case uses a same-month collection proxy and no cost relief. These are proposed sensitivities for review.
- The four dates are historical checkpoints. No live monitoring is implied.

## Consent and evidence

Sunrise can now be withheld independently of the other open customers. Withholding removes complete totals, repayment scenarios and replay. The assistant routes full-view questions through optional Groq structured output. The server renders the final answer from authorised tools. This trades conversational flexibility for traceable amounts. Customer-level permissions beyond Sunrise and production identities remain open.

- The English and Hindi interface keeps trading names and voucher references intact. Common Marathi prompts receive an English language notice. A fluent speaker should review Hindi wording before public use.
- The two-buyer comparison uses one scale and highlights amounts on bills older than 60 days. The same balance shown alone could send the owner to the wrong buyer.
- The invoice history uses only open bills at the four shared checkpoints. Missing observations are not evidence of payment. The first failed check is computed from those checkpoints, so it need not be the first calendar day the threshold was crossed.
- The monthly signs on Home use the original illustrative terms. Loan controls model separate scenarios without rewriting the application.
- Hiding a customer removes the history and closes open evidence on refresh. This cannot undo an earlier disclosure.

## Organiser clarification · 24 December 2026

The loan amount is fixed at ₹45 lakh. A proposed 20% contribution on purchase price gives the bank an initial margin and requires less upfront money than a 25% share. The assumed owner funds come from outside business operating cash. If funded from the business instead, deduct ₹11.25 lakh once at purchase and reassess liquidity. Verify the actual quote and payment source. Neither the percentage nor price is a challenge requirement.

Treat the original capital ledger for Rajesh Mehta as Mr. Kulkarni’s. Do not create a second capital account or count the same balance twice.

