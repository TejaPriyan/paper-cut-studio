import React from 'react';
import {AbsoluteFill} from 'remotion';
import {z} from 'zod';
import {baseCollageSchema, CollageProvider, DEFAULT_BASE_PROPS, usePalette} from './context';
import {
  at, circle, clip, CraftStage, CREAM, cycle, Fingers, H, jit, Me, Paper, type Pt, rnd, roughen,
  Scraps, Sfx, SHADOW, Shake, stepIdx, tex, useStep, W, Bgm,
} from './paper';
import {Arm, Building, Crumple} from './scenes';
import {CutGlyph, CutText} from './typography';

export const NY_FRAMES = 210; // 7s seamless infinite loop

export const newYearSchema = baseCollageSchema.extend({
  oldYear: z.string().min(1).max(6).default('2026'),
  newYear: z.string().min(1).max(6).default('2027'),
  greeting: z.string().default('HAPPY NEW YEAR!'),
});

export type NewYearProps = z.infer<typeof newYearSchema>;

export const DEFAULT_NEW_YEAR_PROPS: NewYearProps = {
  ...DEFAULT_BASE_PROPS,
  bgmTrack: 'bgm_party',
  bgmVolume: 0.34,
  deskTitle: 'HAPPY 2027',
  deskSubtitle: 'SEAMLESS PAPER LOOP',
  oldYear: '2026',
  newYear: '2027',
  greeting: 'HAPPY NEW YEAR!',
};

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: SHADOW}}>
    {children}
  </svg>
);

const Backdrop: React.FC = () => {
  const pal = usePalette();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={tex(pal.accent1)} />
      <Paper x={-20} y={300} w={1120} h={1120} color={pal.accent2} seed="bd" pts={circle(560, 30)} />
      <Paper x={140} y={460} w={800} h={800} color="#fbe29a" seed="bd2" pts={circle(400, 26)} />
      <Scraps seed="bds" n={40} />
    </AbsoluteFill>
  );
};

const Calendar: React.FC<{oldYear: string}> = ({oldYear}) => {
  const chars = [...(oldYear || '2026').toUpperCase().slice(0, 6)];
  const stepX = chars.length <= 4 ? 190 : 740 / chars.length;
  const s = chars.length <= 4 ? 1.6 : Math.min(1.6, 5.6 / chars.length);
  const startX = 540 - ((chars.length - 1) * stepX + 100 * s) / 2;

  return (
    <AbsoluteFill>
      <Paper x={110} y={340} w={860} h={1120} color="#fffaf0" seed="cal" amp={5} />
      <Paper x={110} y={340} w={860} h={230} color="#e3493f" seed="calhead" amp={5} />
      <Svg>
        {[300, 780].map((x) => (
          <rect key={x} x={x - 22} y={290} width={44} height={130} rx={22} fill="#9a9ca6" stroke={CREAM} strokeWidth={8} />
        ))}
        {chars.map((ch, i) => (
          <CutGlyph key={i} ch={ch} x={startX + i * stepX} y={660} s={s} color="#e3493f" seed={`cy${i}`} />
        ))}
        {Array.from({length: 21}, (_, i) => (
          <rect key={i} x={188 + (i % 7) * 105} y={1030 + Math.floor(i / 7) * 115} width={74} height={74} fill="#e9dfc9" />
        ))}
        <circle cx={855} cy={1297} r={66} fill="none" stroke="#e3493f" strokeWidth={14} />
      </Svg>
    </AbsoluteFill>
  );
};

export const Firework: React.FC<{f: number; x: number; y: number; t0: number; color: string}> = ({f, x, y, t0, color}) => {
  const age = stepIdx(f, t0, 3);
  if (age < -3 || age > 8) return null;
  if (age < 0)
    return (
      <Svg>
        <rect x={x - 7} y={y - age * 230} width={14} height={120} fill={color} />
      </Svg>
    );
  const r = [60, 140, 205, 250, 282, 302, 316, 326, 332][age];
  const s = [1, 1.25, 1.35, 1.25, 1.05, 0.9, 0.7, 0.5, 0.3][age];
  return (
    <Svg>
      {Array.from({length: 14}, (_, i) => (
        <g key={i} transform={`translate(${x} ${y + age * age * 2}) rotate(${(i / 14) * 360})`}>
          <path
            d="M-12,0 Q0,-80 12,0 Q0,16 -12,0Z"
            transform={`translate(0 ${-r}) scale(${s * 2.3} ${s * 1.35})`}
            fill={color}
            stroke={CREAM}
            strokeWidth={2}
          />
          <path
            d="M-12,0 Q0,-80 12,0 Q0,16 -12,0Z"
            transform={`rotate(12) translate(0 ${-r * 0.6}) scale(${s * 1.3} ${s * 0.8})`}
            fill="#fff6dc"
          />
        </g>
      ))}
    </Svg>
  );
};

const Night: React.FC<{f: number; newYear: string; greeting: string}> = ({f, newYear, greeting}) => {
  const pal = usePalette();
  const chars = [...(newYear || '2027').toUpperCase().slice(0, 6)];
  const stepX = chars.length <= 4 ? 200 : 780 / chars.length;
  const s = chars.length <= 4 ? 1.75 : Math.min(1.75, 6.0 / chars.length);
  const startX = 540 - ((chars.length - 1) * stepX + 100 * s) / 2;
  const digitColors = ['#f7c548', '#ef7b61', '#5fd0c5', '#f58fb6', '#a293cc', '#62b485'];

  return (
    <AbsoluteFill>
      <AbsoluteFill style={tex(pal.night)} />
      <Paper
        x={-80}
        y={1180}
        w={1240}
        h={800}
        color={pal.hill}
        seed="hill"
        amp={12}
        pts={[[0, 190], [260, 30], [520, 170], [850, 0], [1240, 210], [1240, 800], [0, 800]]}
      />
      <Scraps seed="stars" n={45} size={9} />
      <Firework f={f} x={230} y={720} t0={66} color="#f7c548" />
      <Firework f={f} x={870} y={230} t0={75} color="#5fd0c5" />
      <Firework f={f} x={900} y={720} t0={87} color="#ef7b61" />
      <Firework f={f} x={200} y={230} t0={96} color="#f58fb6" />
      <Firework f={f} x={150} y={1140} t0={105} color="#5fd0c5" />
      <Firework f={f} x={540} y={190} t0={117} color="#f7c548" />
      <Firework f={f} x={930} y={1100} t0={126} color="#f58fb6" />
      <Firework f={f} x={170} y={620} t0={135} color="#ef7b61" />
      <Firework f={f} x={860} y={620} t0={141} color="#f7c548" />
      <Firework f={f} x={540} y={200} t0={150} color="#5fd0c5" />
      {[1500, 1590, 1440, 1620, 1530, 1470].map((top, i) => (
        <Building
          key={i}
          seed={`ny${i}`}
          x={-20 + i * 190}
          top={top}
          w={175}
          color={['#e8664b', '#2f9d9b', '#a293cc', '#f5b93f', '#3b7fc4', '#62b485'][i]}
        />
      ))}
      <Svg>
        {chars.map((ch, i) => {
          const k = stepIdx(f, 57 + i * 6, 3);
          if (k < 0) return null;
          return (
            <CutGlyph
              key={i}
              ch={ch}
              x={startX + i * stepX}
              y={310 + ([-520, 45, -26][k] ?? 0)}
              s={s}
              color={digitColors[i % digitColors.length]}
              rot={jit(`ny${i}`, f, 3)}
              seed={`nyd${i}`}
            />
          );
        })}
      </Svg>
      {greeting.trim() && f >= 78 && (
        <CutText
          text={greeting}
          y={165}
          scale={0.5}
          maxWidth={880}
          colors={['#fffaf0', '#f7c548']}
          rimColor={pal.night}
          staggerFrom={78}
          staggerStep={1}
          seed="nyGr"
        />
      )}
    </AbsoluteFill>
  );
};

/** The hero bursting through, then celebrating. */
const Hero: React.FC<{f: number}> = ({f}) => {
  if (f < 45) return null;
  const k = Math.max(0, stepIdx(f, 45, 3));
  const burst = [0.35, 0.9, 1.35, 0.9, 1.08][k] ?? 1;
  const hop = f >= 66 ? cycle(f, [0, -36, -52, -22]) : 0;
  const [sx, sy] = f >= 66 ? cycle(f, [[1.06, 0.94], [1, 1], [0.97, 1.04], [1, 1]]) : [1, 1];
  const y = at(f, [45, 54], [880, 1090]) + hop;
  const raiseK = Math.max(0, Math.min(3, stepIdx(f, 66, 3)));
  const raise = f >= 66 ? [115, 70, 36, 46][raiseK] : null;
  return (
    <>
      {raise !== null && (
        <>
          <Arm x={440} y={y + 120} angle={-raise} />
          <Arm x={640} y={y + 120} angle={raise} />
        </>
      )}
      <Me
        x={540}
        y={y}
        size={680}
        sx={burst * sx}
        sy={burst * sy}
        rot={[-25, -12, 8, -4, 2][k] ?? jit('hero', f, 4)}
        pose={f >= 66 ? 'happy' : 'surprised'}
      />
    </>
  );
};

const Party: React.FC<{f: number; newYear: string; greeting: string}> = ({f, newYear, greeting}) => (
  <AbsoluteFill>
    <Night f={f} newYear={newYear} greeting={greeting} />
    <Hero f={f} />
    {f >= 66 && <Scraps seed="confetti" n={55} size={20} rise={-f * 20} />}
  </AbsoluteFill>
);

// zig-zag tear down the middle of the calendar page
const TEAR: Pt[] = Array.from({length: 33}, (_, i) => [
  670 - i * 8 + (i % 2 ? 34 : -34) + rnd(`tear${i}`) * 24,
  -40 + i * 63,
]);

const Tearing: React.FC<{f: number; oldYear: string}> = ({f, oldYear}) => {
  if (f >= 57) return null;
  const fly = f >= 45 ? Math.max(0, Math.min(3, stepIdx(f, 45, 3))) : -1;
  const open = Math.max(0, Math.min(3, stepIdx(f, 33, 3)));
  return (
    <>
      {[-1, 1].map((side) => {
        const x = fly < 0 ? 0 : side * [110, 340, 660, 1000][fly];
        const rot =
          f < 33
            ? 0
            : fly < 0
            ? side * (side > 0 ? [1.5, 4, 8, 12] : [0.5, 1, 2, 3])[open]
            : side * [15, 24, 34, 45][fly];
        const poly: Pt[] =
          side < 0 ? [[-40, -40], ...TEAR, [-40, H + 40]] : [...TEAR, [W + 40, H + 40], [W + 40, -40]];
        return (
          <AbsoluteFill
            key={side}
            style={{transform: `translateX(${x}px) rotate(${rot}deg)`, transformOrigin: '540px 1460px', filter: SHADOW}}
          >
            <AbsoluteFill style={{clipPath: clip(poly)}}>
              <Calendar oldYear={oldYear} />
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}
    </>
  );
};

/** Outline that closes from the full frame toward a ball as t goes 0 -> 1. */
export const crumpleOutline = (t: number): Pt[] => {
  const edge: Pt[] = [];
  const corners: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]];
  corners.forEach(([x1, y1], i) => {
    const [x2, y2] = corners[(i + 1) % 4];
    for (let k = 0; k < 7; k++) edge.push([x1 + ((x2 - x1) * k) / 7, y1 + ((y2 - y1) * k) / 7]);
  });
  return edge.map(([x, y], i) => {
    const a = Math.atan2(y - 860, x - 540);
    const r = 340 * (0.82 + rnd(`cr${i}`) * 0.34);
    const j = (rnd(`cj${i}${t}`) - 0.5) * 130 * t;
    return [x + (540 + Math.cos(a) * r - x) * t + j, y + (860 + Math.sin(a) * r - y) * t - j];
  });
};

const Show: React.FC<{props: NewYearProps}> = ({props}) => {
  const f = useStep();
  if (f < 12 || f >= 186) {
    const half = (f >= 6 && f < 12) || (f >= 186 && f < 198);
    const r = half ? (f >= 192 && f < 198 ? 285 : 355) : 235;
    return (
      <AbsoluteFill>
        <Backdrop />
        <Crumple r={r} seed={half ? 'half' : 'ball'} rot={jit('br', f, 13)} depth={half ? 60 : 80} />
        {f >= 186 && f < 201 && (
          <>
            <Fingers x={540 + r - 20 + at(f, [186, 192, 201], [0, 0, 900])} y={860} />
            <Fingers x={540 - r + 20 - at(f, [186, 192, 201], [0, 0, 900])} y={860} flip />
          </>
        )}
      </AbsoluteFill>
    );
  }
  if (f < 33) {
    const s = [0.78, 1.05][Math.max(0, stepIdx(f, 12, 3))] ?? 1;
    return (
      <AbsoluteFill>
        <Backdrop />
        <AbsoluteFill style={{transform: `scale(${s}) rotate(${jit('cal', f, 0.8)}deg)`, transformOrigin: '540px 900px'}}>
          <Calendar oldYear={props.oldYear} />
        </AbsoluteFill>
        {f >= 21 && <Fingers x={880 + at(f, [21, 30], [700, 0])} y={1370} rot={28} />}
      </AbsoluteFill>
    );
  }
  if (f < 171) {
    const pullX = at(f, [33, 42, 54], [880, 1000, 1900]);
    return (
      <Shake impacts={[45, 66, 105]} amp={14}>
        <Night f={f} newYear={props.newYear} greeting={props.greeting} />
        <Tearing f={f} oldYear={props.oldYear} />
        <Hero f={f} />
        {f >= 66 && <Scraps seed="confetti" n={55} size={20} rise={-f * 20} />}
        {f >= 45 && f < 57 && <Scraps seed="shards" n={45} x={540} y={900} rx={330} ry={420} size={38} spread={(f - 39) / 9} />}
        {f < 54 && <Fingers x={pullX} y={1370} rot={28} />}
        {f >= 165 && (
          <>
            <Fingers x={at(f, [165, 171], [1700, 1040])} y={860} />
            <Fingers x={at(f, [165, 171], [-620, 40])} y={860} flip />
          </>
        )}
      </Shake>
    );
  }
  // 171 - 186: the party page is squeezed back into a ball for a seamless loop
  const k = Math.max(0, Math.min(4, stepIdx(f, 171, 3)));
  const t = [0.2, 0.4, 0.6, 0.77, 0.9][k];
  const outline = crumpleOutline(t);
  const rim = outline.map(([x, y]): Pt => [540 + (x - 540) * 1.035, 860 + (y - 860) * 1.025]);
  const edge = at(t * 100, [0, 100], [540, 340]);
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{filter: SHADOW}}>
        <AbsoluteFill style={{...tex(CREAM), clipPath: clip(rim)}} />
        <AbsoluteFill style={{clipPath: clip(outline)}}>
          <AbsoluteFill style={{transform: `scale(${1 - 0.5 * t})`, transformOrigin: '540px 860px'}}>
            <Party f={168} newYear={props.newYear} greeting={props.greeting} />
          </AbsoluteFill>
          <AbsoluteFill style={{opacity: t * 0.85, mixBlendMode: 'multiply'}}>
            <Crumple r={900 - 500 * t} seed="squeeze" rot={t * 40} depth={110} />
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      <Fingers x={540 + edge * (1 - t) + 320 * t} y={860} />
      <Fingers x={540 - edge * (1 - t) - 320 * t} y={860} flip />
    </AbsoluteFill>
  );
};

export const NY_CUES: [string, number, number][] = [
  ['rustle', 0, 0.9], ['rustle_2', 6, 0.8], ['pop', 12, 0.9], ['tear', 33, 1], ['rustle_3', 39, 0.85],
  ['boom', 45, 1], ['sparkle', 54, 0.65], ['pop', 57, 0.6], ['pop_2', 63, 0.6], ['pop_3', 69, 0.6], ['pop', 75, 0.8],
  ['boom', 66, 0.8], ['crackle', 70, 0.7], ['boom', 87, 0.7], ['crackle', 91, 0.6], ['boom', 105, 0.8],
  ['crackle', 109, 0.7], ['boom', 126, 0.7], ['boom', 141, 0.8], ['crackle', 145, 0.7], ['boom', 75, 0.4], ['boom', 117, 0.5], ['boom', 150, 0.6],
  ['rustle', 171, 1], ['rustle_2', 180, 1], ['rustle_3', 189, 0.9], ['pop_2', 198, 0.5],
];

export const NewYearBurst: React.FC<Partial<NewYearProps>> = (rawProps) => {
  const props: NewYearProps = {
    ...DEFAULT_NEW_YEAR_PROPS,
    ...rawProps,
    poses: {...DEFAULT_NEW_YEAR_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#ec7058">
        <Bgm seamless />
        <Show props={props} />
        {NY_CUES.map(([file, from, volume], i) => (
          <Sfx key={i} name={file} from={from} volume={volume} />
        ))}
      </CraftStage>
    </CollageProvider>
  );
};
