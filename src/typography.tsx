import React from 'react';
import {CREAM, jit, Paper, type Pt, roughen, SHADOW, star, stepIdx, svgPts, useStep, W} from './paper';

/**
 * Full bold cut-paper glyph set on a 100 x 150 grid.
 * Outer paths + optional inner counter-holes rendered via SVG fillRule="evenodd",
 * matching the iconic chunky construction-paper aesthetic of NewYearBurst.
 */
const GLYPHS: Record<string, Pt[][]> = {
  // Digits 0-9
  '0': [
    [[0, 0], [100, 0], [100, 150], [0, 150]],
    [[30, 30], [70, 30], [70, 120], [30, 120]],
  ],
  '1': [[[26, 0], [72, 0], [72, 120], [98, 120], [98, 150], [6, 150], [6, 120], [38, 120], [38, 34], [12, 48], [6, 22]]],
  '2': [[[0, 0], [100, 0], [100, 91], [32, 91], [32, 118], [100, 118], [100, 150], [0, 150], [0, 59], [68, 59], [68, 32], [0, 32]]],
  '3': [[[0, 0], [100, 0], [100, 150], [0, 150], [0, 118], [68, 118], [68, 90], [20, 90], [20, 60], [68, 60], [68, 32], [0, 32]]],
  '4': [[[0, 0], [32, 0], [32, 62], [68, 62], [68, 0], [100, 0], [100, 150], [68, 150], [68, 94], [0, 94]]],
  '5': [[[0, 0], [100, 0], [100, 32], [32, 32], [32, 59], [100, 59], [100, 150], [0, 150], [0, 118], [68, 118], [68, 91], [0, 91]]],
  '6': [
    [[0, 0], [100, 0], [100, 32], [32, 32], [32, 59], [100, 59], [100, 150], [0, 150]],
    [[32, 91], [68, 91], [68, 118], [32, 118]],
  ],
  '7': [[[0, 0], [100, 0], [100, 34], [64, 150], [24, 150], [66, 32], [0, 32]]],
  '8': [
    [[0, 0], [100, 0], [100, 150], [0, 150]],
    [[30, 28], [70, 28], [70, 60], [30, 60]],
    [[30, 90], [70, 90], [70, 122], [30, 122]],
  ],
  '9': [
    [[0, 0], [100, 0], [100, 150], [0, 150], [0, 118], [68, 118], [68, 91], [0, 91]],
    [[32, 30], [68, 30], [68, 60], [32, 60]],
  ],

  // Letters A-Z
  A: [
    [[26, 0], [74, 0], [100, 150], [68, 150], [62, 112], [38, 112], [32, 150], [0, 150]],
    [[42, 42], [58, 42], [60, 82], [40, 82]],
  ],
  B: [
    [[0, 0], [88, 0], [100, 26], [100, 62], [86, 74], [100, 88], [100, 126], [88, 150], [0, 150]],
    [[32, 28], [66, 28], [66, 60], [32, 60]],
    [[32, 90], [68, 90], [68, 122], [32, 122]],
  ],
  C: [[[0, 0], [100, 0], [100, 34], [32, 34], [32, 116], [100, 116], [100, 150], [0, 150]]],
  D: [
    [[0, 0], [76, 0], [100, 32], [100, 118], [76, 150], [0, 150]],
    [[32, 32], [66, 32], [68, 118], [32, 118]],
  ],
  E: [[[0, 0], [100, 0], [100, 32], [32, 32], [32, 60], [86, 60], [86, 90], [32, 90], [32, 118], [100, 118], [100, 150], [0, 150]]],
  F: [[[0, 0], [100, 0], [100, 32], [32, 32], [32, 62], [88, 62], [88, 94], [32, 94], [32, 150], [0, 150]]],
  G: [[[0, 0], [100, 0], [100, 32], [32, 32], [32, 118], [68, 118], [68, 94], [46, 94], [46, 64], [100, 64], [100, 150], [0, 150]]],
  H: [[[0, 0], [32, 0], [32, 58], [68, 58], [68, 0], [100, 0], [100, 150], [68, 150], [68, 90], [32, 90], [32, 150], [0, 150]]],
  I: [[[10, 0], [90, 0], [90, 32], [66, 32], [66, 118], [90, 118], [90, 150], [10, 150], [10, 118], [34, 118], [34, 32], [10, 32]]],
  J: [[[32, 0], [100, 0], [100, 150], [0, 150], [0, 96], [32, 96], [32, 118], [68, 118], [68, 32], [32, 32]]],
  K: [[[0, 0], [32, 0], [32, 58], [66, 0], [100, 0], [62, 72], [100, 150], [64, 150], [32, 86], [32, 150], [0, 150]]],
  L: [[[0, 0], [34, 0], [34, 116], [100, 116], [100, 150], [0, 150]]],
  M: [[[0, 0], [32, 0], [50, 56], [68, 0], [100, 0], [100, 150], [70, 150], [70, 64], [52, 112], [48, 112], [30, 64], [30, 150], [0, 150]]],
  N: [[[0, 0], [32, 0], [68, 86], [68, 0], [100, 0], [100, 150], [68, 150], [32, 64], [32, 150], [0, 150]]],
  O: [
    [[0, 0], [100, 0], [100, 150], [0, 150]],
    [[32, 32], [68, 32], [68, 118], [32, 118]],
  ],
  P: [
    [[0, 0], [100, 0], [100, 92], [32, 92], [32, 150], [0, 150]],
    [[32, 30], [68, 30], [68, 62], [32, 62]],
  ],
  Q: [
    [[0, 0], [100, 0], [100, 128], [112, 146], [88, 158], [74, 144], [0, 144]],
    [[32, 30], [68, 30], [68, 112], [32, 112]],
  ],
  R: [
    [[0, 0], [100, 0], [100, 88], [72, 94], [100, 150], [64, 150], [40, 94], [32, 94], [32, 150], [0, 150]],
    [[32, 28], [68, 28], [68, 62], [32, 62]],
  ],
  S: [[[0, 0], [100, 0], [100, 32], [32, 32], [32, 58], [100, 58], [100, 150], [0, 150], [0, 118], [68, 118], [68, 90], [0, 90]]],
  T: [[[0, 0], [100, 0], [100, 34], [66, 34], [66, 150], [34, 150], [34, 34], [0, 34]]],
  U: [[[0, 0], [32, 0], [32, 116], [68, 116], [68, 0], [100, 0], [100, 150], [0, 150]]],
  V: [[[0, 0], [34, 0], [50, 96], [66, 0], [100, 0], [70, 150], [30, 150]]],
  W: [[[0, 0], [28, 0], [38, 92], [50, 44], [62, 92], [72, 0], [100, 0], [82, 150], [56, 150], [50, 108], [44, 150], [18, 150]]],
  X: [[[0, 0], [34, 0], [50, 46], [66, 0], [100, 0], [68, 75], [100, 150], [66, 150], [50, 104], [34, 150], [0, 150], [32, 75]]],
  Y: [[[0, 0], [34, 0], [50, 56], [66, 0], [100, 0], [66, 92], [66, 150], [34, 150], [34, 92]]],
  Z: [[[0, 0], [100, 0], [100, 34], [42, 116], [100, 116], [100, 150], [0, 150], [0, 116], [58, 34], [0, 34]]],

  // Punctuation & symbols
  '!': [
    [[30, 0], [70, 0], [64, 98], [36, 98]],
    [[32, 114], [68, 114], [68, 150], [32, 150]],
  ],
  '?': [
    [[4, 0], [96, 0], [96, 78], [62, 90], [62, 104], [34, 104], [34, 68], [64, 58], [64, 32], [32, 32], [32, 48], [4, 48]],
    [[32, 116], [66, 116], [66, 150], [32, 150]],
  ],
  '.': [[[32, 114], [68, 114], [68, 150], [32, 150]]],
  ',': [[[36, 110], [70, 110], [58, 156], [28, 152]]],
  '-': [[[14, 60], [86, 60], [86, 92], [14, 92]]],
  '+': [[[34, 24], [66, 24], [66, 60], [96, 60], [96, 92], [66, 92], [66, 128], [34, 128], [34, 92], [4, 92], [4, 60], [34, 60]]],
  "'": [[[36, 0], [68, 0], [60, 48], [36, 48]]],
  ':': [
    [[34, 38], [66, 38], [66, 70], [34, 70]],
    [[34, 104], [66, 104], [66, 136], [34, 136]],
  ],
  '/': [[[64, 0], [94, 0], [36, 150], [6, 150]]],
  '&': [
    [[14, 0], [82, 0], [82, 56], [60, 74], [96, 114], [96, 150], [66, 150], [52, 134], [14, 150], [0, 122], [0, 82], [22, 64], [14, 48]],
    [[38, 22], [58, 22], [58, 46], [38, 46]],
    [[26, 92], [48, 92], [48, 122], [26, 122]],
  ],
  '*': [
    [[50, 10], [62, 48], [98, 48], [68, 74], [80, 114], [50, 90], [20, 114], [32, 74], [2, 48], [38, 48]],
  ],
  '#': [
    [
      [22, 0], [42, 0], [39, 38], [61, 38], [64, 0], [84, 0], [81, 38], [98, 38],
      [96, 60], [79, 60], [76, 90], [94, 90], [92, 112], [74, 112], [71, 150], [51, 150],
      [54, 112], [32, 112], [29, 150], [9, 150], [12, 112], [0, 112], [2, 90], [14, 90],
      [17, 60], [2, 60], [4, 38], [19, 38],
    ],
    [[37, 60], [59, 60], [56, 90], [34, 90]],
  ],
};

/** Single cut-paper glyph rendered as SVG `<g>` (compatible with existing Digit usage). */
export const CutGlyph: React.FC<{
  ch: string;
  x: number;
  y: number;
  s: number;
  color: string;
  rot?: number;
  rimColor?: string;
  seed?: string;
}> = ({ch, x, y, s, color, rot = 0, rimColor = CREAM, seed}) => {
  const key = ch.toUpperCase();
  const rings = GLYPHS[key];
  if (!rings) return null;
  const roughAmp = Math.max(1.8, Math.min(3.5, 2.8 * s));
  const seg = Math.max(12, Math.min(22, 18 * s));
  const d = rings
    .map((ring, i) => `M${svgPts(roughen(ring.map(([a, b]): Pt => [a * s, b * s]), `${seed ?? 'g'}${key}${x.toFixed(0)}${i}`, roughAmp, seg))}Z`)
    .join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} ${50 * s} ${75 * s})`}>
      <path d={d} fill={rimColor} fillRule="evenodd" stroke={rimColor} strokeWidth={Math.max(10, 14 * s)} strokeLinejoin="round" />
      <path d={d} fill={color} fillRule="evenodd" />
    </g>
  );
};

/**
 * Full cut-paper word / headline renderer.
 * Supports multi-line (`\n`), auto-fitting within `maxWidth`, ransom-note color cycling,
 * gentle stop-motion wiggle, and optional staggered pop-in animation.
 */
export const CutText: React.FC<{
  text: string;
  x?: number;
  y: number;
  scale?: number;
  maxWidth?: number;
  colors?: string[];
  rimColor?: string;
  align?: 'center' | 'left';
  jitter?: number;
  staggerFrom?: number;
  staggerStep?: number;
  dropIn?: boolean;
  bannerColor?: string;
  seed?: string;
}> = ({
  text,
  x = W / 2,
  y,
  scale = 0.85,
  maxWidth = 940,
  colors = ['#f7c548', '#ec7058', '#5fd0c5', '#f58fb6'],
  rimColor = CREAM,
  align = 'center',
  jitter = 2.4,
  staggerFrom,
  staggerStep = 3,
  dropIn = false,
  bannerColor,
  seed = 'txt',
}) => {
  const f = useStep();
  const lines = text
    .toUpperCase()
    .split('\n')
    .filter((l) => l.trim().length > 0);
  if (lines.length === 0) return null;

  const charAdvance = 118; // 100 width + 18 spacing in 100x150 space
  const spaceAdvance = 68;
  const lineWidthUnits = (line: string) =>
    [...line].reduce((acc, ch) => acc + (ch === ' ' ? spaceAdvance : charAdvance), 0) - 18;

  const widest = Math.max(...lines.map(lineWidthUnits), 1);
  const s = Math.min(scale, maxWidth / widest);
  const lineH = 182 * s;
  const totalH = lines.length * lineH;
  const bannerW = Math.min(maxWidth + 80, widest * s + 90);

  let globalCharIdx = 0;

  return (
    <>
      {bannerColor && (
        <Paper
          x={align === 'center' ? x - bannerW / 2 : x - 40}
          y={y - 32}
          w={bannerW}
          h={totalH + 34}
          color={bannerColor}
          seed={`${seed}ban`}
          rot={jit(`${seed}br`, f, 0.9)}
          amp={6}
        />
      )}
      <svg
        width={W}
        height={1920}
        style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none', filter: SHADOW}}
      >
        {lines.map((line, li) => {
          const wPx = lineWidthUnits(line) * s;
          let cursor = align === 'center' ? x - wPx / 2 : x;
          const ly = y + li * lineH;

          return [...line].map((ch, ci) => {
            if (ch === ' ') {
              cursor += spaceAdvance * s;
              return null;
            }
            const idx = globalCharIdx++;
            const cx = cursor;
            cursor += charAdvance * s;

            let dy = 0;
            let popScale = 1;
            if (staggerFrom !== undefined) {
              const k = stepIdx(f, staggerFrom + idx * staggerStep, 3);
              if (k < 0) return null;
              if (dropIn) {
                dy = [-380, 32, -16, 4][k] ?? 0;
              } else {
                popScale = [0.35, 1.18, 0.94, 1.03][k] ?? 1;
              }
            }
            const rot = jit(`${seed}${li}_${ci}`, f, jitter) + (ci % 2 === 0 ? -1.4 : 1.4);
            const col = colors[idx % colors.length];
            const px = cx + 50 * s;
            const py = ly + dy + 75 * s;

            return (
              <g key={`${li}-${ci}`} transform={`translate(${px} ${py}) scale(${popScale}) translate(${-px} ${-py})`}>
                <CutGlyph
                  ch={ch}
                  x={cx}
                  y={ly + dy}
                  s={s}
                  color={col}
                  rot={rot}
                  rimColor={rimColor}
                  seed={`${seed}${li}_${ci}`}
                />
              </g>
            );
          });
        })}
      </svg>
    </>
  );
};

/** Scalloped starburst paper sticker badge with bold cut-paper text inside. */
export const StickerBadge: React.FC<{
  text: string;
  x: number;
  y: number;
  r?: number;
  color?: string;
  textColor?: string;
  rot?: number;
  seed?: string;
}> = ({text, x, y, r = 135, color = '#e3493f', textColor = '#fffaf0', rot = -12, seed = 'badge'}) => {
  const f = useStep();
  const wRot = rot + jit(seed, f, 1.6);
  const lines = text.toUpperCase().split('\n').filter((l) => l.trim().length > 0);
  const widest = Math.max(
    1,
    ...lines.map((l) => [...l].reduce((acc, ch) => acc + (ch === ' ' ? 68 : 118), 0) - 18),
  );
  const s = Math.min(0.42, (r * 1.44) / widest);
  const blockH = lines.length * 182 * s - 32 * s;
  const textY = r - blockH / 2;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        transform: `rotate(${wRot}deg)`,
      }}
    >
      <Paper x={0} y={0} w={r * 2} h={r * 2} color={color} seed={seed} amp={3} pts={star(r, r * 0.82, 14)} />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <CutText
          text={text}
          x={r}
          y={textY}
          scale={0.42}
          maxWidth={r * 1.44}
          colors={[textColor]}
          rimColor={color}
          jitter={1.2}
          seed={`${seed}t`}
        />
      </div>
    </div>
  );
};

/** Hand-cut comic paper speech bubble with customizable cut-paper text. */
export const SpeechBubble: React.FC<{
  text: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  tailSide?: 'left' | 'right';
  color?: string;
  textColor?: string;
  seed?: string;
}> = ({text, x, y, w = 440, h = 180, tailSide = 'left', color = '#fffaf0', textColor = '#213252', seed = 'bub'}) => {
  const f = useStep();
  const tail: Pt[] =
    tailSide === 'left'
      ? [
          [w * 0.28, h],
          [w * 0.14, h + 58],
          [w * 0.42, h],
        ]
      : [
          [w * 0.58, h],
          [w * 0.86, h + 58],
          [w * 0.72, h],
        ];
  const pts: Pt[] = [
    [24, 0],
    [w - 24, 0],
    [w, 24],
    [w, h - 24],
    [w - 24, h],
    ...tail.reverse(),
    [24, h],
    [0, h - 24],
    [0, 24],
  ];
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + 65, transform: `rotate(${jit(seed, f, 1.5)}deg)`}}>
      <Paper x={0} y={0} w={w} h={h + 65} color={color} seed={seed} amp={5} pts={pts} />
      <CutText
        text={text}
        x={w / 2}
        y={h * 0.25}
        scale={0.46}
        maxWidth={w - 70}
        colors={[textColor]}
        rimColor={color}
        jitter={1.2}
        seed={`${seed}tx`}
      />
    </div>
  );
};
