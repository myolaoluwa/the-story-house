export function money(amount: number, currency: string, digits: number) {
  const units = String(Math.abs(amount)).padStart(digits + 1, "0");
  return (
    currency +
    " " +
    (amount < 0 ? "-" : "") +
    (digits ? units.slice(0, -digits) + "." + units.slice(-digits) : units)
  );
}
export function minorUnits(value: string, digits: number) {
  if (
    !Number.isInteger(digits) ||
    digits < 0 ||
    digits > 3 ||
    !/^\d{1,16}(?:\.\d{1,3})?$/.test(value)
  )
    return null;
  const [whole, fraction = ""] = value.split(".");
  if (fraction.length > digits) return null;
  const amount = Number(whole + fraction.padEnd(digits, "0"));
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}
