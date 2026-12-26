import React from 'react';
import {AbsoluteFill} from 'remotion';
import {usePalette} from './context';
import {
  at, cardboard, circle, clip, CREAM, cycle, Fingers, foil, H, jit, kraft, Me, newsprint, Paper, type Pt,
  rnd, roughen, Scraps, Sfx, SHADOW, Shake, star, stepIdx, svgPts, tex, useStep, W, WashiTape,
} from './paper';
import {Bg, Cloud, Disc, Svg} from './scenes';
import {CutText, StickerBadge} from './typography';

// =========================================================================
// NEW SCENE A: SPACE PAPER ROCKET LAUNCH (60 frames = 2.0s)
// =========================================================================
export const SpaceScene: React.FC<{headline?: string; launchpad?: boolean}> = ({
  headline = 'BLAST OFF!',
  launchpad = true,
}) => {
  const f = useStep();
  const pal = usePalette();
  const liftoff = f >= 12;
  const climb = at(f, [12, 57], [0, 1]);
  const rocketY = liftoff ? at(f, [12, 30, 57], [1160, 860, 740]) + cycle(f, [-10, 6, -6, 8]) : 1160 + jit('rk', f, 12);
  const rocketX = 540 + (liftoff ? cycle(f, [-12, 8, 12, -8]) : jit('rkx', f, 10));
  const rocketRot = liftoff ? cycle(f, [-4, 2, 4, -2]) : jit('rkr', f, 2.5);
  const starScroll = climb * 950;

  return (
    <Shake impacts={[0, 12, 18]} amp={14}>
      <Sfx name="rocket" from={6} volume={0.85} />
      <Sfx name="sparkle" from={36} volume={0.65} />
      {/* Cosmic night sky */}
      <Bg color={pal.night} />
      {/* Torn-paper pastel nebula bands */}
      <Paper
        x={-120}
        y={260 + starScroll * 0.2}
        w={1320}
        h={420}
        color={pal.hill}
        seed="neb1"
        rot={-8}
        amp={18}
        rimWidth={0}
        shadow={false}
      />
      <Paper
        x={-120}
        y={1040 + starScroll * 0.25}
        w={1320}
        h={360}
        color="#2e3d82"
        seed="neb2"
        rot={6}
        amp={18}
        rimWidth={0}
        shadow={false}
      />

      {/* Twinkling cut-paper & foil stars */}
      <Scraps seed="spacestars" n={52} size={13} rise={-starScroll * 1.1} colors={['#fffdf5', pal.sun, '#9ce5f4', pal.accent5]} />

      {/* Cratered paper Moon (left) */}
      <div style={{position: 'absolute', left: 0, top: starScroll * 0.35, width: W, height: H}}>
        <Paper x={80} y={240} w={260} h={260} color="#f5ebd1" seed="moon" pts={circle(130)} amp={5}>
          <div style={{position: 'absolute', left: 55, top: 60, width: 58, height: 58, borderRadius: '50%', backgroundColor: '#dfd1b0'}} />
          <div style={{position: 'absolute', left: 145, top: 130, width: 42, height: 42, borderRadius: '50%', backgroundColor: '#dfd1b0'}} />
          <div style={{position: 'absolute', left: 75, top: 165, width: 30, height: 30, borderRadius: '50%', backgroundColor: '#dfd1b0'}} />
        </Paper>
      </div>

      {/* Ringed cardboard Saturn (right) */}
      <div style={{position: 'absolute', left: 0, top: starScroll * 0.55 - 120, width: W, height: H}}>
        <Paper x={730} y={480} w={250} h={250} color="" face={foil(pal.accent2)} seed="saturn" pts={circle(125)} amp={5} />
        <Svg>
          <ellipse
            cx={855}
            cy={605}
            rx={210}
            ry={44}
            transform="rotate(-18 855 605)"
            fill="none"
            stroke={pal.accent1}
            strokeWidth={24}
          />
          <ellipse
            cx={855}
            cy={605}
            rx={210}
            ry={44}
            transform="rotate(-18 855 605)"
            fill="none"
            stroke={CREAM}
            strokeWidth={6}
            strokeDasharray="20 12"
          />
        </Svg>
      </div>

      {/* Launchpad ground scrolls away on liftoff */}
      {launchpad && (
        <div style={{position: 'absolute', left: 0, top: climb * 1100, width: W, height: H}}>
          <Paper x={-80} y={1560} w={1240} h={460} color="" face={cardboard('#8c6b4d')} seed="pad" rot={-2} amp={14} />
          {/* Launch smoke clouds */}
          {Array.from({length: 9}, (_, i) => {
            const puffSpread = at(f, [6, 30], [0.4, 1.5]);
            const px = 540 + (i - 4) * 115 * puffSpread;
            const py = 1520 + (i % 2) * 55 - Math.abs(i - 4) * 12;
            const rr = 85 + (i % 3) * 28;
            return <Disc key={i} x={px} y={py} r={rr} color={i % 2 === 0 ? '#fffaf0' : '#f2e8d4'} seed={`sm${i}`} />;
          })}
        </div>
      )}

      {/* Corrugated Cardboard Paper Rocket */}
      <div
        style={{
          position: 'absolute',
          left: rocketX,
          top: rocketY,
          transform: `rotate(${rocketRot}deg)`,
        }}
      >
        {/* Roaring tissue-paper exhaust flame */}
        <Svg>
          <g transform={`translate(0 280) scale(${cycle(f, [0.95, 1.15, 1.05, 1.25])})`}>
            <polygon
              points={svgPts(roughen([[-105, 0], [105, 0], [65, 210], [0, 340], [-70, 200]], `fl1${f}`, 12))}
              fill={pal.accent1}
              stroke={CREAM}
              strokeWidth={10}
            />
            <polygon
              points={svgPts(roughen([[-62, 0], [62, 0], [34, 150], [0, 235], [-38, 145]], `fl2${f}`, 9))}
              fill={pal.accent2}
            />
            <polygon points={svgPts(roughen([[-28, 0], [28, 0], [0, 125]], `fl3${f}`, 6))} fill="#fff8dc" />
          </g>
        </Svg>

        {/* Left & Right corrugated fins */}
        <Paper
          x={-265}
          y={110}
          w={150}
          h={210}
          color={pal.accent1}
          seed="rfinL"
          amp={5}
          pts={[[150, 0], [150, 190], [0, 210], [30, 80]]}
        />
        <Paper
          x={115}
          y={110}
          w={150}
          h={210}
          color={pal.accent1}
          seed="rfinR"
          amp={5}
          pts={[[0, 0], [120, 80], [150, 210], [0, 190]]}
        />

        {/* Cardboard rocket fuselage */}
        <Paper
          x={-165}
          y={-340}
          w={330}
          h={630}
          color=""
          face={cardboard('#e8d9be')}
          seed="rbody"
          amp={6}
          pts={[
            [165, 0],
            [270, 130],
            [315, 290],
            [305, 580],
            [250, 630],
            [80, 630],
            [25, 580],
            [15, 290],
            [60, 130],
          ]}
        >
          {/* Red nose stripe & bottom band */}
          <div style={{position: 'absolute', left: 0, top: 0, width: 330, height: 155, ...tex(pal.accent1)}} />
          <div style={{position: 'absolute', left: 0, top: 530, width: 330, height: 55, ...tex(pal.accent3)}} />
        </Paper>

        {/* Big circular brass porthole with Hero peeking out! */}
        <Paper x={-135} y={-110} w={270} h={270} color="" face={foil(pal.accent2)} seed="portRim" pts={circle(135)} amp={4} />
        <div
          style={{
            position: 'absolute',
            left: -108,
            top: -83,
            width: 216,
            height: 216,
            borderRadius: '50%',
            overflow: 'hidden',
            backgroundColor: '#1b2654',
            boxShadow: 'inset 0 8px 18px rgba(0,0,0,0.45)',
          }}
        >
          <Me x={108} y={120} size={235} rot={jit('rkme', f, 3)} pose="happy" />
          {/* Curved glass reflection highlight */}
          <div
            style={{
              position: 'absolute',
              left: 24,
              top: 18,
              width: 72,
              height: 36,
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.28)',
              transform: 'rotate(-28deg)',
            }}
          />
        </div>
      </div>

      {/* Headline pops in once airborne */}
      {headline.trim() && f >= 18 && (
        <CutText
          text={headline}
          y={135}
          scale={0.85}
          colors={[pal.sun, pal.accent1, '#5fd0c5', '#f58fb6']}
          staggerFrom={18}
          staggerStep={1}
          seed="spTxt"
        />
      )}
    </Shake>
  );
};

// =========================================================================
// NEW SCENE B: POLAROID INSTANT SNAP & WASHI TAPE (60 frames = 2.0s)
// =========================================================================
export const PolaroidScene: React.FC<{caption?: string; badge?: string}> = ({
  caption = 'GOOD VIBES!',
  badge = 'SNAP!',
}) => {
  const f = useStep();
  const pal = usePalette();

  // Frame slides onto craft desk (0..12), flash at f=15, develops (18..36), taped (30..45)
  const slideY = at(f, [0, 12], [1150, 0]);
  const cardRot = at(f, [0, 12], [-18, -3]) + jit('polR', f, 0.7);
  const flash = f >= 15 && f < 21;
  const dev = at(f, [18, 39], [0, 1]);
  const taped1 = f >= 30;
  const taped2 = f >= 36;
  const hand1Off = at(f, [27, 33, 39], [700, 0, 760]);
  const hand2Off = at(f, [33, 39, 45], [-700, 0, -760]);

  return (
    <Shake impacts={[15]} amp={10}>
      <Sfx name="whoosh_2" from={0} volume={0.75} />
      <Sfx name="shutter" from={15} volume={0.95} />
      <Sfx name="tape" from={30} volume={0.8} />
      <Sfx name="tape" from={36} volume={0.75} rate={1.08} />
      <Sfx name="pop_2" from={42} volume={0.7} />

      {/* Warm kraft desk + decorative torn accent papers */}
      <AbsoluteFill style={kraft('#cfa778')} />
      <Paper x={-90} y={-80} w={580} h={460} color={pal.sky} seed="pk1" rot={-9} amp={10} />
      <Paper x={640} y={1440} w={560} h={580} color={pal.accent1} seed="pk2" rot={11} amp={10} />
      <Paper x={-80} y={1480} w={460} h={480} color={pal.accent4} seed="pk3" rot={-6} amp={10} />
      <Scraps seed="polsc" n={26} colors={[pal.cream, pal.sun, pal.accent1, pal.skySoft, '#ffffff']} />

      {/* Polaroid Instant Photo Frame */}
      <div
        style={{
          position: 'absolute',
          left: 130,
          top: 310 + slideY,
          width: 820,
          height: 1020,
          transform: `rotate(${cardRot}deg)`,
        }}
      >
        <Paper x={0} y={0} w={820} h={1020} color="#fffdf7" seed="polCard" amp={4} rimWidth={8}>
          {/* Photo development window */}
          <div
            style={{
              position: 'absolute',
              left: 56,
              top: 60,
              width: 708,
              height: 708,
              overflow: 'hidden',
              backgroundColor: '#1f202c',
              boxShadow: 'inset 0 5px 14px rgba(0,0,0,0.35)',
            }}
          >
            {f >= 15 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  filter: `brightness(${0.22 + 0.78 * dev}) sepia(${(1 - dev) * 0.75}) contrast(${0.85 + 0.15 * dev})`,
                }}
              >
                {/* Cute sunny collage sky inside the Polaroid */}
                <AbsoluteFill style={tex(pal.skySoft)} />
                <Disc x={135} y={135} r={85} color={pal.sun} seed="polSun" />
                <Paper x={-40} y={480} w={820} h={300} color={pal.accent4} seed="polHill" rot={-4} amp={10} />
                <Me x={354} y={395} size={470} rot={jit('polMe', f, 2.5)} pose="happy" />
                <Scraps seed="polIn" n={16} x={354} y={354} rx={320} ry={320} size={16} />
              </div>
            )}
          </div>

          {/* Caption on bottom Polaroid chin */}
          {caption.trim() && f >= 30 && (
            <div style={{position: 'absolute', left: 0, top: 805, width: 820, height: 190}}>
              <CutText
                text={caption}
                x={410}
                y={28}
                scale={0.58}
                maxWidth={700}
                colors={['#2b334e', pal.accent1, pal.accent3]}
                rimColor="#fffdf7"
                staggerFrom={30}
                staggerStep={1}
                seed="polCap"
              />
            </div>
          )}
        </Paper>

        {/* Washi tape strips pinned by hands */}
        {taped1 && (
          <WashiTape x={75} y={14} w={250} h={64} color={pal.accent2} rot={-34} seed="ptape1" pattern="stripes" />
        )}
        {taped2 && (
          <WashiTape x={745} y={18} w={250} h={64} color={pal.accent1} rot={30} seed="ptape2" pattern="dots" />
        )}
      </div>

      {/* Sticker badge pops cleanly on lower-right corner of the photo frame (above the caption) */}
      {badge.trim() && f >= 39 && (
        <StickerBadge text={badge} x={875} y={995} r={112} color={pal.accent1} rot={13} seed="polBdg" />
      )}

      {/* Hands placing the two corner tapes */}
      {f >= 27 && f < 42 && <Fingers x={225 + hand1Off} y={325} rot={-18} cuffColor={pal.accent3} />}
      {f >= 33 && f < 48 && <Fingers x={860 + hand2Off} y={335} rot={16} flip cuffColor={pal.accent3} />}

      {/* Bright camera flash burst */}
      {flash && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 42%, rgba(255,255,250,0.96) 0%, rgba(255,248,220,0.75) 55%, rgba(255,245,205,0.2) 100%)',
          }}
        />
      )}
    </Shake>
  );
};

// =========================================================================
// NEW SCENE C: SPINNING NEWSPAPER FRONT-PAGE REVEAL (60 frames = 2.0s)
// =========================================================================
export const NewspaperScene: React.FC<{
  paperName?: string;
  headline?: string;
  badge?: string;
}> = ({paperName = 'THE PAPER DAILY', headline = 'BIG NEWS!', badge = 'EXTRA!'}) => {
  const f = useStep();
  const pal = usePalette();

  // Classic spinning front page zooms from tiny to full-size (0..18) then settles!
  const spinning = f < 18;
  const scale = spinning ? at(f, [0, 15], [0.16, 1.06]) : [1.06, 0.98, 1.01][Math.max(0, Math.min(2, stepIdx(f, 18, 3)))] ?? 1;
  const rot = spinning ? at(f, [0, 15], [-720, -4]) : -2.5 + jit('npR', f, 0.6);

  return (
    <Shake impacts={[18, 27]} amp={14}>
      <Sfx name="spin" from={0} volume={0.85} />
      <Sfx name="thud" from={18} volume={0.95} />
      <Sfx name="pop_2" from={27} volume={0.85} />

      {/* Bold radial paper-burst background */}
      <Bg color={pal.accent1} />
      <Svg shadow={false}>
        {Array.from({length: 12}, (_, i) => {
          const a1 = (i / 12) * Math.PI * 2 + (f / 3) * 0.04;
          const a2 = a1 + Math.PI / 12;
          const R = 1600;
          return (
            <polygon
              key={i}
              points={`540,960 ${540 + Math.cos(a1) * R},${960 + Math.sin(a1) * R} ${540 + Math.cos(a2) * R},${960 + Math.sin(a2) * R}`}
              fill={pal.accent2}
              opacity={0.42}
            />
          );
        })}
      </Svg>

      {/* Spinning vintage newsprint front page */}
      <div
        style={{
          position: 'absolute',
          left: 85,
          top: 210,
          width: 910,
          height: 1460,
          transform: `scale(${scale}) rotate(${rot}deg)`,
          transformOrigin: 'center center',
        }}
      >
        <Paper x={0} y={0} w={910} h={1460} color="" face={newsprint('#efe7d4')} seed="newsPg" amp={7} rimWidth={10}>
          {/* Top Masthead */}
          <div
            style={{
              position: 'absolute',
              left: 42,
              top: 42,
              width: 826,
              height: 145,
              borderTop: '10px solid #22232c',
              borderBottom: '6px double #22232c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CutText
              text={paperName}
              x={413}
              y={26}
              scale={0.44}
              maxWidth={780}
              colors={['#22232c']}
              rimColor="#efe7d4"
              jitter={0.6}
              seed="mast"
            />
          </div>

          {/* Giant Front-Page Headline */}
          <div style={{position: 'absolute', left: 30, top: 215, width: 850, height: 220}}>
            <CutText
              text={headline}
              x={425}
              y={10}
              scale={0.95}
              maxWidth={820}
              colors={[pal.accent1, '#22232c']}
              rimColor="#efe7d4"
              jitter={1.4}
              seed="nhead"
            />
          </div>

          {/* Center Hero Photo Frame */}
          <div
            style={{
              position: 'absolute',
              left: 60,
              top: 445,
              width: 520,
              height: 540,
              backgroundColor: pal.skySoft,
              border: '8px solid #22232c',
              overflow: 'hidden',
            }}
          >
            <AbsoluteFill style={tex(pal.skySoft)} />
            <Disc x={420} y={100} r={70} color={pal.sun} seed="npSun" />
            <Me x={260} y={290} size={430} rot={jit('npMe', f, 3)} pose="surprised" />
          </div>
          <WashiTape x={85} y={455} w={175} h={48} color={pal.accent2} rot={-32} seed="npt1" pattern="stripes" />

          {/* Faux printed newspaper article columns (right side + bottom) */}
          <svg width={910} height={1460} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
            {/* Right column ink lines */}
            <rect x={615} y={450} width={235} height={26} fill="#22232c" />
            {Array.from({length: 14}, (_, i) => (
              <rect key={`rc${i}`} x={615} y={498 + i * 34} width={i % 4 === 3 ? 165 : 235} height={14} fill="#4a4640" opacity={0.72} />
            ))}
            {/* Horizontal rule */}
            <line x1={60} y1={1030} x2={850} y2={1030} stroke="#22232c" strokeWidth={5} />
            {/* 3 bottom columns */}
            {[0, 1, 2].map((col) => (
              <g key={col} transform={`translate(${60 + col * 270} 1065)`}>
                <rect x={0} y={0} width={220} height={22} fill="#22232c" />
                {Array.from({length: 9}, (_, row) => (
                  <rect
                    key={row}
                    x={0}
                    y={40 + row * 32}
                    width={row === 8 ? 140 : 235}
                    height={12}
                    fill="#4a4640"
                    opacity={0.68}
                  />
                ))}
              </g>
            ))}
          </svg>
        </Paper>
      </div>

      {/* Slammed red starburst EXTRA! badge positioned cleanly on the mid-right column below headline */}
      {badge.trim() && f >= 27 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transform: `scale(${[1.45, 0.92, 1.04, 1][Math.max(0, Math.min(3, stepIdx(f, 27, 3)))]})`,
            transformOrigin: '845px 1110px',
          }}
        >
          <StickerBadge text={badge} x={845} y={1110} r={136} color={pal.accent1} rot={14} seed="extraBdg" />
        </div>
      )}
    </Shake>
  );
};

// =========================================================================
// NEW SCENE D: HOT-AIR BALLOON & ORIGAMI MOUNTAINS (60 frames = 2.0s)
// =========================================================================
const OrigamiBird: React.FC<{x: number; y: number; size: number; color: string; flap: number}> = ({
  x,
  y,
  size,
  color,
  flap,
}) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    {/* Back wing */}
    <polygon points={`-10,0 -48,${-38 * flap} 14,-8`} fill="#e8dec8" stroke={CREAM} strokeWidth={3} />
    {/* Folded body */}
    <polygon points="-55,8 0,-12 60,4 8,18" fill={color} stroke={CREAM} strokeWidth={3} />
    {/* Front wing */}
    <polygon points={`-8,4 -28,${-54 * flap} 28,2`} fill={color} stroke={CREAM} strokeWidth={3} />
  </g>
);

const OrigamiMountain: React.FC<{x: number; peakY: number; w: number; leftColor: string; rightColor: string; seed: string}> = ({
  x,
  peakY,
  w,
  leftColor,
  rightColor,
  seed,
}) => (
  <Svg>
    <polygon
      points={svgPts(roughen([[x, H + 40], [x + w * 0.5, peakY], [x + w * 0.52, H + 40]], `${seed}l`, 6))}
      fill={leftColor}
      stroke={CREAM}
      strokeWidth={8}
    />
    <polygon
      points={svgPts(roughen([[x + w * 0.5, peakY], [x + w, H + 40], [x + w * 0.52, H + 40]], `${seed}r`, 6))}
      fill={rightColor}
      stroke={CREAM}
      strokeWidth={8}
    />
    {/* Paper snow cap */}
    <polygon
      points={svgPts(roughen([[x + w * 0.5, peakY], [x + w * 0.64, peakY + 135], [x + w * 0.52, peakY + 105], [x + w * 0.38, peakY + 145]], `${seed}s`, 4))}
      fill="#fffaf0"
    />
  </Svg>
);

export const BalloonScene: React.FC<{headline?: string}> = ({headline = ''}) => {
  const f = useStep();
  const pal = usePalette();
  const bx = 540 + at(f, [0, 57], [-110, 110]);
  const by = at(f, [0, 57], [960, 790]) + cycle(f, [-16, -4, 14, 2]);
  const brot = cycle(f, [-4, -1, 4, 1]);
  const flap = cycle(f, [1, 0.25, -0.8, 0.25]);

  return (
    <AbsoluteFill>
      <Sfx name="whoosh_2" from={0} volume={0.65} />
      <Sfx name="sparkle" from={27} volume={0.6} />

      <Bg color={pal.skySoft} />
      <Disc x={860} y={240} r={130} color={pal.sun} seed="balSun" />
      <Cloud x={60 + f * 1.4} y={220} w={370} seed="bcl1" />
      <Cloud x={650 - f * 1.1} y={480} w={340} seed="bcl2" />

      {/* Layered folded origami mountain peaks */}
      <OrigamiMountain x={-180 - f * 1.2} peakY={1120} w={860} leftColor="#8ab8c9" rightColor="#6492a8" seed="mt1" />
      <OrigamiMountain x={420 - f * 1.4} peakY={1060} w={920} leftColor="#7aa8b8" rightColor="#558296" seed="mt2" />
      <OrigamiMountain x={-80 - f * 2.5} peakY={1320} w={760} leftColor={pal.accent4} rightColor="#458a65" seed="mt3" />
      <OrigamiMountain x={460 - f * 2.8} peakY={1290} w={820} leftColor="#74bf96" rightColor="#4b966e" seed="mt4" />

      {/* Flapping paper origami cranes */}
      <Svg>
        <OrigamiBird x={140 + f * 9} y={430 + cycle(f, [-10, 0, 10, 0])} size={1.1} color={pal.cream} flap={flap} />
        <OrigamiBird x={-60 + f * 11} y={580 + cycle(f, [8, -6, -12, 4])} size={0.85} color={pal.sun} flap={-flap} />
        <OrigamiBird x={960 - f * 7} y={360 + cycle(f, [-8, 6, 10, -4])} size={0.75} color={pal.accent1} flap={flap} />
      </Svg>

      {/* Patchwork Torn-Paper Hot-Air Balloon + Woven Basket */}
      <div style={{position: 'absolute', left: bx, top: by, transform: `rotate(${brot}deg)`}}>
        {/* Twine ropes connecting envelope to basket */}
        <Svg>
          <g transform="translate(0 0)">
            <line x1={-75} y1={18} x2={-64} y2={235} stroke="#6e4b2c" strokeWidth={7} />
            <line x1={75} y1={18} x2={64} y2={235} stroke="#6e4b2c" strokeWidth={7} />
            <line x1={-25} y1={24} x2={-25} y2={235} stroke="#6e4b2c" strokeWidth={5} />
            <line x1={25} y1={24} x2={25} y2={235} stroke="#6e4b2c" strokeWidth={5} />
          </g>
        </Svg>

        {/* Hero riding happily inside the basket! */}
        <Me x={0} y={205} size={275} rot={jit('balMe', f, 3.5)} pose="happy" />

        {/* Woven kraft/cardboard basket in front of lower body */}
        <Paper
          x={-110}
          y={225}
          w={220}
          h={150}
          color=""
          face={cardboard('#c48f52')}
          seed="basket"
          amp={4}
          pts={[[0, 0], [220, 0], [198, 150], [22, 150]]}
        >
          <div style={{position: 'absolute', left: 0, top: 0, width: 220, height: 28, ...kraft('#9c6b36')}} />
        </Paper>

        {/* Balloon Envelope with colorful scalloped paper stripes */}
        <Paper
          x={-260}
          y={-510}
          w={520}
          h={540}
          color={pal.accent1}
          seed="balEnv"
          amp={7}
          pts={[
            [260, 0], [415, 40], [505, 165], [510, 305], [420, 445], [335, 540],
            [185, 540], [100, 445], [10, 305], [15, 165], [105, 40],
          ]}
        >
          {/* Decorative vertical colorful stripes + mid diamond ribbon */}
          <div style={{position: 'absolute', left: 105, top: 0, width: 100, height: 540, ...tex(pal.accent2)}} />
          <div style={{position: 'absolute', left: 205, top: 0, width: 110, height: 540, ...tex(pal.cream)}} />
          <div style={{position: 'absolute', left: 315, top: 0, width: 100, height: 540, ...tex(pal.accent4)}} />
          <div style={{position: 'absolute', left: 0, top: 240, width: 520, height: 54, ...tex(pal.accent3)}} />
        </Paper>
      </div>

      {/* Foreground low drifting cloud */}
      <Cloud x={-60 + f * 2.4} y={1630} w={480} seed="bcl3" />
      <Cloud x={640 + f * 2.0} y={1690} w={460} seed="bcl4" />

      {headline.trim() && f >= 12 && (
        <CutText
          text={headline}
          y={155}
          scale={0.82}
          colors={[pal.accent1, pal.accent3, pal.accent2, pal.accent4]}
          staggerFrom={12}
          staggerStep={2}
          seed="balTxt"
        />
      )}
    </AbsoluteFill>
  );
};
