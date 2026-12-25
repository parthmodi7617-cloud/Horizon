// Case assumptions, all amounts in paise. Only the loan is specified in the brief.
const loan = 450_000_000;
const ownerPercent = 20;
const price = Math.round(loan * 100 / (100 - ownerPercent));
export const funding = { loan, price, ownerPercent, contribution: price - loan };
export const ownerName = "Mr. Kulkarni";
export const sourceCapital = "Capital - Rajesh Mehta";
export const displayLedger = (name: string) =>
  name === sourceCapital ? "Capital - " + ownerName : name;
