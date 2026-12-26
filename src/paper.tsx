import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {type BgmTrack, type PoseName, type PropAccessory, resolvePoseFile, useCollage, usePalette, usePhotoSlot} from './context';

export const W = 1080;
export const H = 1920;
export const STEP = 3;
export const CREAM = '#fbf5e8';
export const SHADOW = 'drop-shadow(5px 9px 6px rgba(25,20,45,.30))';
export const SOFT_SHADOW = 'drop-shadow(3px 6px 5px rgba(25,20,45,.22))';
export type Pt = [number, number];

/** Stop-motion clock: respects the customizable stopMotionStep from Studio controls (default 3 = 10fps). */
export const useStep = (overrideStep?: number) => {
  const cfg = useCollage();
  const s = Math.max(1, overrideStep ?? cfg.stopMotionStep ?? STEP);
  return Math.floor(useCurrentFrame() / s) * s;
};

/** Safe integer step counter from a starting frame — never produces fractional indices even when step changes. */
export const stepIdx = (f: number, startFrame: number, cadence = 3) =>
  Math.floor((f - startFrame) / Math.max(1, cadence));

/** Deterministic random in [0,1). */
export const rnd = (seed: string) => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
};
export const jit = (seed: string, f: number, amp: number) => (rnd(`${seed}:${f}`) - 0.5) * 2 * amp;

/** Straight linear keyframes, no easing (authentic stop-motion feel). */
export const at = (f: number, xs: number[], ys: number[]) => {
  if (f <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) {
    if (f <= xs[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (f - xs[i - 1])) / (xs[i] - xs[i - 1]);
  }
  return ys[ys.length - 1];
};

/** One value per stop-motion step, looping safely. */
export const cycle = <T,>(f: number, values: T[], cadence = STEP) => {
  const idx = Math.floor(f / Math.max(1, cadence));
  return values[((idx % values.length) + values.length) % values.length];
};

/** Turns a clean outline into a hand-torn one. */
export const roughen = (pts: Pt[], seed: string, amp = 7, seg = 26): Pt[] =>
  pts.flatMap(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const n = Math.max(1, Math.round(len / seg));
    return Array.from({length: n}, (_, k): Pt => {
      const t = k / n;
      const o = (rnd(`${seed}-${i}-${k}`) - 0.5) * 2 * amp;
      return [x1 + (x2 - x1) * t - ((y2 - y1) / len) * o, y1 + (y2 - y1) * t + ((x2 - x1) / len) * o];
    });
  });

export const box = (w: number, h: number): Pt[] => [
  [0, 0],
  [w, 0],
  [w, h],
  [0, h],
];
export const circle = (r: number, n = 22): Pt[] =>
  Array.from({length: n}, (_, i) => [r + r * Math.cos((i / n) * 6.283), r + r * Math.sin((i / n) * 6.283)]);
export const star = (rOuter: number, rInner: number, points = 12): Pt[] =>
  Array.from({length: points * 2}, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    return [rOuter + Math.cos(a) * r, rOuter + Math.sin(a) * r];
  });
export const clip = (p: Pt[]) => `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
export const svgPts = (p: Pt[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/**
 * Seamless 256x256 paper grain tile served as a tiny static PNG URL (cached once on GPU,
 * avoiding 150KB inline base64 strings across hundreds of DOM elements).
 */
export const grain = () => staticFile('ui/grain.png');

// ---------------- Rich Procedural Craft Materials ----------------
export const tex = (color: string): React.CSSProperties => ({
  backgroundColor: color,
  backgroundImage: `url(${grain()})`,
  backgroundBlendMode: 'multiply',
});

export const denim = (color: string): React.CSSProperties => ({
  backgroundColor: color,
  backgroundImage: `repeating-linear-gradient(62deg, rgba(235,245,255,.2) 0 3px, transparent 3px 11px),
    repeating-linear-gradient(-28deg, rgba(0,20,60,.16) 0 2px, transparent 2px 7px), url(${grain()})`,
  backgroundBlendMode: 'normal, normal, multiply',
});

export const kraft = (color = '#c79e6d'): React.CSSProperties => ({
  backgroundColor: color,
  backgroundImage: `repeating-linear-gradient(90deg, rgba(95,62,30,.08) 0 2px, transparent 2px 9px),
    repeating-linear-gradient(4deg, rgba(255,235,205,.12) 0 4px, transparent 4px 18px), url(${grain()})`,
  backgroundBlendMode: 'normal, normal, multiply',
});

export const cardboard = (color = '#b88954'): React.CSSProperties => ({
  backgroundColor: color,
  backgroundImage: `repeating-linear-gradient(0deg, rgba(70,42,16,.20) 0 4px, rgba(255,235,205,.14) 4px 7px, transparent 7px 14px),
    url(${grain()})`,
  backgroundBlendMode: 'normal, multiply',
});

export const newsprint = (color = '#ece4d0'): React.CSSProperties => ({
  backgroundColor: color,
  backgroundImage: `radial-gradient(rgba(40,34,26,.11) 1px, transparent 1px),
    linear-gradient(180deg, rgba(160,135,95,.08), rgba(110,90,65,.12)), url(${grain()})`,
  backgroundSize: '8px 8px, 100% 100%, 320px 320px',
  backgroundBlendMode: 'normal, normal, multiply',
});

export const notebook = (): React.CSSProperties => ({
  backgroundColor: '#fcf8ec',
  backgroundImage: `linear-gradient(90deg, transparent 106px, rgba(226,115,120,.48) 106px, rgba(226,115,120,.48) 110px, transparent 110px),
    repeating-linear-gradient(180deg, transparent 0 46px, rgba(105,165,215,.32) 46px 49px), url(${grain()})`,
  backgroundBlendMode: 'normal, normal, multiply',
});

export const foil = (color = '#f7c548'): React.CSSProperties => ({
  backgroundColor: color,
  backgroundImage: `linear-gradient(135deg, rgba(255,255,255,.42) 0%, transparent 32%, rgba(255,255,255,.32) 52%, transparent 74%, rgba(255,255,255,.28) 100%),
    url(${grain()})`,
  backgroundBlendMode: 'screen, multiply',
});

export const cuttingMat = (color = '#2b6659'): React.CSSProperties => ({
  backgroundColor: color,
  backgroundImage: `linear-gradient(rgba(235,250,240,.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(235,250,240,.14) 1px, transparent 1px),
    linear-gradient(rgba(235,250,240,.28) 2px, transparent 2px),
    linear-gradient(90deg, rgba(235,250,240,.28) 2px, transparent 2px), url(${grain()})`,
  backgroundSize: '40px 40px, 40px 40px, 200px 200px, 200px 200px, 320px 320px',
  backgroundBlendMode: 'normal, normal, normal, normal, multiply',
});

const fill: React.CSSProperties = {position: 'absolute', inset: 0};

/**
 * A torn piece of paper: complete cream fiber edge, textured face, soft drop shadow.
 * Uses overscan padding (`PAD`) so the torn cream rim is NEVER clipped on straight outer edges.
 */
const RIM_PAD = 28;
export const Paper: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  seed: string;
  rot?: number;
  amp?: number;
  rimWidth?: number;
  rimColor?: string;
  pts?: Pt[];
  face?: React.CSSProperties;
  shadow?: boolean;
  children?: React.ReactNode;
}> = ({
  x,
  y,
  w,
  h,
  color,
  seed,
  rot = 0,
  amp = 7,
  rimWidth = 10,
  rimColor = CREAM,
  pts = box(w, h),
  face,
  shadow = true,
  children,
}) => {
  const ptsKey = pts ? `${pts.length}:${pts[0]?.[0] ?? 0},${pts[0]?.[1] ?? 0}:${pts[pts.length - 1]?.[0] ?? 0}` : 'box';
  const {rimClip, faceClip} = React.useMemo(() => {
    const basePts = pts ?? box(w, h);
    const cx = basePts.reduce((s, p) => s + p[0], 0) / Math.max(1, basePts.length);
    const cy = basePts.reduce((s, p) => s + p[1], 0) / Math.max(1, basePts.length);
    const rimPts =
      rimWidth > 0
        ? basePts.map(([px, py]): Pt => {
            const dx = px - cx;
            const dy = py - cy;
            const dist = Math.hypot(dx, dy) || 1;
            return [px + (dx / dist) * rimWidth + RIM_PAD, py + (dy / dist) * rimWidth + RIM_PAD];
          })
        : null;
    const shiftedPts = basePts.map(([px, py]): Pt => [px + RIM_PAD, py + RIM_PAD]);
    return {
      rimClip: rimPts ? clip(roughen(rimPts, seed + 'r', amp)) : '',
      faceClip: clip(roughen(shiftedPts, seed, amp)),
    };
  }, [w, h, seed, amp, rimWidth, ptsKey]);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: rot ? `rotate(${rot}deg)` : undefined,
        filter: shadow ? SHADOW : undefined,
      }}
    >
      {rimWidth > 0 && (
        <div
          style={{
            position: 'absolute',
            left: -RIM_PAD,
            top: -RIM_PAD,
            width: w + RIM_PAD * 2,
            height: h + RIM_PAD * 2,
            ...tex(rimColor),
            clipPath: rimClip,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: -RIM_PAD,
          top: -RIM_PAD,
          width: w + RIM_PAD * 2,
          height: h + RIM_PAD * 2,
          ...(face ?? tex(color)),
          clipPath: faceClip,
        }}
      >
        <div style={{position: 'absolute', left: RIM_PAD, top: RIM_PAD, width: w, height: h}}>{children}</div>
      </div>
    </div>
  );
};

/** Translucent pastel/striped/dotted washi masking tape strip with torn ends. */
export const WashiTape: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  color?: string;
  rot?: number;
  seed?: string;
  pattern?: 'stripes' | 'dots' | 'solid';
}> = ({x, y, w = 220, h = 58, color = '#f7c548', rot = -12, seed = 'tape', pattern = 'stripes'}) => {
  const pts: Pt[] = [
    [6, 0],
    [w - 6, 0],
    [w, h * 0.25],
    [w - 8, h * 0.52],
    [w, h * 0.8],
    [w - 6, h],
    [6, h],
    [0, h * 0.75],
    [8, h * 0.45],
    [0, h * 0.2],
  ];
  const overlay =
    pattern === 'stripes'
      ? 'repeating-linear-gradient(45deg, rgba(255,255,255,.35) 0 8px, transparent 8px 18px)'
      : pattern === 'dots'
      ? 'radial-gradient(rgba(255,255,255,.55) 3px, transparent 3.5px)'
      : 'none';
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `rotate(${rot}deg)`,
        opacity: 0.84,
        filter: 'drop-shadow(2px 4px 3px rgba(25,20,45,.2))',
      }}
    >
      <div
        style={{
          ...fill,
          backgroundColor: color,
          backgroundImage: overlay === 'none' ? `url(${grain()})` : `${overlay}, url(${grain()})`,
          backgroundSize: pattern === 'dots' ? '18px 18px, 320px 320px' : 'auto, 320px 320px',
          backgroundBlendMode: overlay === 'none' ? 'multiply' : 'normal, multiply',
          clipPath: clip(roughen(pts, seed, 3, 18)),
        }}
      />
    </div>
  );
};

export const Wave: React.FC<{y: number; color: string; seed: string; dx?: number; amp?: number}> = ({
  y,
  color,
  seed,
  dx = 0,
  amp = 28,
}) => {
  const width = W + 1400;
  const h = H - y + 120;
  const period = 2 * Math.PI * 55;
  const gap = period / 12; // repeats every 12 points so the drift loops cleanly
  const safeShift = ((dx % period) + period) % period;
  const edge = (s: string, lift: number) =>
    clip([
      ...Array.from({length: Math.ceil(width / gap) + 1}, (_, i): Pt => [
        i * gap,
        55 + amp * Math.sin((i * gap) / 55 + rnd(seed) * 6) + jit(s, i % 12, 7) - lift,
      ]),
      [width, h],
      [0, h],
    ]);
  return (
    <div style={{position: 'absolute', left: -700 + safeShift, top: y - 55, width, height: h, filter: SHADOW}}>
      <div style={{...fill, ...tex(CREAM), clipPath: edge(seed + 'e', 12)}} />
      <div style={{...fill, ...tex(color), clipPath: edge(seed, 0)}} />
    </div>
  );
};

/** Small cut scraps. `spread` pushes them out from the centre. */
export const Scraps: React.FC<{
  seed: string;
  n: number;
  x?: number;
  y?: number;
  rx?: number;
  ry?: number;
  size?: number;
  rise?: number;
  spread?: number;
  colors?: string[];
}> = ({
  seed,
  n,
  x = W / 2,
  y = H / 2,
  rx = W / 2,
  ry = H / 2,
  size = 22,
  rise = 0,
  spread = 1,
  colors = ['#fff6dc', '#f7c548', '#ffffff', '#ef7b61', '#8fd0b5'],
}) => (
  <svg width={W} height={H} style={{...fill, overflow: 'visible', filter: SHADOW}}>
    {Array.from({length: n}, (_, i) => {
      const px = x + (rnd(`${seed}x${i}`) - 0.5) * 2 * rx * spread;
      const raw = y + (rnd(`${seed}y${i}`) - 0.5) * 2 * ry * spread - rise * (0.6 + rnd(`${seed}s${i}`));
      const py = rise ? ((raw % H) + H) % H : raw;
      const s = size * (0.5 + rnd(`${seed}z${i}`));
      return (
        <polygon
          key={i}
          fill={colors[i % colors.length]}
          transform={`translate(${px} ${py}) rotate(${rnd(`${seed}a${i}`) * 360 + rise})`}
          points={`0,${-s} ${s * 0.8},${s * 0.5} ${-s * 0.7},${s * 0.6}`}
        />
      );
    })}
  </svg>
);

/**
 * Shared SVG filter definitions rendered once at root of every stage.
 * Provides authentic hand-cut scissor paper rim and crisp dilated sticker border for `Me`.
 */
export const CraftFilters: React.FC = React.memo(() => (
  <svg width={0} height={0} style={{position: 'absolute', pointerEvents: 'none'}}>
    <defs>
      <filter id="craft-sticker-scissor" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
        <feMorphology in="SourceAlpha" operator="dilate" radius="9" result="dilated" />
        <feTurbulence type="fractalNoise" baseFrequency="0.038" numOctaves="2" seed="11" result="noise" />
        <feDisplacementMap in="dilated" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" result="roughRim" />
        <feFlood floodColor="#fffdf7" result="paperColor" />
        <feComposite in="paperColor" in2="roughRim" operator="in" result="rim" />
        <feDropShadow in="rim" dx="7" dy="12" stdDeviation="6" floodColor="#19142d" floodOpacity="0.34" result="rimShadow" />
        <feMerge>
          <feMergeNode in="rimShadow" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="craft-sticker-clean" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
        <feMorphology in="SourceAlpha" operator="dilate" radius="8" result="dilated" />
        <feFlood floodColor="#fffdf7" result="paperColor" />
        <feComposite in="paperColor" in2="dilated" operator="in" result="rim" />
        <feDropShadow in="rim" dx="7" dy="12" stdDeviation="6" floodColor="#19142d" floodOpacity="0.34" result="rimShadow" />
        <feMerge>
          <feMergeNode in="rimShadow" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  </svg>
));

/** Clip-on cut-paper accessory rendered proportionally on top of `Me`. */
const AccessoryOverlay: React.FC<{kind: PropAccessory; size: number}> = ({kind, size}) => {
  if (kind === 'none') return null;
  if (kind === 'crown') {
    const w = size * 0.44;
    const h = size * 0.28;
    return (
      <svg
        width={w}
        height={h}
        viewBox="0 0 180 115"
        style={{
          position: 'absolute',
          left: (size - w) / 2,
          top: -h * 0.42,
          transform: 'rotate(-7deg)',
          overflow: 'visible',
          filter: 'drop-shadow(3px 5px 4px rgba(25,20,45,.32))',
          pointerEvents: 'none',
        }}
      >
        <polygon
          points="14,102 6,24 56,56 90,8 124,56 174,24 166,102"
          fill="#f7c548"
          stroke="#fffdf7"
          strokeWidth={11}
          strokeLinejoin="round"
        />
        <circle cx={90} cy={12} r={10} fill="#ec7058" />
        <circle cx={10} cy={26} r={8} fill="#5fd0c5" />
        <circle cx={170} cy={26} r={8} fill="#5fd0c5" />
        <rect x={20} y={82} width={140} height={15} rx={4} fill="#ec7058" />
      </svg>
    );
  }
  if (kind === 'partyhat') {
    const w = size * 0.42;
    const h = size * 0.46;
    return (
      <svg
        width={w}
        height={h}
        viewBox="0 0 160 180"
        style={{
          position: 'absolute',
          left: (size - w) / 2 + size * 0.04,
          top: -h * 0.52,
          transform: 'rotate(10deg)',
          overflow: 'visible',
          filter: 'drop-shadow(3px 5px 4px rgba(25,20,45,.32))',
          pointerEvents: 'none',
        }}
      >
        <polygon points="80,18 148,168 12,168" fill="#ec7058" stroke="#fffdf7" strokeWidth={11} strokeLinejoin="round" />
        <polygon points="55,74 105,74 118,104 42,104" fill="#f7c548" />
        <polygon points="30,132 130,132 142,158 18,158" fill="#5fd0c5" />
        <circle cx={80} cy={16} r={18} fill="#fff3b0" stroke="#fffdf7" strokeWidth={6} />
      </svg>
    );
  }
  if (kind === 'glasses') {
    const w = size * 0.56;
    const h = size * 0.22;
    return (
      <svg
        width={w}
        height={h}
        viewBox="0 0 220 84"
        style={{
          position: 'absolute',
          left: (size - w) / 2,
          top: size * 0.26,
          overflow: 'visible',
          filter: 'drop-shadow(3px 5px 4px rgba(25,20,45,.32))',
          pointerEvents: 'none',
        }}
      >
        <g stroke="#fffdf7" strokeWidth={11} strokeLinejoin="round">
          <rect x={10} y={14} width={84} height={54} rx={16} fill="#212432" />
          <rect x={126} y={14} width={84} height={54} rx={16} fill="#212432" />
          <line x1={94} y1={34} x2={126} y2={34} stroke="#ec7058" strokeWidth={12} />
        </g>
        <rect x={14} y={18} width={76} height={46} rx={12} fill="#212432" stroke="#ec7058" strokeWidth={6} />
        <rect x={130} y={18} width={76} height={46} rx={12} fill="#212432" stroke="#ec7058" strokeWidth={6} />
        <line x1={26} y1={28} x2={46} y2={52} stroke="rgba(255,255,255,0.45)" strokeWidth={7} strokeLinecap="round" />
        <line x1={142} y1={28} x2={162} y2={52} stroke="rgba(255,255,255,0.45)" strokeWidth={7} strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'bow') {
    const w = size * 0.44;
    const h = size * 0.26;
    return (
      <svg
        width={w}
        height={h}
        viewBox="0 0 180 104"
        style={{
          position: 'absolute',
          left: (size - w) / 2 + size * 0.06,
          top: -h * 0.25,
          transform: 'rotate(12deg)',
          overflow: 'visible',
          filter: 'drop-shadow(3px 5px 4px rgba(25,20,45,.30))',
          pointerEvents: 'none',
        }}
      >
        <g stroke="#fffdf7" strokeWidth={10} strokeLinejoin="round">
          <polygon points="90,52 16,14 8,86" fill="#ff6b9d" />
          <polygon points="90,52 164,14 172,86" fill="#ff6b9d" />
          <circle cx={90} cy={52} r={22} fill="#ffd166" />
        </g>
        <circle cx={42} cy={46} r={6} fill="#fffdf7" />
        <circle cx={138} cy={46} r={6} fill="#fffdf7" />
      </svg>
    );
  }
  // halo
  const w = size * 0.50;
  const h = size * 0.18;
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 200 72"
      style={{
        position: 'absolute',
        left: (size - w) / 2,
        top: -h * 0.68,
        overflow: 'visible',
        filter: 'drop-shadow(0px 4px 8px rgba(247,197,72,0.55))',
        pointerEvents: 'none',
      }}
    >
      <ellipse cx={100} cy={36} rx={84} ry={22} fill="none" stroke="#fffdf7" strokeWidth={18} />
      <ellipse cx={100} cy={36} rx={84} ry={22} fill="none" stroke="#f7c548" strokeWidth={10} />
    </svg>
  );
};

/** Hand-cut geometric sticker clipPath helpers for Heart, Star, Circle, and Postage Stamp shapes. */
const shapeClip = (shape: 'heart' | 'star' | 'circle' | 'stamp', s: number): {outer: string; inner: string} => {
  if (shape === 'circle') {
    return {
      outer: clip(roughen(circle(s / 2, 26), 'shC', 5)),
      inner: clip(roughen(circle(s / 2 - 14, 26).map(([x, y]): Pt => [x + 14, y + 14]), 'shCi', 4)),
    };
  }
  if (shape === 'star') {
    const outerPts = star(s / 2, s * 0.37, 10);
    const innerPts = star(s / 2 - 14, s * 0.33, 10).map(([x, y]): Pt => [x + 14, y + 14]);
    return {outer: clip(outerPts), inner: clip(innerPts)};
  }
  if (shape === 'stamp') {
    const teeth = 11;
    const makeStamp = (pad: number): Pt[] => {
      const a = pad;
      const b = s - pad;
      const step = (b - a) / teeth;
      const d = 10;
      const pts: Pt[] = [];
      for (let i = 0; i < teeth; i++) {
        pts.push([a + i * step, a], [a + (i + 0.5) * step, a + d]);
      }
      for (let i = 0; i < teeth; i++) {
        pts.push([b, a + i * step], [b - d, a + (i + 0.5) * step]);
      }
      for (let i = 0; i < teeth; i++) {
        pts.push([b - i * step, b], [b - (i + 0.5) * step, b - d]);
      }
      for (let i = 0; i < teeth; i++) {
        pts.push([a, b - i * step], [a + d, b - (i + 0.5) * step]);
      }
      return pts;
    };
    return {
      outer: clip(makeStamp(2)),
      inner: clip([[24, 24], [s - 24, 24], [s - 24, s - 24], [24, s - 24]]),
    };
  }
  // heart polygon
  const heartPts = (scale: number): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i < 32; i++) {
      const t = (i / 32) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([s / 2 + hx * (s / 35) * scale, s * 0.47 + hy * (s / 35) * scale]);
    }
    return pts;
  };
  return {outer: clip(heartPts(1.0)), inner: clip(heartPts(0.88))};
};

export const Me: React.FC<{
  x: number;
  y: number;
  size?: number;
  rot?: number;
  sx?: number;
  sy?: number;
  pose?: PoseName;
  src?: string;
  slot?: number;
  hideAccessory?: boolean;
}> = ({x, y, size = 520, rot = 0, sx = 1, sy = 1, pose, src, slot, hideAccessory = false}) => {
  const cfg = useCollage();
  const contextSlot = usePhotoSlot();
  const pal = usePalette();
  const file = src ?? resolvePoseFile(cfg, pose, slot ?? contextSlot);
  const imgSrc =
    file.startsWith('http://') ||
    file.startsWith('https://') ||
    file.startsWith('data:') ||
    file.startsWith('blob:') ||
    file.startsWith('/')
      ? file
      : staticFile(file);

  // Geometric paper sticker shapes (Heart, Star, Torn Circle, Postage Stamp)
  if (cfg.cutoutShape && cfg.cutoutShape !== 'scissor') {
    const shape = cfg.cutoutShape;
    const {outer, inner} = React.useMemo(() => shapeClip(shape, size), [shape, size]);
    const backingCol = shape === 'heart' ? '#ffd1dc' : shape === 'star' ? pal.sun : pal.skySoft;
    return (
      <div
        style={{
          position: 'absolute',
          left: x - size / 2,
          top: y - size / 2,
          width: size,
          height: size,
          transform: `rotate(${rot}deg) scale(${sx}, ${sy})`,
          filter: 'drop-shadow(7px 12px 7px rgba(20,15,40,.34))',
        }}
      >
        <div style={{position: 'absolute', inset: 0, ...tex(CREAM), clipPath: outer}} />
        <div style={{position: 'absolute', inset: 0, ...tex(backingCol), clipPath: inner, overflow: 'hidden'}}>
          <Img
            src={imgSrc}
            style={{width: '90%', height: '90%', margin: '5%', objectFit: 'contain'}}
          />
        </div>
        {!hideAccessory && <AccessoryOverlay kind={cfg.propAccessory} size={size} />}
      </div>
    );
  }

  // Classic AI hand-cut scissor rim
  const filterUrl =
    cfg.stickerStyle === 'scissor'
      ? 'url(#craft-sticker-scissor)'
      : cfg.stickerStyle === 'clean'
      ? 'url(#craft-sticker-clean)'
      : 'drop-shadow(7px 12px 7px rgba(20,15,40,.34))';
  const pad = Math.max(22, Math.round(size * 0.055));
  const boxSize = size + pad * 2;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - boxSize / 2,
        top: y - boxSize / 2,
        width: boxSize,
        height: boxSize,
        transform: `rotate(${rot}deg) scale(${sx}, ${sy})`,
      }}
    >
      <div style={{width: '100%', height: '100%', padding: pad, boxSizing: 'border-box', filter: filterUrl}}>
        <Img src={imgSrc} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </div>
      {!hideAccessory && (
        <div style={{position: 'absolute', left: pad, top: pad, width: size, height: size, pointerEvents: 'none'}}>
          <AccessoryOverlay kind={cfg.propAccessory} size={size} />
        </div>
      )}
    </div>
  );
};

/** Cut-paper hand. (x, y) is where thumb and index finger pinch. */
export const Fingers: React.FC<{x: number; y: number; rot?: number; flip?: boolean; cuffColor?: string}> = ({
  x,
  y,
  rot = 0,
  flip = false,
  cuffColor = '#e8735a',
}) => (
  <svg width={W} height={H} style={{...fill, overflow: 'visible', filter: SHADOW}}>
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1) rotate(${rot})`}>
      {(
        [
          [['M150,-5 Q260,-40 470,-20', 88]],
          [['M175,62 Q290,50 470,60', 88]],
          [['M460,10 L860,30', 210]],
          [['M40,-48 Q200,-165 470,-70', 96]],
          [['M40,58 Q190,195 460,110', 118]],
        ] as [string, number][][]
      ).map(([[d, sw]], i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={d} stroke={CREAM} strokeWidth={sw + 18} />
          <path d={d} stroke={i < 2 ? '#dd9c7a' : '#eab08c'} strokeWidth={sw} />
        </g>
      ))}
      <ellipse cx={55} cy={-70} rx={36} ry={21} transform="rotate(-36 55 -70)" fill="#f8d3c8" />
      <ellipse cx={58} cy={86} rx={42} ry={25} transform="rotate(38 58 86)" fill="#f8d3c8" />
      <path d="M250,-140 q20,30 5,65 M240,120 q25,25 15,60" stroke="#c98a68" strokeWidth={6} fill="none" />
      <polygon
        points={svgPts(roughen([[600, -120], [1500, -100], [1500, 190], [610, 165]], 'cuff', 9))}
        fill={cuffColor}
      />
    </g>
  </svg>
);

/** Subtle overhead tabletop craft lamp pool + soft vignette + stop-motion exposure micro-flicker. */
export const DeskLighting: React.FC = () => {
  const cfg = useCollage();
  const f = useStep();
  if (!cfg.craftLighting) return null;
  const flicker = 1 + jit('lampFlicker', f, 0.018);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* Warm overhead lamp glow */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 75% 58% at 50% 34%, rgba(255,248,230,0.13) 0%, rgba(255,245,220,0.02) 55%, rgba(20,16,38,0.22) 100%)',
          opacity: flicker,
        }}
      />
      {/* Subtle desk-lamp exposure pulse */}
      <AbsoluteFill
        style={{
          backgroundColor: jit('exp', f, 1) > 0 ? 'rgba(255,250,235,0.022)' : 'rgba(20,15,35,0.018)',
        }}
      />
    </AbsoluteFill>
  );
};

/** Micro tabletop camera shake triggered on impact frames (thud, boom, stamp). */
export const Shake: React.FC<{impacts: number[]; amp?: number; children: React.ReactNode}> = ({
  impacts,
  amp = 14,
  children,
}) => {
  const cfg = useCollage();
  const f = useStep();
  let dx = 0;
  let dy = 0;
  let dr = 0;
  if (cfg.cameraShake) {
    for (const imp of impacts) {
      const dt = f - imp;
      if (dt >= 0 && dt <= 9) {
        const decay = 1 - dt / 10;
        dx += jit(`skx${imp}`, f, amp * decay);
        dy += jit(`sky${imp}`, f, amp * decay);
        dr += jit(`skr${imp}`, f, 0.9 * decay);
      }
    }
  }
  return (
    <AbsoluteFill style={{transform: dx || dy || dr ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${dr.toFixed(2)}deg)` : undefined}}>
      {children}
    </AbsoluteFill>
  );
};

/**
 * Co-located Foley SFX player that automatically unmounts right after the clip ends
 * (preventing @remotion/player's shared <audio> pool from overflowing!).
 */
const SFX_DURATIONS: Record<string, number> = {
  rocket: 38,
  fanfare: 28,
  jingle: 26,
  crackle: 24,
  cheer: 24,
  sparkle: 24,
  whoosh: 22,
  whoosh_2: 20,
  splash: 20,
  splash_2: 18,
  zip: 20,
  boom: 20,
  spin: 20,
  steam: 20,
  powerup: 18,
  rustle: 18,
  rustle_2: 18,
  rustle_3: 20,
  tear: 18,
  shutter: 16,
  tape: 15,
  boing: 15,
  coin: 14,
  pow: 12,
  thud: 12,
  stamp: 10,
  snip: 10,
  pop: 8,
  pop_2: 8,
  pop_3: 8,
  paper_click: 6,
};

const ASMR_REMAP: Record<string, string> = {
  boom: 'rustle_2',
  pow: 'tear',
  cheer: 'rustle_3',
  fanfare: 'sparkle',
  rocket: 'whoosh',
  boing: 'tape',
  coin: 'snip',
  powerup: 'rustle',
  thud: 'rustle',
  stamp: 'tape',
};

export interface ExportSfxCue {
  url: string;
  startFrame: number;
  volume: number;
  rate: number;
  durationInFrames: number;
}

export interface ExportBgmCue {
  url: string;
  startFromSec: number;
  volume: number;
  seamless: boolean;
  loop: boolean;
}

export interface ExportVoiceCue {
  url: string;
  volume: number;
}

export interface AudioExportCollector {
  currentGlobalFrame: number;
  sfx: Map<string, ExportSfxCue>;
  bgm: ExportBgmCue | null;
  voice: ExportVoiceCue | null;
}

let activeAudioCollector: AudioExportCollector | null = null;

export const setAudioExportCollector = (collector: AudioExportCollector | null) => {
  activeAudioCollector = collector;
};

export const Sfx: React.FC<{
  name: string;
  from?: number;
  volume?: number;
  rate?: number;
  durationInFrames?: number;
}> = ({name, from = 0, volume = 0.85, rate = 1, durationInFrames}) => {
  const cfg = useCollage();
  const localFrame = useCurrentFrame();
  if (cfg.sfxMode === 'off') return null;

  let actualName = name;
  let volMult = 1;
  let actualRate = rate;
  if (cfg.sfxMode === 'asmr') {
    actualName = ASMR_REMAP[name] ?? name;
    volMult = 0.55;
  } else if (cfg.sfxMode === 'cartoon') {
    actualRate = rate * 1.14;
    volMult = 1.08;
  }

  const v = Math.max(0, Math.min(2, volume * cfg.sfxVolume * volMult));
  if (v <= 0.001) return null;
  const dur = durationInFrames ?? SFX_DURATIONS[actualName] ?? 24;
  const src = staticFile(`sfx/${actualName}.wav`);

  if (activeAudioCollector) {
    const sequenceOrigin = activeAudioCollector.currentGlobalFrame - localFrame;
    const startFrame = Math.max(0, sequenceOrigin + from);
    const key = `${startFrame}|${src}|${actualRate.toFixed(3)}|${v.toFixed(3)}`;
    if (!activeAudioCollector.sfx.has(key)) {
      activeAudioCollector.sfx.set(key, {
        url: src,
        startFrame,
        volume: v,
        rate: actualRate,
        durationInFrames: dur,
      });
    }
  }

  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <Audio src={src} volume={v} playbackRate={actualRate} pauseWhenBuffering={false} />
    </Sequence>
  );
};

/**
 * Looping background music bed + optional recorded voiceover track.
 * Supports built-in tracks, user-uploaded customAudio with startFrom trim, and auto-ducking under voiceAudio.
 */
export const Bgm: React.FC<{track?: BgmTrack; seamless?: boolean}> = ({track, seamless = false}) => {
  const cfg = useCollage();
  const {durationInFrames, fps} = useVideoConfig();
  const custom = (cfg.customAudio ?? '').trim();
  const voice = (cfg.voiceAudio ?? '').trim();
  const chosen = track ?? cfg.bgmTrack;
  const hasBgm = Boolean(custom || (chosen && chosen !== 'none')) && cfg.bgmVolume > 0.001;
  const duckMult = voice ? 0.55 : 1;
  const base = (custom ? Math.min(1, cfg.bgmVolume * 1.55) : cfg.bgmVolume) * duckMult;

  const resolveMediaUrl = (u: string) =>
    u.startsWith('http://') ||
    u.startsWith('https://') ||
    u.startsWith('/') ||
    u.startsWith('data:') ||
    u.startsWith('blob:')
      ? u
      : staticFile(u);

  const bgmSrc = custom ? resolveMediaUrl(custom) : staticFile(`sfx/${chosen}.wav`);
  const startFromFrames = custom && cfg.audioStartSec > 0 ? Math.round(cfg.audioStartSec * fps) : undefined;

  if (activeAudioCollector) {
    if (hasBgm) {
      activeAudioCollector.bgm = {
        url: bgmSrc,
        startFromSec: custom && cfg.audioStartSec > 0 ? cfg.audioStartSec : 0,
        volume: base,
        seamless,
        loop: !startFromFrames,
      };
    }
    if (voice) {
      activeAudioCollector.voice = {
        url: resolveMediaUrl(voice),
        volume: 1,
      };
    }
  }

  return (
    <>
      {hasBgm && (
        <Audio
          src={bgmSrc}
          loop={!startFromFrames}
          startFrom={startFromFrames}
          pauseWhenBuffering={false}
          volume={(f) => {
            if (seamless) return base;
            const fadeIn = Math.min(1, f / 12);
            const fadeOut = Math.min(1, Math.max(0, (durationInFrames - f) / 18));
            return base * fadeIn * fadeOut;
          }}
        />
      )}
      {voice && (
        <Audio src={resolveMediaUrl(voice)} volume={1} pauseWhenBuffering={false} />
      )}
    </>
  );
};

/**
 * Multi-aspect-ratio stage wrapper:
 * - 9:16 (1080x1920): full-bleed native canvas.
 * - 1:1 (1080x1080) & 16:9 (1920x1080): presents the live animated collage pinned with washi tape
 *   onto a textured artisan green cutting-mat craft desk, with an optional torn-paper title card on 16:9!
 */
const DeskCraftStage: React.FC<{
  children: React.ReactNode;
  sidePanel?: React.ReactNode;
  bgColor: string;
  width: number;
  height: number;
}> = ({children, sidePanel, bgColor, width, height}) => {
  const palette = usePalette();
  const f = useStep();

  const isWide = width > height;
  const scale = isWide ? (height - 90) / H : (height - 70) / H;
  const cardW = W * scale;
  const cardH = H * scale;
  const cardLeft = isWide ? (sidePanel ? width * 0.65 - cardW / 2 : (width - cardW) / 2) : (width - cardW) / 2;
  const cardTop = (height - cardH) / 2;
  const tilt = isWide ? -1.1 + jit('deskTilt', f, 0.25) : jit('deskTilt', f, 0.25);

  return (
    <AbsoluteFill data-craft-stage="true" style={{...cuttingMat(palette.desk), overflow: 'hidden'}}>
      <CraftFilters />
      {/* Ambient cut-paper scraps scattered on the craft desk */}
      <svg width={width} height={height} style={{position: 'absolute', inset: 0, pointerEvents: 'none', filter: SOFT_SHADOW}}>
        {Array.from({length: isWide ? 28 : 18}, (_, i) => {
          const sx = rnd(`dskx${i}`) * width;
          const sy = rnd(`dsky${i}`) * height;
          const sz = 14 + rnd(`dsks${i}`) * 18;
          const col = [palette.sun, palette.accent1, palette.accent2, palette.cream, palette.accent4][i % 5];
          return (
            <polygon
              key={i}
              fill={col}
              transform={`translate(${sx} ${sy}) rotate(${rnd(`dska${i}`) * 360})`}
              points={`0,${-sz} ${sz * 0.8},${sz * 0.5} ${-sz * 0.7},${sz * 0.6}`}
            />
          );
        })}
      </svg>

      {/* Optional left craft-desk title card on 16:9 */}
      {isWide && sidePanel && (
        <div style={{position: 'absolute', left: 70, top: 0, width: width * 0.42, height}}>{sidePanel}</div>
      )}

      {/* Taped scrapbook collage sheet */}
      <div
        style={{
          position: 'absolute',
          left: cardLeft,
          top: cardTop,
          width: cardW,
          height: cardH,
          transform: `rotate(${tilt}deg)`,
          filter: 'drop-shadow(10px 18px 18px rgba(10,12,24,0.45))',
        }}
      >
        <div style={{position: 'absolute', inset: -14, ...tex(CREAM), borderRadius: 4}} />
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: bgColor}}>
          <div style={{width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left'}}>
            {children}
            <DeskLighting />
          </div>
        </div>
        <WashiTape x={24} y={-4} w={150} h={42} color={palette.accent2} rot={-32} seed="stageT1" pattern="stripes" />
        <WashiTape x={cardW - 24} y={-4} w={150} h={42} color={palette.accent1} rot={28} seed="stageT2" pattern="dots" />
        <WashiTape x={cardW - 18} y={cardH + 4} w={135} h={38} color={palette.accent4} rot={-26} seed="stageT3" pattern="stripes" />
      </div>
    </AbsoluteFill>
  );
};

export const CraftStage: React.FC<{
  children: React.ReactNode;
  sidePanel?: React.ReactNode;
  bgColor?: string;
}> = ({children, sidePanel, bgColor = '#f3ead3'}) => {
  const {width, height} = useVideoConfig();

  // Native 9:16 vertical — avoids subscribing CraftStage to useCurrentFrame!
  if (width === W && height === H) {
    return (
      <AbsoluteFill data-craft-stage="true" style={{backgroundColor: bgColor, overflow: 'hidden'}}>
        <CraftFilters />
        {children}
        <DeskLighting />
      </AbsoluteFill>
    );
  }

  return (
    <DeskCraftStage sidePanel={sidePanel} bgColor={bgColor} width={width} height={height}>
      {children}
    </DeskCraftStage>
  );
};
