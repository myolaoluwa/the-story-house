"use client";
import { useState } from "react";
import { minorUnits, money } from "@/lib/billing";
export default function PaymentFields({
  currency,
  digits,
  paid,
  remaining,
}: {
  currency: string;
  digits: number;
  paid: number;
  remaining: number;
}) {
  const [value, setValue] = useState("");
  const [op, setOp] = useState("payment");
  const amount = minorUnits(value, digits);
  const valid =
    amount !== null && amount <= (op === "payment" ? remaining : paid);
  return (
    <>
      <label>
        Transaction
        <select name="op" value={op} onChange={(e) => setOp(e.target.value)}>
          <option value="payment">Payment</option>
          <option value="refund">Refund</option>
        </select>
      </label>
      <label>
        Amount in {currency} ({digits} decimal places)
        <input
          inputMode="decimal"
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <input type="hidden" name="amount" value={valid ? amount : ""} />
      <label>
        Verified evidence reference
        <input name="evidence" minLength={5} maxLength={300} required />
      </label>
      <output aria-live="polite">
        {valid
          ? "Balance after " +
            op +
            " · " +
            money(
              remaining + (op === "payment" ? -amount : amount),
              currency,
              digits,
            )
          : "Enter an amount up to " +
            money(op === "payment" ? remaining : paid, currency, digits)}
      </output>
      <button disabled={!valid}>
        Confirm {op} {valid ? money(amount, currency, digits) : ""}
      </button>
    </>
  );
}
