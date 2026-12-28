import { seeded } from "../paper";

const random = seeded(213);
const pebbles = Array.from({ length: 45 }, (_, i) => {
  const x = 130 + random() * 540;
  const y = 526 + random() * 54 - ((x - 400) / 53) ** 2;
  return (
    <ellipse
      key={i}
      cx={x}
      cy={y}
      rx={12 + random() * 31}
      ry={7 + random() * 15}
      transform={`rotate(${random() * 50 - 25} ${x} ${y})`}
      fill={`url(#stone${i % 3})`}
    />
  );
});
const bubbles = Array.from({ length: 64 }, (_, i) => (
  <circle
    key={i}
    cx={124 + random() * 550}
    cy={190 + random() * 300}
    r={0.7 + random() * 2}
    fill="#fffddc"
    opacity={random() * 0.58}
  />
));

export function Bowl() {
  return (
    <>
      <svg viewBox="0 0 800 700" aria-hidden="true">
        <defs>
          <clipPath id="settle-pond" clipPathUnits="objectBoundingBox">
            <path d="M.114 .213C.136 .315 .038 .38 .07 .578C.10 .797 .237 .876 .5 .876C.763 .876 .90 .797 .93 .578C.962 .38 .864 .315 .886 .213Q.5 .109 .114 .213" />
          </clipPath>
          <linearGradient id="settle-jade" x2=".15" y2="1">
            <stop stopColor="#d7e8cc" />
            <stop offset=".39" stopColor="#88b7a7" />
            <stop offset=".85" stopColor="#36776c" />
            <stop offset="1" stopColor="#164744" />
          </linearGradient>
          <linearGradient id="settle-glaze">
            <stop stopColor="#143b36" stopOpacity=".88" />
            <stop offset=".052" stopColor="#f6efd0" stopOpacity=".48" />
            <stop offset=".19" stopColor="#fff5cc" stopOpacity=".04" />
            <stop offset=".64" stopColor="#c9efe1" stopOpacity="0" />
            <stop offset=".91" stopColor="#153939" stopOpacity=".47" />
            <stop offset=".98" stopColor="#e3e8bb" stopOpacity=".63" />
            <stop offset="1" stopColor="#16392f" />
          </linearGradient>
          <radialGradient id="settle-shadow">
            <stop stopColor="#151813" stopOpacity=".83" />
            <stop offset="1" stopColor="#21170c" stopOpacity="0" />
          </radialGradient>
          {["#a3b9a4", "#e7be83", "#527d6b"].map((color, i) => (
            <radialGradient key={color} id={`stone${i}`} cx=".32" cy=".18" r=".89">
              <stop stopColor={color} />
              <stop offset="1" stopColor="#263733" />
            </radialGradient>
          ))}
        </defs>
        <ellipse cx="413" cy="613" rx="390" ry="77" fill="url(#settle-shadow)" />
        <ellipse cx="400" cy="594" rx="235" ry="43" fill="#26473f" stroke="#adb79b" strokeWidth="5" />
        <path
          d="M76 104C122 215 3 237 44 422Q79 628 400 629Q721 628 756 422C797 237 678 215 724 104Z"
          fill="url(#settle-jade)"
        />
        <ellipse cx="400" cy="99" rx="334" ry="54" fill="#477d73" stroke="#cedcbe" strokeWidth="10" />
        <ellipse cx="400" cy="111" rx="319" ry="39" fill="#c4d6ae" />
        <g clipPath="url(#settle-pond)">
          <rect width="800" height="700" fill="url(#settle-jade)" />
          <circle cx="513" cy="224" r="55" fill="#fff0ba" />
          <path
            fill="#66948a"
            opacity=".45"
            d="M0 213L143 179 220 225 278 202 353 240 468 219 534 252 663 199 800 224V300H0Z"
          />
          <path fill="#8fb8a6" d="M0 260Q252 283 603 252L472 265 800 253V302H0Z" />
          {bubbles}
          {pebbles}
          <g className="settle-carp">
            <path
              d="M64 0Q102-44 125-31Q103-8 116 5L137 34Q105 39 64 0M-35 17Q-31 66 9 62L-3 17M-43-15Q-18-66 36-37L15-9Z"
              fill="#f7b55e"
              stroke="#d46427"
              strokeWidth="2"
            />
            <path d="M-87 1C-80-36-12-48 33-19Q66 1 87-5C52 6 17 42-43 31Q-82 24-87 1" fill="#e8541f" />
            <path d="M-82 12Q-45 8-9 16T69 1Q-30 62-82 12" fill="#ffe1a0" />
            <path
              d="M-41-30Q-10-7-28 19M-8-29Q11-18 5 4M20-21Q35-9 28 0"
              stroke="#ffad42"
              strokeWidth="9"
              fill="none"
            />
            <circle cx="-63" cy="-7" r="7" stroke="#ffeab3" strokeWidth="3" fill="#211e16" />
            <path d="M-84 7Q-98 12-102 24M-79 11Q-85 27-96 31" fill="none" stroke="#fcca72" strokeWidth="2" />
          </g>
        </g>
      </svg>
      <canvas aria-hidden="true" />
      <svg viewBox="0 0 800 700" aria-hidden="true">
        <path
          d="M76 104C122 215 3 237 44 422Q79 628 400 629Q721 628 756 422C797 237 678 215 724 104Z"
          fill="url(#settle-glaze)"
          stroke="#cad9ad"
          strokeWidth="4"
        />
        <ellipse
          cx="400"
          cy="154"
          rx="310"
          ry="42"
          fill="#dde5bd"
          fillOpacity=".22"
          stroke="#ecedbb"
          strokeWidth="3"
        />
        <path
          d="M66 97C47 166 747 176 734 97L734 116C748 201 43 183 66 97"
          fill="url(#settle-jade)"
          stroke="#e2edc8"
          strokeWidth="3"
        />
        <path
          d="M133 198C127 249 62 302 101 423Q97 327 156 243L170 206ZM113 447Q140 553 242 567Q167 537 113 447M88 110Q118 135 258 140L175 128Z"
          fill="#fffee3"
          opacity=".56"
        />
        <path
          d="M675 226Q787 410 647 520M223 588Q376 640 582 588"
          fill="none"
          stroke="#e7ecc8"
          strokeWidth="4"
          opacity=".7"
        />
      </svg>
    </>
  );
}
