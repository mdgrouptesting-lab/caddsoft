import { CheckCircle2, Mic, MonitorUp, PhoneOff, PlayCircle, ShieldCheck, UserRound, Video } from 'lucide-react';

/* Light blueprint-style illustrations for the home page.
   Pure SVG / markup, no image files, so they stay sharp and light. */

const RED = '#d3141c'; // brand-600
const RED_SOFT = 'rgba(211,20,28,.28)';
const GREEN = '#019644'; // accent-600
const INK = '#5c5c5c'; // dimension text

/** Small white label that floats over a graphic. */
export function FloatChip({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={
        'absolute flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-[12px] font-semibold text-slate-800 shadow-[0_12px_30px_-12px_rgba(30,30,30,.35)] backdrop-blur ' +
        className
      }
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------- Building */

// Isometric projection helper: (x, y, z) in model units -> SVG point.
function iso(x: number, y: number, z: number): [number, number] {
  return [230 + (x - y) * 0.866, 190 + (x + y) * 0.5 - z];
}
const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

export function BuildingGraphic() {
  const W = 160; // width  (x)
  const D = 100; // depth  (y)
  const H = 150; // height (z)
  const floors = [30, 60, 90, 120];
  const colsX = [40, 80, 120];
  const colsY = [33, 66];

  const leftFace = [iso(0, D, 0), iso(W, D, 0), iso(W, D, H), iso(0, D, H)].map(pt).join(' ');
  const rightFace = [iso(W, D, 0), iso(W, 0, 0), iso(W, 0, H), iso(W, D, H)].map(pt).join(' ');
  const top = [iso(0, 0, H), iso(W, 0, H), iso(W, D, H), iso(0, D, H)].map(pt).join(' ');

  return (
    <svg viewBox="0 0 480 400" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="bg-left" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={RED} stopOpacity=".18" />
          <stop offset="1" stopColor={RED} stopOpacity=".04" />
        </linearGradient>
        <linearGradient id="bg-right" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={RED} stopOpacity=".1" />
          <stop offset="1" stopColor={RED} stopOpacity=".02" />
        </linearGradient>
      </defs>

      <ellipse cx="256" cy="318" rx="170" ry="38" fill={RED} opacity=".07" />

      <polygon points={leftFace} fill="url(#bg-left)" stroke={RED} strokeWidth="1.6" />
      <polygon points={rightFace} fill="url(#bg-right)" stroke={RED} strokeWidth="1.6" />
      <polygon points={top} fill={RED} fillOpacity=".08" stroke={RED} strokeWidth="1.6" />

      {floors.map((z) => (
        <polyline
          key={z}
          points={[iso(0, D, z), iso(W, D, z), iso(W, 0, z)].map(pt).join(' ')}
          fill="none"
          stroke={RED_SOFT}
          strokeWidth="1.2"
        />
      ))}

      {colsX.map((x) => (
        <line
          key={`x${x}`}
          x1={iso(x, D, 0)[0]}
          y1={iso(x, D, 0)[1]}
          x2={iso(x, D, H)[0]}
          y2={iso(x, D, H)[1]}
          stroke={RED_SOFT}
          strokeWidth="1.2"
        />
      ))}
      {colsY.map((y) => (
        <line
          key={`y${y}`}
          x1={iso(W, y, 0)[0]}
          y1={iso(W, y, 0)[1]}
          x2={iso(W, y, H)[0]}
          y2={iso(W, y, H)[1]}
          stroke={RED_SOFT}
          strokeWidth="1.2"
        />
      ))}

      {floors.concat([H]).map((z) =>
        [0, ...colsX, W].map((x) => {
          const [cx, cy] = iso(x, D, z);
          return <circle key={`${x}-${z}`} cx={cx} cy={cy} r="2.6" fill={GREEN} />;
        }),
      )}

      <g stroke={INK} strokeWidth="1" opacity=".7">
        <line x1={iso(0, D, 0)[0] - 8} y1={iso(0, D, 0)[1] + 20} x2={iso(W, D, 0)[0] - 8} y2={iso(W, D, 0)[1] + 20} />
        <line x1={iso(0, D, 0)[0] - 8} y1={iso(0, D, 0)[1] + 14} x2={iso(0, D, 0)[0] - 8} y2={iso(0, D, 0)[1] + 26} />
        <line x1={iso(W, D, 0)[0] - 8} y1={iso(W, D, 0)[1] + 14} x2={iso(W, D, 0)[0] - 8} y2={iso(W, D, 0)[1] + 26} />
      </g>
      <text x="196" y="302" fill={INK} fontSize="11" fontFamily="ui-monospace, monospace" transform="rotate(30 196 302)">
        24.00 m
      </text>

      <g stroke={INK} strokeWidth="1" opacity=".7">
        <line x1="122" y1={iso(0, D, 0)[1]} x2="122" y2={iso(0, D, H)[1]} />
        <line x1="116" y1={iso(0, D, 0)[1]} x2="128" y2={iso(0, D, 0)[1]} />
        <line x1="116" y1={iso(0, D, H)[1]} x2="128" y2={iso(0, D, H)[1]} />
      </g>
      <text x="112" y="178" fill={INK} fontSize="11" fontFamily="ui-monospace, monospace" transform="rotate(-90 112 178)">
        18.00 m
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- Gears */

function gearPath(cx: number, cy: number, teeth: number, outer: number, root: number) {
  const step = (Math.PI * 2) / teeth;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [a, root],
      [a + step * 0.18, outer],
      [a + step * 0.5, outer],
      [a + step * 0.68, root],
    ] as const;
    pts.forEach(([ang, r], j) => {
      const x = (cx + Math.cos(ang) * r).toFixed(1);
      const y = (cy + Math.sin(ang) * r).toFixed(1);
      parts.push(`${i === 0 && j === 0 ? 'M' : 'L'}${x},${y}`);
    });
  }
  return parts.join(' ') + ' Z';
}

export function GearGraphic() {
  const bolts = Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3);
  return (
    <svg viewBox="0 0 480 400" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="gear-fill" cx=".5" cy=".5" r=".6">
          <stop offset="0" stopColor={RED} stopOpacity=".16" />
          <stop offset="1" stopColor={RED} stopOpacity=".04" />
        </radialGradient>
        <radialGradient id="gear-green" cx=".5" cy=".5" r=".6">
          <stop offset="0" stopColor={GREEN} stopOpacity=".25" />
          <stop offset="1" stopColor={GREEN} stopOpacity=".06" />
        </radialGradient>
      </defs>

      <g stroke={RED_SOFT} strokeWidth="1" strokeDasharray="10 4 2 4">
        <line x1="40" y1="200" x2="440" y2="200" />
        <line x1="200" y1="40" x2="200" y2="360" />
      </g>

      <g className="motion-safe:animate-[spin_40s_linear_infinite]" style={{ transformOrigin: '200px 200px' }}>
        <path d={gearPath(200, 200, 14, 120, 100)} fill="url(#gear-fill)" stroke={RED} strokeWidth="1.6" />
        <circle cx="200" cy="200" r="74" fill="none" stroke={RED_SOFT} strokeWidth="1.2" />
        <circle cx="200" cy="200" r="30" fill="#fff" stroke={RED} strokeWidth="1.6" />
        {bolts.map((a) => (
          <circle
            key={a}
            cx={200 + Math.cos(a) * 52}
            cy={200 + Math.sin(a) * 52}
            r="7"
            fill="#fff"
            stroke={RED}
            strokeWidth="1.4"
          />
        ))}
      </g>

      <g className="motion-safe:animate-[spin_22s_linear_infinite_reverse]" style={{ transformOrigin: '352px 112px' }}>
        <path d={gearPath(352, 112, 9, 64, 50)} fill="url(#gear-green)" stroke={GREEN} strokeWidth="1.6" />
        <circle cx="352" cy="112" r="16" fill="#fff" stroke={GREEN} strokeWidth="1.5" />
      </g>

      <g stroke={INK} strokeWidth="1" opacity=".7">
        <line x1="80" y1="345" x2="320" y2="345" />
        <line x1="80" y1="338" x2="80" y2="352" />
        <line x1="320" y1="338" x2="320" y2="352" />
        <line x1="80" y1="200" x2="80" y2="338" strokeDasharray="3 3" />
        <line x1="320" y1="200" x2="320" y2="338" strokeDasharray="3 3" />
      </g>
      <text x="178" y="338" fill={INK} fontSize="11" fontFamily="ui-monospace, monospace">
        Ø 240.0
      </text>
    </svg>
  );
}

/* ----------------------------------------------------------- Live class */

export function LiveClassGraphic() {
  return (
    <div className="absolute inset-6 flex flex-col overflow-hidden rounded-2xl bg-ink-900 text-white shadow-[0_24px_60px_-24px_rgba(30,30,30,.6)] sm:inset-10">
      <div className="flex items-center gap-2.5 px-4 py-3">
        <span className="flex items-center gap-1.5 rounded bg-brand-500 px-2 py-0.5 text-[11px] font-bold">
          <span className="h-1.5 w-1.5 rounded-full bg-white motion-safe:animate-pulse" /> LIVE
        </span>
        <span className="truncate text-[12px] font-medium text-slate-300">AutoCAD live class</span>
      </div>
      <div className="grid flex-1 grid-cols-[1fr_72px] gap-2.5 px-4 sm:grid-cols-[1fr_92px]">
        <div className="relative overflow-hidden rounded-xl bg-white">
          <svg viewBox="0 0 300 200" className="absolute inset-0 h-full w-full" aria-hidden>
            <g stroke={RED} strokeWidth="1.8" fill="none">
              <rect x="45" y="35" width="210" height="125" />
              <line x1="45" y1="100" x2="130" y2="100" />
              <line x1="160" y1="35" x2="160" y2="120" />
              <path d="M160 120 A40 40 0 0 1 200 160" />
              <line x1="200" y1="90" x2="255" y2="90" />
              <rect x="62" y="50" width="46" height="30" />
              <circle cx="228" cy="62" r="13" />
            </g>
            <g stroke={GREEN} strokeWidth="1.6">
              <line x1="45" y1="178" x2="255" y2="178" />
              <line x1="45" y1="172" x2="45" y2="184" />
              <line x1="255" y1="172" x2="255" y2="184" />
            </g>
          </svg>
          <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-ink-900/85 px-2 py-1 text-[11px] font-medium">
            <Mic size={11} /> Teacher
          </span>
        </div>
        <div className="grid grid-rows-4 gap-2.5">
          {['bg-brand-700', 'bg-ink-700', 'bg-accent-700', 'bg-ink-700'].map((tone, i) => (
            <span key={i} className={`grid place-items-center rounded-lg ${tone}`}>
              <UserRound size={22} className="text-white/85" />
            </span>
          ))}
        </div>
      </div>
      <div className="flex justify-center gap-2.5 py-3.5">
        {[Mic, Video, MonitorUp].map((Icon, i) => (
          <span key={i} className="grid h-8 w-8 place-items-center rounded-full bg-white/10">
            <Icon size={14} />
          </span>
        ))}
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500">
          <PhoneOff size={14} />
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------- Online classroom */

export function ClassroomGraphic() {
  const lessons = [
    { t: 'Interface & drawing setup', done: true },
    { t: 'Lines, arcs & polylines', done: true },
    { t: 'Layers & dimensions', done: false, active: true },
    { t: 'Plotting your first sheet', done: false },
  ];
  return (
    <div className="absolute inset-6 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_-24px_rgba(30,30,30,.35)] sm:inset-10">
      <div className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span className="ml-3 truncate text-[11px] font-medium text-slate-500">AutoCAD 2D — Lesson 3</span>
      </div>
      <div className="grid flex-1 grid-cols-1 sm:grid-cols-[1.5fr_1fr]">
        <div className="relative flex flex-col p-4">
          <div className="relative flex-1 overflow-hidden rounded-xl bg-brand-50">
            <svg viewBox="0 0 300 180" className="absolute inset-0 h-full w-full" aria-hidden>
              <g stroke={RED_SOFT} strokeWidth="1.2" fill="none">
                <rect x="40" y="30" width="220" height="120" />
                <line x1="40" y1="90" x2="160" y2="90" />
                <line x1="160" y1="30" x2="160" y2="150" />
                <rect x="180" y="50" width="60" height="40" />
                <path d="M160 120 A30 30 0 0 1 190 150" />
              </g>
              <g stroke={GREEN} strokeWidth="1.2">
                <line x1="40" y1="165" x2="260" y2="165" />
                <line x1="40" y1="160" x2="40" y2="170" />
                <line x1="260" y1="160" x2="260" y2="170" />
              </g>
            </svg>
            <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand-600 text-white shadow-lift">
              <PlayCircle size={30} strokeWidth={1.6} />
            </span>
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-[10.5px] text-slate-500">
              <span>Course progress</span>
              <span className="font-semibold text-slate-900">65%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[65%] rounded-full bg-gradient-to-r from-brand-700 to-brand-500" />
            </div>
          </div>
        </div>
        <ul className="hidden space-y-1.5 border-l border-slate-100 p-3 sm:block">
          {lessons.map((l) => (
            <li
              key={l.t}
              className={
                'flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] ' +
                (l.active ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-500')
              }
            >
              {l.done ? (
                <CheckCircle2 size={13} className="shrink-0 text-emerald-500" />
              ) : (
                <PlayCircle size={13} className="shrink-0" />
              )}
              <span className="truncate">{l.t}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Certificate */

export function CertificateGraphic() {
  return (
    <div className="absolute inset-8 grid place-items-center sm:inset-12">
      <div className="relative w-full max-w-[340px] -rotate-3 rounded-2xl border border-slate-200 bg-white p-6 text-ink-900 shadow-[0_30px_70px_-25px_rgba(30,30,30,.45)]">
        <div className="rounded-xl border-2 border-double border-brand-600/40 bg-gradient-to-br from-white to-brand-50/60 p-5">
          <p className="text-center text-[9px] font-bold uppercase tracking-[0.3em] text-brand-700">
            CADD Software
          </p>
          <p className="mt-2 text-center font-display text-[17px] font-bold leading-tight">
            International Certificate
          </p>
          <div className="mx-auto mt-4 h-1.5 w-3/4 rounded bg-slate-300" />
          <div className="mx-auto mt-2 h-1.5 w-1/2 rounded bg-slate-200" />
          <div className="mx-auto mt-2 h-1.5 w-2/3 rounded bg-slate-200" />
          <div className="mt-6 flex items-end justify-between">
            <div>
              <div className="h-px w-20 bg-slate-400" />
              <p className="mt-1 text-[8px] uppercase tracking-wider text-slate-500">Director</p>
            </div>
            <div className="grid h-14 w-14 place-items-center rounded-full bg-[conic-gradient(from_0deg,#ed1b24,#1e1e1e,#019644,#ed1b24)] p-[3px] shadow-lg">
              <div className="grid h-full w-full place-items-center rounded-full bg-white/80">
                <ShieldCheck size={22} className="text-brand-700" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------- Drafting tools */

/** Set square, ruler and compass arc — a decorative graphic for light sections. */
export function DraftingGraphic({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden>
      {/* compass arc + construction lines */}
      <circle cx="120" cy="150" r="80" fill="none" stroke={RED_SOFT} strokeWidth="1.2" strokeDasharray="5 5" />
      <line x1="120" y1="150" x2="190" y2="111" stroke={RED_SOFT} strokeWidth="1.2" />
      <circle cx="120" cy="150" r="4" fill={RED} />
      {/* set square */}
      <path d="M150 210 L290 210 L150 70 Z" fill={RED} fillOpacity=".08" stroke={RED} strokeWidth="1.6" />
      <path d="M175 190 L245 190 L175 120 Z" fill="#fff" stroke={RED} strokeWidth="1.2" />
      {/* ruler */}
      <g transform="rotate(-18 90 60)">
        <rect x="20" y="40" width="190" height="30" rx="4" fill="#ebfbf2" stroke={GREEN} strokeWidth="1.5" />
        {Array.from({ length: 18 }, (_, i) => (
          <line
            key={i}
            x1={30 + i * 10}
            y1="40"
            x2={30 + i * 10}
            y2={i % 5 === 0 ? 54 : 48}
            stroke={GREEN}
            strokeWidth="1.2"
          />
        ))}
      </g>
      <circle cx="190" cy="111" r="4" fill={GREEN} />
    </svg>
  );
}
