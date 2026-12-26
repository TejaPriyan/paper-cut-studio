import React from 'react';
import {AbsoluteFill} from 'remotion';
import {at, clip, CREAM, Fingers, H, Paper, type Pt, rnd, Sfx, SHADOW, tex, useStep, W, WashiTape} from './paper';

export type TransitionKind = 'rip' | 'tape' | 'slide' | 'flip' | 'none';

const RIP_LINE: Pt[] = Array.from({length: 30}, (_, i) => [
  540 + (i % 2 ? 42 : -42) + (rnd(`trip${i}`) - 0.5) * 44,
  -40 + i * 70,
]);

/**
 * Physical stop-motion paper-craft transition overlays (duration: 12 frames = 4 stop-motion steps).
 * Drop over the start of any scene to replace hard cuts with tactile paper craft wipes.
 */
export const TransitionOverlay: React.FC<{
  kind: TransitionKind;
  color?: string;
  accent?: string;
  seed?: string;
}> = ({kind, color = '#fbf5e8', accent = '#f7bd47', seed = 'tr'}) => {
  const f = useStep();
  if (kind === 'none' || f >= 12) return null;

  // 1. Paper Rip: previous-colored torn sheet splits right down the middle
  if (kind === 'rip') {
    const spread = at(f, [0, 3, 6, 9], [0, 140, 420, 820]);
    const rot = at(f, [0, 3, 6, 9], [0, 6, 16, 28]);
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <Sfx name="tear" from={0} volume={0.7} />
        {[-1, 1].map((side) => {
          const poly: Pt[] =
            side < 0
              ? [[-60, -60], ...RIP_LINE, [-60, H + 60]]
              : [...RIP_LINE, [W + 60, H + 60], [W + 60, -60]];
          return (
            <AbsoluteFill
              key={side}
              style={{
                transform: `translateX(${side * spread}px) rotate(${side * rot}deg)`,
                transformOrigin: '540px 1400px',
                filter: SHADOW,
              }}
            >
              <AbsoluteFill style={{...tex(CREAM), clipPath: clip(poly.map(([x, y]): Pt => [x + side * -12, y]))}} />
              <AbsoluteFill style={{...tex(color), clipPath: clip(poly)}} />
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    );
  }

  // 2. Washi Tape Wipe: diagonal colorful paper & tape strips sweep across and clear
  if (kind === 'tape') {
    const shift = at(f, [0, 3, 6, 9], [-120, 260, 760, 1400]);
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <Sfx name="tape" from={0} volume={0.75} />
        {[0, 1, 2, 3].map((i) => (
          <React.Fragment key={i}>
            <Paper
              x={-360 + shift * (0.9 + i * 0.12)}
              y={i * 480 - 40}
              w={1350}
              h={430}
              color={i % 2 === 0 ? color : accent}
              seed={`${seed}tw${i}`}
              rot={i % 2 === 0 ? -4 : 3}
              amp={12}
            />
            <WashiTape
              x={140 + shift * (0.9 + i * 0.12)}
              y={i * 480 + 180}
              w={320}
              h={64}
              color={i % 2 === 0 ? accent : color}
              rot={i % 2 === 0 ? -10 : 8}
              seed={`${seed}wt${i}`}
              pattern={i % 2 === 0 ? 'stripes' : 'dots'}
            />
          </React.Fragment>
        ))}
      </AbsoluteFill>
    );
  }

  // 3. Cardboard Slide: a paper hand slides away a colored cardstock sheet
  if (kind === 'slide') {
    const x = at(f, [0, 3, 6, 9], [0, -280, -760, -1320]);
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <Sfx name="whoosh_2" from={0} volume={0.65} />
        <Paper x={-40 + x} y={-40} w={W + 80} h={H + 80} color={color} seed={`${seed}sl`} amp={10} />
        <Fingers x={980 + x} y={960} rot={-6} cuffColor={accent} />
      </AbsoluteFill>
    );
  }

  // 4. Page Flip: paper sheet peels left with cast shadow
  const sx = at(f, [0, 3, 6, 9], [1, 0.65, 0.25, 0]);
  const skew = at(f, [0, 3, 6, 9], [0, -7, -14, -18]);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Sfx name="rustle_2" from={0} volume={0.75} />
      <AbsoluteFill
        style={{
          transformOrigin: 'left center',
          transform: `scaleX(${sx}) skewY(${skew}deg)`,
          filter: 'drop-shadow(18px 0px 24px rgba(15,12,35,0.42))',
        }}
      >
        <Paper x={-20} y={-20} w={W + 40} h={H + 40} color={color} seed={`${seed}fl`} amp={8} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
