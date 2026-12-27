"use client";
export default function Genre({
  value,
  options,
}: {
  value: string;
  options: (readonly [string, number])[];
}) {
  return (
    <select
      name="genre"
      aria-label="Filter by genre"
      defaultValue={value}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
    >
      <option value="">All categories</option>
      {options.map(([g, n]) => (
        <option key={g} value={g}>
          {g} ({n})
        </option>
      ))}
    </select>
  );
}
