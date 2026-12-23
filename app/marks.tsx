const controls = {
  arrow: "M2 12h19m-7-6 7 6-7 6",
  diagonal: "M5 19 19 5M6 5h13v13",
  down: "m5 9 7 7 7-7",
  menu: "M2 6h20M2 12h20M2 18h20",
  close: "m5 5 14 14M5 19 19 5",
  plus: "M3 12h18M12 3v18",
};
export function Mark({
  name = "arrow",
  size = 20,
}: {
  name?: keyof typeof controls;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "down" ? 2 : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={controls[name]} />
    </svg>
  );
}

const cuts = {
  quill: (
    <>
      <path d="M19 43Q32 18 56 6 53 15 48 20l-6 2 5 1q-5 8-11 10l-10 2M24 33Q26 11 56 6M18 48q8-19 26-32" />
      <path d="M10 38h15v4H10zM13 42v3l-6 5v9h21v-9l-6-5v-3M11 51h13v5H11z" />
      <path
        strokeWidth="1"
        d="m12 55 3-3m1 3 3-3m1 3 3-3M28 28l2-8m1 4 3-8m1 4 3-6m1 3 4-6M29 32l9-2m-6-1 10-3m-7 0 6-2M6 59h33m-6-3h13"
      />
    </>
  ),
  draft: (
    <>
      <path d="M15 11h28v8m0 23v9H15zM11 15v40h28M7 19v40h28M21 17h16M21 23h16M21 28h11M21 33h7M21 38h4" />
      <g transform="rotate(35 44 28)">
        <path d="M40 6h8v39l-4 10-4-10ZM40 12h8M40 16h8M40 45h8M44 16v29" />
        <path strokeWidth="1" d="M42 17v27m4-27v27M42 50h4" />
      </g>
      <path strokeWidth="1" d="M20 43q3-4 2 0t5-1M5 59h37m3-3h7" />
    </>
  ),
  book: (
    <>
      <path d="M9 16Q19 12 32 21q13-9 23-5v34q-11-3-23 5-12-8-23-5ZM32 21v34M9 20l-5 1v34q12-4 25 3h6q13-7 25-3V21l-5-1" />
      <path d="M42 16v19l4-5 4 3V15" />
      <path
        strokeWidth="1"
        d="M13 21q7 0 15 5M13 25q7 0 15 5M13 29q7 0 15 5M13 33q7 0 15 5M13 37q7 0 15 5M13 41q7 0 10 2M36 41q7-4 15-4M36 45q7-4 15-4M32 5v9m-9-7 4 7m14-7-4 7"
      />
    </>
  ),
  beacon: (
    <>
      <path d="M22 50l4-26h12l4 26M22 20h20v4H22zM26 20v-8h12v8M23 12l9-6 9 6ZM32 6V3M25 32l14-5M24 40l16-6M30 50v-6q2-4 4 0v6" />
      <path d="M4 51q7-5 14 0t14 0 14 0 14 0M9 57q6-4 12 0t12 0 12 0 10 0" />
      <path
        strokeWidth="1"
        d="M22 15 4 10m18 7L4 21m38-6 18-5m-18 7 18 4M30 14v5m4-5v5M26 34l11-4m-11 7 12-5m-1 6 1 10m-3-9 1 9M6 41l7-8 5 5m-2 8 6-6m22 4 6-6 8 8"
      />
    </>
  ),
};
export function Engraving({ name }: { name: keyof typeof cuts }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="62"
      height="62"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {cuts[name]}
    </svg>
  );
}
