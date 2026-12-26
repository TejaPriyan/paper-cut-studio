import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useCollage, usePalette} from './context';
import {
  at, circle, clip, CREAM, cycle, denim, Fingers, grain, H, jit, Me, Paper, type Pt, rnd, roughen,
  Scraps, Sfx, SHADOW, Shake, stepIdx, svgPts, tex, useStep, W, Wave,
} from './paper';
import {CutText} from './typography';

// Default fallback arm colours (overridden via Studio controls in context)
export const ARM_COLOR = '#e9ae72';
export const HAND_COLOR = '#f9ecd9';

export const Svg: React.FC<{children: React.ReactNode; shadow?: boolean}> = ({children, shadow = true}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: shadow ? SHADOW : undefined}}>
    {children}
  </svg>
);

export const Bg: React.FC<{color: string}> = ({color}) => <AbsoluteFill style={tex(color)} />;

const CLOUD: Pt[] = [
  [0.02, 1], [0, 0.66], [0.14, 0.48], [0.24, 0.52], [0.3, 0.18], [0.45, 0],
  [0.6, 0.14], [0.66, 0.42], [0.8, 0.3], [0.93, 0.5], [1, 0.78], [0.96, 1],
];

export const Cloud: React.FC<{x: number; y: number; w: number; seed: string}> = ({x, y, w, seed}) => (
  <Paper
    x={x}
    y={y}
    w={w}
    h={w * 0.42}
    color="#fffaf0"
    seed={seed}
    rot={jit(seed, useStep(), 0.8)}
    amp={6}
    pts={CLOUD.map(([px, py]) => [px * w, py * w * 0.42])}
  />
);

export const Disc: React.FC<{x: number; y: number; r: number; color: string; seed: string}> = ({x, y, r, color, seed}) => (
  <Paper x={x - r} y={y - r} w={r * 2} h={r * 2} color={color} seed={seed} pts={circle(r)} />
);

// ---------- 1. crumpled ball ----------
export const Crumple: React.FC<{r: number; seed: string; rot: number; depth: number; cx?: number; cy?: number}> = ({
  r,
  seed,
  rot,
  depth,
  cx = 540,
  cy = 860,
}) => {
  const n = 13;
  const ring = (k: number, s: string): Pt[] =>
    Array.from({length: n}, (_, i) => {
      const a = (i / n) * 6.283;
      const rr = r * k * (0.82 + rnd(s + i) * 0.34);
      return [Math.cos(a) * rr, Math.sin(a) * rr];
    });
  const out = ring(1, seed + 'o');
  const mid = ring(0.55, seed + 'm');
  const tris = out.flatMap((_, i) => {
    const j = (i + 1) % n;
    return [
      [out[i], out[j], mid[j]],
      [out[i], mid[j], mid[i]],
      [mid[i], mid[j], [0, 0] as Pt],
    ];
  });
  return (
    <Svg>
      <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
        {tris.map((t, i) => {
          const v = Math.round(248 - rnd(`${seed}s${i}`) * depth);
          return <polygon key={i} points={svgPts(t)} fill={`rgb(${v},${v - 6},${v - 20})`} />;
        })}
      </g>
    </Svg>
  );
};

export const BallScene: React.FC<{introText?: string}> = ({introText = ''}) => {
  const f = useStep();
  const pal = usePalette();
  const meY = at(f, [30, 39], [860, 1330]);
  const popK = stepIdx(f, 15, 3);
  const pop = f < 15 ? 0 : [0.35, 0.85, 1.2, 1][Math.max(0, Math.min(3, popK))];
  const off = at(f, [21, 30, 39, 44], [750, 0, 0, 650]);
  return (
    <Shake impacts={[15, 39]} amp={9}>
      <Sfx name="rustle" from={0} volume={0.8} />
      <Sfx name="rustle_2" from={9} volume={0.7} />
      <Sfx name="pop" from={15} volume={0.9} />
      <Sfx name="rustle_3" from={30} volume={0.55} />
      <Sfx name="thud" from={39} volume={0.65} />
      <Bg color={pal.sky} />
      <Disc x={540} y={860} r={620} color={pal.skySoft} seed="halo" />
      <Disc x={150} y={220} r={130} color={pal.sun} seed="sun1" />
      <Paper x={-60} y={1400} w={1200} h={600} color={pal.accent2} seed="b1" rot={-4} amp={14} />
      <Paper x={-60} y={1580} w={1200} h={500} color={pal.accent1} seed="b2" rot={3} amp={14} />
      <Scraps seed="s1" n={34} colors={[pal.cream, pal.sun, '#ffffff', pal.accent1, pal.accent4]} />
      {f < 9 && <Crumple r={200 + f * 3} seed="ball" rot={jit('br', f, 12)} depth={70} />}
      {f >= 9 && f < 15 && <Crumple r={340} seed="half" rot={jit('br', f, 8)} depth={55} />}
      {f >= 15 && <Crumple r={430} seed="flat" rot={4} depth={26} />}
      {pop > 0 && <Me x={540} y={meY} size={480} sx={pop} sy={pop} rot={jit('m1', f, 4)} pose="surprised" />}
      {introText.trim() && f >= 18 && (
        <CutText
          text={introText}
          y={260}
          scale={0.78}
          colors={[pal.accent1, pal.accent2, pal.accent3, pal.accent4]}
          staggerFrom={18}
          staggerStep={2}
          seed="intro"
        />
      )}
      {f >= 21 && <Fingers x={745 + off} y={meY - 180 - off * 0.3} rot={-18 + jit('h1', f, 2)} cuffColor={pal.accent1} />}
    </Shake>
  );
};

// ---------- 2. city run + smooth leap-to-zipline ----------
export const Building: React.FC<{x: number; top: number; w: number; color: string; seed: string}> = React.memo(({x, top, w, color, seed}) => (
  <Paper x={x} y={top} w={w} h={H - top + 60} color={color} seed={seed} amp={4}>
    {Array.from({length: 7}, (_, r) =>
      Array.from({length: Math.floor((w - 20) / 68)}, (_, c) => (
        <div
          key={`${r}-${c}`}
          style={{
            position: 'absolute',
            left: 28 + c * 68,
            top: 38 + r * 88,
            width: 32,
            height: 46,
            backgroundColor: rnd(`${seed}${r}${c}`) > 0.45 ? '#fff0b8' : '#cdeaf2',
          }}
        />
      )),
    )}
  </Paper>
));

const Palm: React.FC<{x: number; y: number}> = ({x, y}) => (
  <Svg>
    <g transform={`translate(${x} ${y})`}>
      <polygon points="-14,0 14,0 6,-170 -8,-170" fill="#8a5a3b" />
      {[-160, -115, -65, -20, 25, 205].map((a) => (
        <path
          key={a}
          transform={`translate(0 -170) rotate(${a})`}
          d="M0,0 Q55,-42 130,8 L96,6 100,26 66,10 62,28 34,8Z"
          fill={a % 2 ? '#3f9a55' : '#62b45f'}
        />
      ))}
    </g>
  </Svg>
);

const roofTop = (i: number) => 1330 + rnd(`roof${i}`) * 170;

export const CityScene: React.FC = () => {
  const f = useStep();
  const pal = usePalette();
  const layer = (name: string, n: number, gap: number, w: number, speed: number, top: (i: number) => number, colors: string[]) => (
    <div style={{position: 'absolute', inset: 0, transform: `translate3d(${-f * speed}px, 0, 0)`}}>
      {Array.from({length: n}, (_, i) => (
        <Building key={name + i} seed={name + i} x={i * gap - 100} top={top(i)} w={w} color={colors[i % colors.length]} />
      ))}
    </div>
  );

  // Quadratic zipline cable spanning across the skyline
  const A: Pt = [-30, 700];
  const C: Pt = [460, 620];
  const B: Pt = [1120, 350];
  const bez = (t: number, k: 0 | 1) => (1 - t) ** 2 * A[k] + 2 * (1 - t) * t * C[k] + t * t * B[k];

  // Smooth continuity: run (0..21) -> leap up to pulley (24..27) -> grab & zip across (30..57)!
  const grabT = 0.36;
  const grabX = bez(grabT, 0);
  const grabY = bez(grabT, 1);

  const running = f < 24;
  const leaping = f >= 24 && f < 30;
  const zipping = f >= 30;

  const runX = at(f, [0, 21], [150, grabX - 25]);
  const under = Math.floor((runX + 100 + f * 10) / 300);
  const roofY = roofTop(under) - 185;

  const leapT = at(f, [24, 27], [0.45, 0.85]);
  const leapX = grabX - 25 + 25 * leapT;
  const leapY = roofY + (grabY + 215 - roofY) * leapT - 90 * Math.sin(Math.PI * leapT);

  const zipT = at(f, [30, 57], [grabT, 0.94]);
  const pulleyT = zipping ? zipT : grabT;

  return (
    <AbsoluteFill>
      <Sfx name="pop_2" from={3} volume={0.35} />
      <Sfx name="pop_3" from={12} volume={0.35} />
      <Sfx name="boing" from={24} volume={0.6} />
      <Sfx name="whoosh" from={30} volume={0.85} />
      <Bg color={pal.skySoft} />
      <Disc x={170} y={190} r={125} color={pal.sun} seed="sun2" />
      <Cloud x={420 - f * 0.8} y={150} w={380} seed="cl1" />
      <Cloud x={880 - f * 0.8} y={680} w={320} seed="cl2" />
      {layer('far', 9, 170, 165, 1.5, (i) => 760 + rnd(`far${i}`) * 260, ['#bcd2ea', '#d3c3e6', '#a5d8d0'])}
      {layer('mid', 9, 220, 190, 4, (i) => 990 + rnd(`mid${i}`) * 260, [pal.accent2, pal.accent1, '#2f9d9b', '#f6f0e0', pal.accent5])}
      <Palm x={330 - f * 4} y={1080} />
      <Palm x={900 - f * 4} y={1020} />
      {layer('near', 8, 300, 285, 10, roofTop, [pal.accent1, pal.accent2, pal.accent3, pal.accent4])}

      {/* Zipline string */}
      <Svg>
        <path d={`M${A} Q${C} ${B}`} stroke="#1d1a22" strokeWidth={9} fill="none" />
      </Svg>

      {/* Running across rooftops */}
      {running && (
        <>
          <Me x={runX} y={roofY - cycle(f, [0, 80, 115, 60])} size={420} rot={cycle(f, [-10, 0, 10, 0])} pose="jump" />
          {f % 12 === 0 && <Scraps seed={`dust${f}`} n={7} x={runX - 80} y={roofTop(under)} rx={130} ry={30} size={18} />}
        </>
      )}

      {/* Mid-air leap straight up to the waiting pulley */}
      {leaping && (
        <>
          <Me x={leapX} y={leapY} size={425} sx={0.92} sy={1.12} rot={-12} pose="jump" />
          <Scraps seed={`leap${f}`} n={10} x={leapX} y={roofTop(under) - 40} rx={140} ry={50} size={20} />
        </>
      )}

      {/* Ziplining across */}
      {zipping && (
        <Me x={bez(zipT, 0)} y={bez(zipT, 1) + 255} size={430} rot={cycle(f, [7, -3, -8, 2])} pose="jump" />
      )}

      {/* Pulley stays visibly perched on the cable waiting, then rides along! */}
      <Svg>
        <g transform={`translate(${bez(pulleyT, 0)} ${bez(pulleyT, 1)})`}>
          <path d="M-20,-20 h40 v44 h38 v46 h-24 v-22 h-68 v22 h-24 v-46 h38z" fill="#b57b4c" />
          <circle r={15} fill="#8d8f97" />
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// ---------- 3 & 4. the sea ----------
const Sea: React.FC<{f: number}> = ({f}) => {
  const pal = usePalette();
  return (
    <>
      <Bg color={pal.skySoft} />
      <Disc x={880} y={300} r={140} color={pal.sun} seed="sun3" />
      <Cloud x={90 - f * 0.6} y={230} w={400} seed="cl3" />
      <Cloud x={640 - f * 0.6} y={560} w={330} seed="cl4" />
      <Paper
        x={-80 - f}
        y={720}
        w={520}
        h={320}
        color={pal.accent1}
        seed="rock1"
        amp={16}
        pts={[[0, 320], [60, 60], [200, 0], [330, 140], [520, 320]]}
      />
      <Paper
        x={240 - f}
        y={820}
        w={420}
        h={220}
        color={pal.accent2}
        seed="rock2"
        amp={14}
        pts={[[0, 220], [130, 0], [260, 90], [420, 220]]}
      />
      <Wave y={940} color={pal.sea1} seed="w1" dx={f * 1.5} />
      <Wave y={1060} color={pal.sea2} seed="w2" dx={f * 2.5} />
      <Wave y={1180} color={pal.sea3} seed="w3" dx={f * 4} amp={38} />
    </>
  );
};

const Foam: React.FC<{f: number}> = ({f}) => {
  const pal = usePalette();
  return (
    <>
      <Wave y={1400} color={pal.sea4} seed="w4" dx={f * 5} amp={40} />
      <Wave y={1550} color={pal.sea5} seed="w5" dx={f * 7} amp={34} />
      <Wave y={1720} color={pal.sea6} seed="w6" dx={f * 9} amp={40} />
    </>
  );
};

const Splash: React.FC<{f: number; x: number; y: number; n: number; up?: boolean}> = ({f, x, y, n, up}) => (
  <Svg>
    {Array.from({length: n}, (_, i) => {
      const age = (Math.floor(f / 3) + i) % 6;
      const dx = up ? (rnd(`su${i}`) - 0.5) * 70 * age : -age * 46 - rnd(`sx${i}`) * 80;
      const dy = up ? -age * 60 + age * age * 8 : -age * 62 + age * age * 14 + rnd(`sy${i}`) * 60;
      const s = 30 - age * 3;
      return (
        <path
          key={i}
          fill="#fffdf6"
          transform={`translate(${x + dx} ${y + dy}) rotate(${rnd(`sr${i}`) * 360})`}
          d={`M0,${-s} Q${s},${s * 0.3} 0,${s * 0.7} Q${-s * 0.7},${s * 0.2} 0,${-s}Z`}
        />
      );
    })}
  </Svg>
);

export const SurfScene: React.FC = () => {
  const f = useStep();
  const pal = usePalette();
  const x = at(f, [0, 57], [230, 830]);
  const y = 1170 + cycle(f, [0, -30, -45, -20]);
  const rot = cycle(f, [-7, -2, 6, 1]);
  return (
    <AbsoluteFill>
      <Sfx name="splash" from={0} volume={0.72} />
      <Sfx name="splash_2" from={33} volume={0.55} />
      <Sea f={f} />
      <Me x={x} y={y} size={460} rot={rot} pose="surf" />
      <Paper
        x={x - 260}
        y={y + 160}
        w={540}
        h={120}
        color={pal.accent2}
        seed="board"
        rot={rot}
        amp={3}
        pts={[[0, 55], [90, 12], [280, 0], [450, 16], [540, 60], [440, 104], [260, 120], [80, 102]]}
      >
        <div style={{position: 'absolute', left: 0, top: 46, width: 540, height: 26, ...tex(pal.accent1)}} />
      </Paper>
      <Splash f={f} x={x - 200} y={y + 250} n={18} />
      <Foam f={f} />
    </AbsoluteFill>
  );
};

const WHALE: Pt[] = [
  [100, 250], [30, 190], [-90, 100], [-70, 215], [-145, 305], [-20, 280], [90, 335], [180, 385], [320, 435],
  [500, 455], [690, 415], [785, 335], [795, 245], [735, 160], [600, 100], [420, 78], [240, 108],
];

export const WhaleScene: React.FC = () => {
  const f = useStep();
  const x = at(f, [0, 42], [150, 290]);
  const y = 1010 + cycle(f, [0, -22, -34, -16]);
  const body = svgPts(roughen(WHALE, 'whale', 6));
  return (
    <AbsoluteFill>
      <Sfx name="splash_2" from={0} volume={0.82} />
      <Sfx name="pop_3" from={24} volume={0.45} />
      <Sea f={f + 60} />
      <Splash f={f} x={x + 640} y={y + 90} n={14} up />
      <Svg>
        <defs>
          <pattern id="whaleGrain" width={320} height={320} patternUnits="userSpaceOnUse">
            <image href={grain()} width={320} height={320} />
          </pattern>
        </defs>
        <g transform={`translate(${x} ${y}) rotate(${cycle(f, [-3, 0, 3, 0])} 360 270)`}>
          <polygon points={body} fill={CREAM} />
          <polygon points={body} fill="url(#whaleGrain)" style={{mixBlendMode: 'multiply'}} />
          <polygon
            points={svgPts(roughen([[190, 345], [480, 325], [780, 300], [690, 405], [500, 448], [320, 428]], 'belly', 5))}
            fill="#cfe3ee"
          />
          <path d="M360,385 L680,370 M400,412 L640,402" stroke="#a9c6da" strokeWidth={8} fill="none" />
          <circle cx={675} cy={245} r={17} fill="#213252" />
          <circle cx={681} cy={239} r={5} fill="#fff" />
          <path d="M655,310 Q720,330 782,285" stroke="#213252" strokeWidth={8} fill="none" />
          <path d="M390,300 Q500,320 440,440 Q370,400 350,315Z" fill="#e4eef2" />
        </g>
      </Svg>
      <Me x={x + 360} y={y - 75} size={430} rot={cycle(f, [-5, 1, 5, -1])} pose="surf" />
      <Foam f={f + 60} />
    </AbsoluteFill>
  );
};

// ---------- 5. zipper ----------
const Stitch: React.FC<{d: string}> = ({d}) => (
  <path d={d} fill="none" stroke="#ecc178" strokeWidth={8} strokeDasharray="24 13" />
);
const Rivet: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={30} fill="#b36a3d" />
    <circle r={17} fill="#7d4428" />
    <circle cx={-6} cy={-6} r={7} fill="#e3a477" />
  </g>
);

export const ZipperScene: React.FC = () => {
  const f = useStep();
  const pal = usePalette();
  const top = 320;
  const pull = at(f, [3, 18], [360, 1440]);
  const spread = at(f, [3, 18], [6, 450]);
  const gap: Pt[] = [[540 - spread, top], [540 + spread, top], [548, pull], [532, pull]];
  const out = f >= 30;
  const meY = out ? at(f, [30, 39], [760, 1110]) : at(f, [12, 27], [1420, 760]);
  const tooth = (x: number, y: number, a: number, key: string) => (
    <rect
      key={key}
      x={-19}
      y={-10}
      width={38}
      height={20}
      rx={5}
      fill="#d9b45a"
      stroke="#8c6d2c"
      strokeWidth={3}
      transform={`translate(${x} ${y}) rotate(${a})`}
    />
  );
  const angle = (Math.atan2(spread, pull - top) * 180) / Math.PI;
  return (
    <Shake impacts={[30]} amp={10}>
      <Sfx name="zip" from={3} volume={0.9} />
      <Sfx name="pop" from={30} volume={0.8} />
      <AbsoluteFill style={denim(pal.denimMid)} />
      <Paper x={-60} y={-60} w={1200} h={300} color="" face={denim(pal.denimDark)} seed="band" />
      <Paper x={140} y={-20} w={100} h={350} color="" face={denim(pal.denimLight)} seed="loop" />
      <Svg>
        <Stitch d="M0,190 H1080 M162,0 V300 M218,0 V300 M90,330 C90,1200 200,1600 540,1700 M990,330 C990,1200 880,1600 540,1700" />
        <Rivet x={830} y={110} />
        <polygon points={svgPts(roughen(gap, 'gap', 4))} fill="#111d3d" />
        {Array.from({length: 24}, (_, i) => {
          const t = (i + 0.5) / 24;
          const y = top + (pull - top) * t;
          return (
            <React.Fragment key={i}>
              {tooth(540 - spread * (1 - t) - 8, y, -angle, 'l')}
              {tooth(540 + spread * (1 - t) + 8, y, angle, 'r')}
            </React.Fragment>
          );
        })}
        {Array.from({length: 40}, (_, i) => {
          const y = pull + i * 27;
          return y < 1620 ? tooth(540 + (i % 2 ? 11 : -11), y, 0, `c${i}`) : null;
        })}
      </Svg>
      {f >= 12 && !out && (
        <AbsoluteFill
          style={{
            clipPath: clip([[540 - spread, 0], [540 + spread, 0], [540 + spread, top], [548, pull], [532, pull], [540 - spread, top]]),
          }}
        >
          <Me x={540} y={meY} size={520} rot={jit('z', f, 5)} pose="surprised" />
        </AbsoluteFill>
      )}
      <Svg>
        <g transform={`translate(540 ${pull})`}>
          <path d="M-42,-30 H42 L28,34 H-28Z" fill="#c9a24a" />
          <path d="M-20,30 H20 L34,150 Q0,185 -34,150Z M-11,110 V140 H11 V110Z" fillRule="evenodd" fill="#e3c372" />
        </g>
      </Svg>
      {out && <Me x={540} y={meY} size={at(f, [30, 39], [560, 700])} rot={cycle(f, [-11, 4, 10, -3])} pose="surprised" />}
    </Shake>
  );
};

// ---------- 6. red knit tumble ----------
export const KnitScene: React.FC = () => {
  const f = useStep();
  const pal = usePalette();
  return (
    <AbsoluteFill>
      <Sfx name="whoosh" from={0} volume={0.85} />
      <Sfx name="whoosh_2" from={21} volume={0.62} />
      <Svg shadow={false}>
        <defs>
          <pattern id="knit" width={72} height={64} patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${-f * 7})`}>
            <rect width={72} height={64} fill={pal.knitBase} />
            <ellipse cx={21} cy={32} rx={14} ry={34} transform="rotate(-32 21 32)" fill={pal.knitLight} />
            <ellipse cx={51} cy={32} rx={14} ry={34} transform="rotate(32 51 32)" fill={pal.knitMid} />
            <path d="M13,17 L29,44 M59,17 L43,44" stroke="#ee6a5c" strokeWidth={4} fill="none" />
          </pattern>
          <pattern id="knitGrain" width={320} height={320} patternUnits="userSpaceOnUse">
            <image href={grain()} width={320} height={320} />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#knit)" />
        <rect width={W} height={H} fill="url(#knitGrain)" style={{mixBlendMode: 'multiply'}} />
      </Svg>
      <Paper x={-80} y={-110} w={1240} h={230} color={pal.accent2} seed="kt" rot={3} amp={18} />
      <Paper x={-80} y={1800} w={1240} h={230} color="#f3e3c3" seed="kb" rot={-4} amp={18} />
      <Scraps seed="fall" n={26} rise={f * 38} />
      <Me
        x={540 + cycle(f, [0, 120, 190, 120, 0, -120, -190, -120])}
        y={at(f, [0, 42], [400, 1430])}
        size={cycle(f, [540, 580, 610, 580])}
        rot={(f / 3) * 48}
        pose="jump"
      />
    </AbsoluteFill>
  );
};

// ---------- 7. pocket landing ----------
export const Arm: React.FC<{x: number; y: number; angle: number; armColor?: string; handColor?: string}> = ({
  x,
  y,
  angle,
  armColor,
  handColor,
}) => {
  const cfg = useCollage();
  const aCol = armColor ?? cfg.armColor ?? ARM_COLOR;
  const hCol = handColor ?? cfg.handColor ?? HAND_COLOR;
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        <polygon
          points={svgPts(roughen([[-62, 40], [62, 40], [46, -420], [-46, -420]], `arm${x}`, 5))}
          fill={aCol}
          stroke={CREAM}
          strokeWidth={12}
        />
        <g fill={hCol}>
          <circle cy={-455} r={70} />
          {[-48, 0, 48].map((d) => (
            <circle key={d} cx={d} cy={-510 + Math.abs(d) / 3} r={30} />
          ))}
        </g>
      </g>
    </Svg>
  );
};

export const PocketScene: React.FC<{finaleText?: string}> = ({finaleText = ''}) => {
  const f = Math.min(useStep(), 48); // hold the final pose
  const pal = usePalette();
  const landed = f >= 12;
  const step = Math.max(0, stepIdx(f, 12, 3));
  const [sx, sy] =
    [[1.24, 0.74], [0.86, 1.18], [1.05, 0.95], [1.18, 1.18], [0.92, 0.92], [1.08, 1.08], [0.98, 0.98]][step] ?? [1, 1];
  const y = !landed ? at(f, [0, 9], [-380, 1060]) : f < 21 ? 1060 : 960;
  const raiseK = Math.max(0, Math.min(3, stepIdx(f, 21, 3)));
  const raise = f >= 21 ? [115, 70, 36, 46][raiseK] : null;
  const tugK = stepIdx(f, 36, 3);
  const tug = f >= 36 ? [0, -28, -50, -18][tugK] ?? 0 : 0;
  const off = at(f, [27, 36], [650, 0]);
  const py = 1180 + tug;

  return (
    <Shake impacts={[12]} amp={16}>
      <Sfx name="thud" from={12} volume={1} />
      <Sfx name="pop_2" from={21} volume={0.9} />
      <Sfx name="rustle_2" from={33} volume={0.8} />
      {finaleText.trim() && <Sfx name="sparkle" from={24} volume={0.65} />}
      <Bg color={pal.sky} />
      <Disc x={540} y={800} r={520} color={pal.sun} seed="glow" />
      <Disc x={540} y={800} r={380} color="#fbe6a6" seed="glow2" />
      <Wave y={820} color={pal.sea2} seed="p1" dx={-f} />
      <Wave y={940} color={pal.sea3} seed="p2" dx={f * 1.5} />
      <Paper x={-60} y={1090} w={1200} h={900} color="" face={denim(pal.denimDark)} seed="jeans" rot={-2} />
      <Paper
        x={190}
        y={1120}
        w={700}
        h={220}
        color="#111d3d"
        seed="hole"
        amp={5}
        pts={[[0, 60], [350, 0], [700, 60], [640, 220], [60, 220]]}
      />
      {raise !== null && (
        <>
          <Arm x={440} y={y + 110} angle={-raise} />
          <Arm x={640} y={y + 110} angle={raise} />
        </>
      )}
      <Me
        x={540}
        y={y}
        size={640}
        rot={landed ? (f >= 45 ? 0 : jit('land', f, 3)) : at(f, [0, 9], [-40, 0])}
        sx={sx}
        sy={sy}
        pose={raise !== null ? 'happy' : 'jump'}
      />
      <Paper
        x={170}
        y={py}
        w={740}
        h={650}
        color=""
        face={denim(pal.denimLight)}
        seed="pocket"
        amp={4}
        pts={[[0, 0], [370, 75], [740, 0], [715, 480], [370, 650], [25, 480]]}
      />
      <Svg>
        <g transform={`translate(170 ${py})`}>
          <Stitch d="M30,36 L370,108 L710,36 M54,48 L70,462 L370,612 L670,462 L686,48" />
          <Rivet x={64} y={52} />
          <Rivet x={684} y={52} />
        </g>
      </Svg>
      {landed && f < 30 && (
        <Scraps seed="burst" n={30} x={540} y={1100} rx={330} ry={230} spread={0.6 + step * 0.22} />
      )}
      {finaleText.trim() && f >= 24 && (
        <CutText
          text={finaleText}
          y={200}
          scale={0.85}
          colors={[pal.accent1, pal.accent3, pal.accent4, pal.accent2]}
          staggerFrom={24}
          staggerStep={2}
          dropIn
          seed="fin"
        />
      )}
      {f >= 27 && (
        <>
          <Fingers x={880 + off} y={py + 30} rot={30} cuffColor={pal.accent1} />
          <Fingers x={200 - off} y={py + 30} rot={30} flip cuffColor={pal.accent1} />
        </>
      )}
      <Paper x={-80} y={1850} w={560} h={200} color={pal.accent1} seed="c1" rot={8} />
      <Paper x={660} y={1840} w={560} h={220} color={pal.accent4} seed="c2" rot={-9} />
    </Shake>
  );
};
