export default function IsometricPallet({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Blueprint crosshairs */}
      <g stroke="rgba(255,255,255,0.22)" strokeWidth="1">
        <path d="M24 22v10M19 27h10" />
        <path d="M336 22v10M331 27h10" />
        <path d="M24 152v10M19 157h10" />
        <path d="M336 152v10M331 157h10" />
      </g>

      {/* Dashed isometric floor projection */}
      <path
        d="M180 62 L276 116 L180 170 L84 116 Z"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      <path d="M180 14 V178" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 4" />
      <path d="M72 116 H288" stroke="rgba(255,255,255,0.07)" strokeWidth="1" strokeDasharray="3 4" />

      {/* Bottom pallet shadow */}
      <path
        d="M180 96 L236 128 L180 160 L124 128 Z"
        fill="rgba(255,255,255,0.05)"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="1"
      />

      {/* Pallet rails */}
      <g stroke="rgba(255,255,255,0.34)" strokeWidth="1" fill="#252321">
        <path d="M124 122 L180 154 L180 162 L124 130 Z" />
        <path d="M180 154 L236 122 L236 130 L180 162 Z" />
        <path d="M124 122 L180 90 L236 122 L180 154 Z" fill="#2c2926" />
      </g>

      {/* Pallet top slats */}
      <g stroke="rgba(255,255,255,0.18)" strokeWidth="1">
        <path d="M138 114 L194 146" />
        <path d="M152 106 L208 138" />
        <path d="M166 98 L222 130" />
      </g>

      {/* Back-right neutral crate */}
      <g>
        <path d="M180 78 L218 100 L218 130 L180 108 Z" fill="#3a3632" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <path d="M142 100 L180 78 L180 108 L142 130 Z" fill="#2d2a27" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <path d="M142 100 L180 78 L218 100 L180 122 Z" fill="#46413c" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />
      </g>

      {/* Lower front-right terracotta crate */}
      <g>
        <path d="M180 104 L218 126 L218 144 L180 122 Z" fill="#593529" stroke="#f08057" strokeWidth="1" strokeOpacity="0.65" />
        <path d="M142 126 L180 104 L180 122 L142 144 Z" fill="#472a20" stroke="#f08057" strokeWidth="1" strokeOpacity="0.55" />
        <path d="M142 126 L180 148 L218 126 L180 104 Z" fill="#6b3b2c" stroke="#f08057" strokeWidth="1" strokeOpacity="0.7" />
      </g>

      {/* Main stacked terracotta hero box (left) */}
      <g>
        <path d="M146 66 L176 83 L176 116 L146 99 Z" fill="#a84326" stroke="#f5a383" strokeWidth="1" strokeOpacity="0.55" />
        <path d="M176 83 L206 66 L206 99 L176 116 Z" fill="#c95431" stroke="#f5a383" strokeWidth="1" strokeOpacity="0.6" />
        <path d="M146 66 L176 49 L206 66 L176 83 Z" fill="#e56f46" stroke="#fbd1c0" strokeWidth="1" strokeOpacity="0.65" />
        {/* Tape line */}
        <path d="M161 57.5 L191 74.5" stroke="#1c1b1a" strokeWidth="1.2" strokeOpacity="0.35" />
      </g>

      {/* Top accent terracotta box (slightly offset) */}
      <g>
        <path d="M164 46 L184 57.5 L184 78 L164 66.5 Z" fill="#9b3d22" stroke="#f5a383" strokeWidth="0.9" strokeOpacity="0.5" />
        <path d="M184 57.5 L204 46 L204 66.5 L184 78 Z" fill="#bf4e2d" stroke="#f5a383" strokeWidth="0.9" strokeOpacity="0.55" />
        <path d="M164 46 L184 34.5 L204 46 L184 57.5 Z" fill="#f08057" stroke="#fde1d4" strokeWidth="0.9" strokeOpacity="0.7" />
      </g>

      {/* Technical callout line */}
      <g stroke="rgba(240,128,87,0.6)" strokeWidth="1">
        <path d="M204 46 L236 28 H274" />
        <circle cx="204" cy="46" r="2.2" fill="#f08057" />
      </g>
      <text
        x="238"
        y="22"
        fill="rgba(255,255,255,0.45)"
        fontFamily="JetBrains Mono, monospace"
        fontSize="8.5"
        letterSpacing="0.08em"
      >
        SKU / PAL-01
      </text>

      {/* Caption */}
      <text
        x="16"
        y="177"
        fill="rgba(255,255,255,0.4)"
        fontFamily="JetBrains Mono, monospace"
        fontSize="9"
        letterSpacing="0.08em"
      >
        FIG. 01 / UNITÉ PALETTISÉE
      </text>
    </svg>
  );
}
