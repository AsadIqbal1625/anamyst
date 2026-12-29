import s from "./assistant.module.css";

/* ANA — the shop's cartoon perfume bottle, drawn in code so she is sharp
   at any size and weighs almost nothing.
   mood:  "idle" | "think" | "mix" | "happy"
   level: how full she is, 0 to 1 (rises as questions are answered)
   color: the colour of the perfume inside */

const MOUTHS = {
  idle: "M52 102 Q60 109 68 102",
  think: "M54 102 Q60 107 66 102",
  mix: "M54 101 Q60 112 66 101 Z",
  happy: "M49 100 Q60 117 71 100 Z",
};

export default function AnaMascot({ mood = "idle", level = 0.5, color = "#e8a23a", className = "" }) {

  const open = mood === "happy" || mood === "mix";

  return (

    <svg
      viewBox="0 0 120 152"
      className={`${s.ana} ${s[mood]} ${className}`}
      aria-hidden="true"
      focusable="false"
    >

      <defs>
        <clipPath id="ana-glass"><rect x="22" y="54" width="76" height="82" rx="20" /></clipPath>
      </defs>

      <ellipse cx="60" cy="145" rx="30" ry="4" fill="#000" opacity="0.28" className={s.shadow} />

      <g className={s.body}>

        {/* arms */}
        <path d="M20 98 Q6 104 10 118" className={s.arm} />
        <path d="M100 96 Q114 88 112 72" className={`${s.arm} ${s.wave}`} />

        {/* glass, with the perfume rising inside */}
        <rect x="19" y="51" width="82" height="88" rx="23" fill="#fff" opacity="0.28" />
        <g clipPath="url(#ana-glass)">
          <rect x="22" y="54" width="76" height="82" fill="#fff6e4" />
          <g className={s.juice} style={{ transform: `translateY(${(1 - Math.min(1, Math.max(0.08, level))) * 80}px)`, color }}>
            <path d="M-40 60 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V150 H-40 Z" fill="currentColor" className={s.waveTop} />
          </g>
          <path d="M31 66 V112" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.65" />
        </g>
        <rect x="19" y="51" width="82" height="88" rx="23" fill="none" stroke="#d9b24a" strokeWidth="3" />

        {/* neck and cap, worn like a hat */}
        <rect x="48" y="38" width="24" height="15" fill="#d9b24a" />
        <g className={s.cap}>
          <rect x="33" y="12" width="54" height="28" rx="6" fill="#4a3722" />
          <rect x="33" y="32" width="54" height="4" fill="#d9b24a" />
          <rect x="39" y="17" width="16" height="3" rx="1.5" fill="#fff" opacity="0.35" />
        </g>

        {/* face */}
        <g className={s.eyes} fill="#17130e">
          <ellipse cx="46" cy="89" rx="5.4" ry="6.6" />
          <ellipse cx="74" cy="89" rx="5.4" ry="6.6" />
          <circle cx="48" cy="86.5" r="1.9" fill="#fff" />
          <circle cx="76" cy="86.5" r="1.9" fill="#fff" />
        </g>
        <ellipse cx="37" cy="100" rx="5" ry="3" fill="#ff7d7d" opacity="0.6" />
        <ellipse cx="83" cy="100" rx="5" ry="3" fill="#ff7d7d" opacity="0.6" />
        <path d={MOUTHS[mood]} fill={open ? "#7c1f1f" : "none"} stroke="#17130e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

      </g>

      {/* a puff of scent when she is pleased */}
      <g className={s.puffs} fill="#f0d168">
        <circle cx="94" cy="22" r="4" /><circle cx="102" cy="12" r="2.6" /><circle cx="106" cy="26" r="2" /><circle cx="96" cy="6" r="1.8" />
      </g>

    </svg>

  );

}
