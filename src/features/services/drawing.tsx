import styles from './ProcessDrawing.module.scss';

// Illustrative floor plan (not a real project), one <g data-layer> per process
// step. Stroked shapes draw themselves on scroll; [data-fade] items (text,
// dashed lines, fills) fade in instead, since dashes can't use the dash trick.

const range = (from: number, to: number, step: number) =>
  Array.from(
    { length: Math.floor((to - from) / step) + 1 },
    (_, i) => from + i * step
  );

const light = (x: number, y: number) => (
  <g key={`${x}-${y}`}>
    <circle cx={x} cy={y} r="6" />
    <path d={`M${x - 10} ${y} H${x + 10} M${x} ${y - 10} V${y + 10}`} />
  </g>
);

const ProcessDrawingSvg = () => (
  <svg viewBox="0 0 600 600" className={styles.svg} aria-hidden="true">
    {/* 1. Consultation: plot, orientation, zoning bubbles */}
    <g data-layer="0">
      <path className={styles.thin} d="M60 90 L545 72 L560 525 L48 540 Z" />
      <circle className={styles.thin} cx="40" cy="44" r="16" />
      <path d="M40 26 L47 56 L40 50 L33 56 Z" />
      <text data-fade className={styles.text} x="40" y="16" textAnchor="middle">
        N
      </text>
      <g className={`${styles.accent} ${styles.sketch}`} data-sketch>
        <circle data-fade className={styles.dashed} cx="215" cy="235" r="66" />
        <circle data-fade className={styles.dashed} cx="385" cy="235" r="62" />
        <circle data-fade className={styles.dashed} cx="300" cy="385" r="55" />
        <path d="M281 235 H323 M244 294 L262 342 M356 288 L338 342" />
      </g>
    </g>

    {/* 2. Survey: dimensions and existing site */}
    <g data-layer="1">
      <path
        className={styles.thin}
        d="M120 108 H480 M120 98 V134 M480 98 V134 M114 114 L126 102 M474 114 L486 102"
      />
      <path
        className={styles.thin}
        d="M88 140 V460 M78 140 H114 M78 460 H114 M82 146 L94 134 M82 466 L94 454"
      />
      <text
        data-fade
        className={styles.text}
        x="300"
        y="100"
        textAnchor="middle"
      >
        12 000
      </text>
      <text
        data-fade
        className={styles.text}
        x="80"
        y="300"
        textAnchor="middle"
        transform="rotate(-90 80 300)"
      >
        10 500
      </text>
      <path className={styles.thin} d="M20 572 H580 M20 586 H580" />
      <circle className={styles.thin} cx="86" cy="500" r="18" />
      <circle className={styles.thin} cx="522" cy="498" r="15" />
    </g>

    {/* 3. Concept and 3D: walls, then the volume rising from them */}
    <g data-layer="2">
      <path className={styles.wall} d="M340 460 H120 V140 H480 V460 H390" />
      <path className={styles.wall} d="M340 448 H132 V152 H468 V448 H390" />
      <path className={styles.wall} d="M340 448 V460 M390 448 V460" />
      <path
        className={styles.wall}
        d="M132 320 H250 M300 320 H468 M300 152 V200 M300 245 V320"
      />
      <path
        className={`${styles.thin} ${styles.accent}`}
        d="M120 140 L170 96 M480 140 L530 96 M480 460 L530 416 M170 96 H530 V416"
      />
    </g>

    {/* 4. Materials and engineering: openings, finishes, annotations */}
    <g data-layer="3">
      <g className={styles.hatch}>
        {range(172, 436, 32).map((x) => (
          <path key={`v${x}`} d={`M${x} 326 V444`} />
        ))}
        {range(352, 416, 32).map((y) => (
          <path key={`h${y}`} d={`M136 ${y} H464`} />
        ))}
        {range(166, 306, 14).map((y) => (
          <path key={`t${y}`} d={`M306 ${y} H462`} />
        ))}
      </g>
      <path d="M170 140 h70 v12 h-70 Z M170 146 h70" />
      <path d="M360 140 h70 v12 h-70 Z M360 146 h70" />
      <path d="M468 190 h12 v70 h-12 Z M474 190 v70" />
      <path d="M160 448 h80 v12 h-80 Z M160 454 h80" />
      <path d="M250 320 V270 A50 50 0 0 1 300 320" />
      <path d="M300 200 H345 A45 45 0 0 1 300 245" />
      <path d="M340 448 V398 A50 50 0 0 1 390 448" />
      <circle className={styles.thin} cx="100" cy="236" r="9" />
      <circle className={styles.thin} cx="500" cy="236" r="9" />
      <text
        data-fade
        className={styles.text}
        x="100"
        y="240"
        textAnchor="middle"
      >
        A
      </text>
      <text
        data-fade
        className={styles.text}
        x="500"
        y="240"
        textAnchor="middle"
      >
        A
      </text>
      <text data-fade className={styles.text} x="146" y="312">
        +0.00
      </text>
    </g>

    {/* 5. Build and handover: furnished, lit, finished */}
    <g data-layer="4">
      <rect
        data-fade
        className={styles.fill}
        x="132"
        y="152"
        width="336"
        height="296"
      />
      <rect x="160" y="160" width="110" height="10" />
      <rect x="180" y="205" width="50" height="32" rx="3" />
      <rect x="150" y="264" width="110" height="34" rx="6" />
      <rect x="150" y="288" width="110" height="10" rx="4" />
      <rect x="360" y="180" width="80" height="104" rx="4" />
      <rect x="366" y="186" width="30" height="16" rx="4" />
      <rect x="404" y="186" width="30" height="16" rx="4" />
      <path d="M360 230 H440" />
      <rect x="140" y="332" width="120" height="20" />
      <rect x="140" y="352" width="20" height="88" />
      <circle cx="420" cy="375" r="26" />
      {[
        [420, 340],
        [420, 410],
        [385, 375],
        [455, 375],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" />
      ))}
      <g className={styles.accent}>
        {[light(215, 200), light(400, 260), light(230, 395)]}
      </g>
    </g>
  </svg>
);

export default ProcessDrawingSvg;
