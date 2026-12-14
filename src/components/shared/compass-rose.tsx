/** Decorative compass emblem shown on the Direction Finder results card. */
export function CompassRose() {
  return (
    <div className="mx-auto mt-2 flex h-56 w-56 items-center justify-center">
      <svg viewBox="0 0 200 200" className="h-full w-full">
        <circle cx="100" cy="100" r="88" fill="none" stroke="#DFF1E9" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="66" fill="none" stroke="#DFF1E9" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="44" fill="none" stroke="#DFF1E9" strokeWidth="1.5" />
        <line x1="100" y1="12" x2="100" y2="188" stroke="#EFF8F4" strokeWidth="1" />
        <line x1="12" y1="100" x2="188" y2="100" stroke="#EFF8F4" strokeWidth="1" />
        <text x="100" y="10" textAnchor="middle" fontSize="9" fill="#94a3b8">
          N
        </text>
        <text x="100" y="197" textAnchor="middle" fontSize="9" fill="#94a3b8">
          S
        </text>
        <text x="6" y="103" textAnchor="middle" fontSize="9" fill="#94a3b8">
          W
        </text>
        <text x="194" y="103" textAnchor="middle" fontSize="9" fill="#94a3b8">
          E
        </text>
        <circle cx="100" cy="100" r="30" fill="#EFF8F4" stroke="#0E7C63" strokeWidth="1.5" />
        <path d="M100 55 L118 100 L100 145 L82 100 Z" fill="#0E7C63" opacity="0.9" />
        <path d="M100 55 L118 100 L100 100 Z" fill="#F4C542" />
        <circle cx="100" cy="100" r="4" fill="#0B6A55" />
      </svg>
    </div>
  );
}
