import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {z} from 'zod';
import {baseCollageSchema, CollageProvider, DEFAULT_BASE_PROPS, PhotoSlot, usePalette} from './context';
import {BalloonScene, PolaroidScene} from './newScenes';
import {crumpleOutline, Firework} from './newyear';
import {
  at, Bgm, cardboard, circle, clip, CraftStage, CREAM, cycle, Fingers, foil, H, jit, kraft, Me, Paper, type Pt,
  rnd, roughen, Scraps, Sfx, SHADOW, Shake, stepIdx, svgPts, tex, useStep, W, WashiTape,
} from './paper';
import {Arm, Bg, Crumple, Disc, PocketScene, SurfScene, Svg} from './scenes';
import {TransitionOverlay} from './transitions';
import {CutText, StickerBadge} from './typography';

// =========================================================================
// TEMPLATE 4: LOVE NOTE (7s / 210 frames — SEAMLESS LOOP!)
// Sealed kraft envelope -> hands open wax heart seal -> hearts, planes & hero burst!
// =========================================================================
export const LOVE_FRAMES = 210;

export const loveNoteSchema = baseCollageSchema.extend({
  headline: z.string().default('LOVE YOU!'),
  subtitle: z.string().default('XOXO'),
});

export type LoveNoteProps = z.infer<typeof loveNoteSchema>;

export const DEFAULT_LOVE_NOTE_PROPS: LoveNoteProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'candy-pop',
  bgmTrack: 'bgm_chill',
  bgmVolume: 0.36,
  deskTitle: 'LOVE NOTE',
  deskSubtitle: 'PAPER ENVELOPE LOOP',
  headline: 'LOVE YOU!',
  subtitle: 'XOXO',
};

const HeartShape: React.FC<{x: number; y: number; size: number; color: string; rot?: number}> = ({
  x,
  y,
  size,
  color,
  rot = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${size / 100})`}>
    <path
      d="M0,38 C-55,-6 -95,-58 -44,-84 C-14,-98 0,-66 0,-66 C0,-66 14,-98 44,-84 C95,-58 55,-6 0,38Z"
      fill={color}
      stroke={CREAM}
      strokeWidth={12}
      strokeLinejoin="round"
    />
  </g>
);

const PaperPlane: React.FC<{x: number; y: number; scale: number; rot: number; color?: string}> = ({
  x,
  y,
  scale,
  rot,
  color = '#fffaf0',
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <polygon points="-75,-28 95,0 -55,48 -28,4" fill={color} stroke={CREAM} strokeWidth={5} />
    <polygon points="-28,4 95,0 -35,28" fill="#e6dcc6" />
  </g>
);

const LoveBackdrop: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={tex('#f4a6b8')} />
    <Paper x={-20} y={300} w={1120} h={1120} color="#ffd1dc" seed="lbd" pts={circle(560, 28)} />
    <Paper x={150} y={470} w={780} h={780} color="#fff2f5" seed="lbd2" pts={circle(390, 24)} />
    <Scraps seed="lbds" n={34} colors={['#ff5e78', '#ffd166', '#fffaf0', '#f48fb1']} />
  </AbsoluteFill>
);

const Envelope: React.FC<{openAmt: number}> = ({openAmt}) => (
  <AbsoluteFill>
    {/* Kraft envelope body */}
    <Paper x={115} y={620} w={850} h={620} color="" face={kraft('#e5c39c')} seed="envBody" amp={5} />
    {/* Folded diagonal front flaps */}
    <Svg>
      <polygon points="115,620 540,980 115,1240" fill="#dbb488" stroke={CREAM} strokeWidth={8} />
      <polygon points="965,620 540,980 965,1240" fill="#d4aa7c" stroke={CREAM} strokeWidth={8} />
      <polygon points="115,1240 540,920 965,1240" fill="#e8c8a2" stroke={CREAM} strokeWidth={8} />
      {/* Top triangular flap opens upward as openAmt goes 0 -> 1 */}
      <polygon
        points={`115,620 965,620 540,${985 - openAmt * 660}`}
        fill={openAmt > 0.5 ? '#f2d9b8' : '#e0b88c'}
        stroke={CREAM}
        strokeWidth={10}
      />
      {/* Crimson wax heart seal */}
      {openAmt < 0.65 && <HeartShape x={540} y={960 - openAmt * 180} size={115} color="#e3495a" rot={-6} />}
    </Svg>
  </AbsoluteFill>
);

const LoveBurstStage: React.FC<{f: number; props: LoveNoteProps}> = ({f, props}) => {
  const k = Math.max(0, stepIdx(f, 45, 3));
  const burst = [0.35, 0.92, 1.32, 0.94, 1.05][k] ?? 1;
  const hop = f >= 63 ? cycle(f, [0, -32, -44, -16]) : 0;
  const heroY = at(f, [45, 54], [940, 1020]) + hop;
  const raiseK = Math.max(0, Math.min(3, stepIdx(f, 63, 3)));
  const raise = f >= 63 ? [115, 68, 36, 46][raiseK] : null;

  return (
    <AbsoluteFill>
      <Bg color="#ff8fab" />
      <Paper x={-80} y={1420} w={1240} h={580} color="#e85d75" seed="lflr" rot={-3} amp={14} />
      {/* Giant layered torn-paper heart backdrop behind Hero */}
      <Svg>
        <HeartShape x={540} y={1150} size={560} color="#ffd1dc" rot={jit('lhb', f, 1.5)} />
        <HeartShape x={540} y={1125} size={440} color="#fff7f9" rot={jit('lhb2', f, 1.5)} />
        {/* Floating cut-paper hearts */}
        {Array.from({length: 10}, (_, i) => {
          const hx = 100 + ((i * 213) % 880);
          const hy = ((1800 - f * (11 + (i % 4) * 3) + i * 210) % 2100 + 2100) % 2100 - 100;
          const sz = 58 + (i % 3) * 26;
          const col = ['#e3495a', '#ff5e78', '#ffd166', '#fffaf0'][i % 4];
          return <HeartShape key={i} x={hx} y={hy} size={sz} color={col} rot={-18 + (i % 5) * 9} />;
        })}
        {/* Flying paper airplanes */}
        <PaperPlane x={-80 + f * 10} y={560 - f * 2.2} scale={1.15} rot={-16} />
        <PaperPlane x={1160 - f * 9} y={760 - f * 1.6} scale={0.95} rot={192} color="#ffe3ec" />
      </Svg>

      {f >= 45 && (
        <>
          {raise !== null && (
            <>
              <Arm x={430} y={heroY + 100} angle={-raise} />
              <Arm x={650} y={heroY + 100} angle={raise} />
            </>
          )}
          <Me
            x={540}
            y={heroY}
            size={580}
            sx={burst}
            sy={burst}
            rot={[-20, -8, 6, -2, 1][k] ?? jit('lhero', f, 3.2)}
            pose="happy"
          />
        </>
      )}

      {props.headline.trim() && f >= 54 && (
        <CutText
          text={props.headline}
          y={200}
          scale={0.92}
          colors={['#fffaf0', '#ffd166', '#ffecf1']}
          rimColor="#c9364e"
          staggerFrom={54}
          staggerStep={1}
          dropIn
          seed="lvH"
        />
      )}
      {props.subtitle.trim() && f >= 72 && (
        <StickerBadge text={props.subtitle} x={860} y={1450} r={126} color="#ffd166" textColor="#c9364e" rot={14} seed="lvBdg" />
      )}
      <Scraps seed="lvconf" n={46} size={20} rise={-f * 18} colors={['#fffaf0', '#ffd166', '#ff5e78', '#ffd1dc']} />
    </AbsoluteFill>
  );
};

const LoveShow: React.FC<{props: LoveNoteProps}> = ({props}) => {
  const f = useStep();
  if (f < 12 || f >= 186) {
    const half = (f >= 6 && f < 12) || (f >= 186 && f < 198);
    const r = half ? (f >= 192 && f < 198 ? 285 : 355) : 235;
    return (
      <AbsoluteFill>
        <LoveBackdrop />
        <Crumple r={r} seed={half ? 'half' : 'ball'} rot={jit('lvr', f, 13)} depth={half ? 60 : 80} />
        {f >= 186 && f < 201 && (
          <>
            <Fingers x={540 + r - 20 + at(f, [186, 192, 201], [0, 0, 900])} y={860} />
            <Fingers x={540 - r + 20 - at(f, [186, 192, 201], [0, 0, 900])} y={860} flip />
          </>
        )}
      </AbsoluteFill>
    );
  }
  if (f < 45) {
    const s = [0.76, 1.05][Math.max(0, stepIdx(f, 12, 3))] ?? 1;
    const openAmt = f >= 30 ? at(f, [30, 42], [0.1, 1]) : 0;
    return (
      <AbsoluteFill>
        <LoveBackdrop />
        <AbsoluteFill style={{transform: `scale(${s}) rotate(${jit('env', f, 0.9)}deg)`, transformOrigin: '540px 930px'}}>
          <Envelope openAmt={openAmt} />
        </AbsoluteFill>
        {f >= 21 && <Fingers x={780 + at(f, [21, 30, 42], [720, 0, 140])} y={930 - openAmt * 380} rot={-22} />}
      </AbsoluteFill>
    );
  }
  if (f < 171) {
    return (
      <Shake impacts={[45]} amp={13}>
        <LoveBurstStage f={f} props={props} />
        {f >= 165 && (
          <>
            <Fingers x={at(f, [165, 171], [1700, 1040])} y={860} />
            <Fingers x={at(f, [165, 171], [-620, 40])} y={860} flip />
          </>
        )}
      </Shake>
    );
  }
  const k = Math.max(0, Math.min(4, stepIdx(f, 171, 3)));
  const t = [0.2, 0.4, 0.6, 0.77, 0.9][k];
  const outline = crumpleOutline(t);
  const rim = outline.map(([x, y]): Pt => [540 + (x - 540) * 1.035, 860 + (y - 860) * 1.025]);
  const edge = at(t * 100, [0, 100], [540, 340]);
  return (
    <AbsoluteFill>
      <LoveBackdrop />
      <AbsoluteFill style={{filter: SHADOW}}>
        <AbsoluteFill style={{...tex(CREAM), clipPath: clip(rim)}} />
        <AbsoluteFill style={{clipPath: clip(outline)}}>
          <AbsoluteFill style={{transform: `scale(${1 - 0.5 * t})`, transformOrigin: '540px 860px'}}>
            <LoveBurstStage f={168} props={props} />
          </AbsoluteFill>
          <AbsoluteFill style={{opacity: t * 0.85, mixBlendMode: 'multiply'}}>
            <Crumple r={900 - 500 * t} seed="lsq" rot={t * 40} depth={110} />
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      <Fingers x={540 + edge * (1 - t) + 320 * t} y={860} />
      <Fingers x={540 - edge * (1 - t) - 320 * t} y={860} flip />
    </AbsoluteFill>
  );
};

export const LoveNote: React.FC<Partial<LoveNoteProps>> = (rawProps) => {
  const props: LoveNoteProps = {
    ...DEFAULT_LOVE_NOTE_PROPS,
    ...rawProps,
    poses: {...DEFAULT_LOVE_NOTE_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#f4a6b8">
        <Bgm seamless />
        <LoveShow props={props} />
        <Sfx name="rustle" from={0} volume={0.85} />
        <Sfx name="pop" from={12} volume={0.8} />
        <Sfx name="tape" from={30} volume={0.75} />
        <Sfx name="pop_2" from={45} volume={0.95} />
        <Sfx name="sparkle" from={48} volume={0.85} />
        <Sfx name="cheer" from={54} volume={0.7} />
        <Sfx name="rustle_2" from={171} volume={0.95} />
        <Sfx name="rustle_3" from={183} volume={0.9} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// TEMPLATE 5: VINYL GROOVE (7s / 210 frames — SEAMLESS LOOP!)
// Sleeve slides off spinning paper vinyl -> tonearm drops -> hero grooves + EQ bars!
// =========================================================================
export const VINYL_FRAMES = 210;

export const vinylSchema = baseCollageSchema.extend({
  headline: z.string().default('ON REPEAT!'),
  badge: z.string().default('SIDE A'),
});

export type VinylProps = z.infer<typeof vinylSchema>;

export const DEFAULT_VINYL_PROPS: VinylProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'sunset-craft',
  bgmTrack: 'bgm_retro',
  bgmVolume: 0.38,
  deskTitle: 'VINYL GROOVE',
  deskSubtitle: 'RETRO PAPER RECORD',
  headline: 'ON REPEAT!',
  badge: 'SIDE A',
};

const MusicNote: React.FC<{x: number; y: number; color: string; scale?: number}> = ({x, y, color, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path
      d="M-24,20 a18,14 0 1,1 26,-12 V-44 L36,-54 V12 a18,14 0 1,1 -10,-12 V-34 L-4,-25 V20Z"
      fill={color}
      stroke={CREAM}
      strokeWidth={7}
      strokeLinejoin="round"
    />
  </g>
);

const VinylShow: React.FC<{props: VinylProps}> = ({props}) => {
  const f = useStep();
  const pal = usePalette();

  // Seamless sleeve slide: covers vinyl at f=0..15, slides left away (15..30), slides back (180..204)
  const sleeveX =
    f < 15
      ? 0
      : f < 33
      ? at(f, [15, 30], [0, -1180])
      : f >= 180
      ? at(f, [180, 198], [-1180, 0])
      : -1180;

  const spinning = f >= 24 && f < 186;
  const spinDeg = spinning ? (f - 24) * 9 : 0;
  const armRot = f < 24 ? -34 : f < 36 ? at(f, [24, 33], [-34, -8]) : f >= 174 ? at(f, [174, 183], [-8, -34]) : -8;
  const beatBounce = spinning ? cycle(f, [1.0, 1.07, 1.0, 0.96]) : 1;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={kraft('#c89c6c')} />
      {/* Retro paper turntable deck */}
      <Paper x={65} y={360} w={950} h={1140} color="" face={cardboard('#e4d5b7')} seed="deck" amp={6} />
      {/* Subtle pastel accent bands */}
      <Paper x={-60} y={-50} w={1200} h={280} color={pal.accent3} seed="vtop" rot={-2} amp={10} />
      <Paper x={-60} y={1620} w={1200} h={360} color={pal.accent1} seed="vbot" rot={2} amp={10} />

      {/* Spinning Cut-Paper Vinyl Platter */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 930,
          transform: `rotate(${spinDeg}deg)`,
        }}
      >
        <Paper x={-415} y={-415} w={830} h={830} color="#22232c" seed="vinyl" pts={circle(415, 32)} amp={4} />
        <Svg>
          {[360, 315, 270, 235].map((rr) => (
            <circle key={rr} cx={0} cy={0} r={rr} fill="none" stroke="#3c3e4f" strokeWidth={5} strokeDasharray="160 40" />
          ))}
        </Svg>
        {/* Colorful center vinyl label */}
        <Paper x={-215} y={-215} w={430} h={430} color="" face={foil(pal.accent2)} seed="vlab" pts={circle(215, 24)} amp={4} />
      </div>

      {/* Hero grooving upright right inside the spinning record label! */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 185,
          top: 930 - 185,
          width: 370,
          height: 370,
          borderRadius: '50%',
          overflow: 'hidden',
          transform: `scale(${beatBounce})`,
        }}
      >
        <Me x={185} y={195} size={350} rot={spinning ? cycle(f, [-6, 4, 6, -4]) : 0} pose="happy" />
      </div>

      {/* Paper Turntable Tonearm */}
      <Svg>
        <g transform={`translate(905 510) rotate(${armRot})`}>
          <circle r={54} fill="#8b8e9c" stroke={CREAM} strokeWidth={10} />
          <path d="M0,0 L-12,350 L-85,445" fill="none" stroke="#d9dce3" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={-112} y={425} width={54} height={82} rx={10} transform="rotate(32 -85 450)" fill={pal.accent1} stroke={CREAM} strokeWidth={8} />
        </g>
      </Svg>

      {/* Dancing paper equalizer bars along bottom */}
      {spinning && (
        <Svg>
          {Array.from({length: 11}, (_, i) => {
            const hBar = 70 + Math.round(rnd(`eq${i}:${f}`) * 190);
            const col = [pal.accent2, pal.sun, pal.cream, pal.accent4, '#5fd0c5'][i % 5];
            return (
              <rect
                key={i}
                x={95 + i * 82}
                y={1840 - hBar}
                width={58}
                height={hBar}
                rx={10}
                fill={col}
                stroke={CREAM}
                strokeWidth={7}
              />
            );
          })}
        </Svg>
      )}

      {/* Floating cut-paper music notes */}
      {spinning && (
        <Svg>
          {Array.from({length: 7}, (_, i) => {
            const nx = 120 + i * 140 + cycle(f, [-12, 12]);
            const ny = ((1500 - (f - 24) * (13 + (i % 3) * 4) + i * 240) % 1500 + 1500) % 1500 + 160;
            return <MusicNote key={i} x={nx} y={ny} color={[pal.sun, pal.accent1, pal.accent4, '#fffaf0'][i % 4]} scale={0.95} />;
          })}
        </Svg>
      )}

      {/* Headline */}
      {props.headline.trim() && (
        <CutText
          text={props.headline}
          y={90}
          scale={0.82}
          colors={[pal.sun, pal.cream, pal.accent2]}
          rimColor={pal.accent3}
          seed="vnH"
        />
      )}

      {/* Album Sleeve that slides off & back on for a seamless loop */}
      {sleeveX > -1150 && (
        <div style={{position: 'absolute', left: sleeveX, top: 0, width: W, height: H}}>
          <Paper x={95} y={485} w={890} h={890} color={pal.accent1} seed="vslv" amp={6}>
            <Disc x={445} y={445} r={280} color={pal.sun} seed="vslvD" />
            <div style={{position: 'absolute', left: 45, top: 345, width: 800, height: 220}}>
              <CutText text={props.badge || 'SIDE A'} x={400} y={20} scale={0.95} colors={[pal.accent3]} rimColor={CREAM} seed="slvT" />
            </div>
          </Paper>
          <Fingers x={920} y={930} rot={-6} cuffColor={pal.accent4} />
        </div>
      )}
    </AbsoluteFill>
  );
};

export const VinylGroove: React.FC<Partial<VinylProps>> = (rawProps) => {
  const props: VinylProps = {
    ...DEFAULT_VINYL_PROPS,
    ...rawProps,
    poses: {...DEFAULT_VINYL_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#c89c6c">
        <Bgm seamless />
        <VinylShow props={props} />
        <Sfx name="whoosh_2" from={15} volume={0.8} />
        <Sfx name="pop" from={30} volume={0.75} />
        <Sfx name="crackle" from={33} volume={0.4} />
        <Sfx name="sparkle" from={42} volume={0.65} />
        <Sfx name="whoosh" from={180} volume={0.8} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// TEMPLATE 6: MAGAZINE COVER STAR (6s / 180 frames)
// Camera flash -> spinning pop-culture paper magazine cover + stickers + tape!
// =========================================================================
export const MAG_FRAMES = 180;

export const magazineSchema = baseCollageSchema.extend({
  magazineName: z.string().default('PAPER STAR'),
  headline: z.string().default('COVER ICON!'),
  badge: z.string().default('#1 HIT'),
});

export type MagazineProps = z.infer<typeof magazineSchema>;

export const DEFAULT_MAGAZINE_PROPS: MagazineProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'candy-pop',
  bgmTrack: 'bgm_retro',
  bgmVolume: 0.36,
  deskTitle: 'MAGAZINE STAR',
  deskSubtitle: 'COVER SHOOT EDITION',
  magazineName: 'PAPER STAR',
  headline: 'COVER ICON!',
  badge: '#1 HIT',
};

const MagazineShow: React.FC<{props: MagazineProps}> = ({props}) => {
  const f = useStep();
  const pal = usePalette();
  const introSpin = f < 18;
  const s = introSpin ? at(f, [0, 15], [0.22, 1.05]) : [1.05, 0.98, 1.01][Math.max(0, Math.min(2, stepIdx(f, 18, 3)))] ?? 1;
  const rot = introSpin ? at(f, [0, 15], [-360, -2]) : -1.5 + jit('mgR', f, 0.5);
  const flash = f >= 24 && f < 30;

  return (
    <Shake impacts={[18, 24, 60]} amp={12}>
      <Sfx name="spin" from={0} volume={0.8} />
      <Sfx name="thud" from={18} volume={0.9} />
      <Sfx name="shutter" from={24} volume={0.95} />
      <Sfx name="tape" from={45} volume={0.75} />
      <Sfx name="pop_2" from={60} volume={0.85} />
      <Sfx name="sparkle" from={75} volume={0.7} />

      <Bg color={pal.accent5} />
      <Paper x={-100} y={1380} w={1280} h={620} color={pal.accent2} seed="mgB" rot={-4} amp={14} />

      {/* Glossy-Paper Magazine Cover */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 130,
          width: 940,
          height: 1640,
          transform: `scale(${s}) rotate(${rot}deg)`,
          transformOrigin: 'center center',
        }}
      >
        <Paper x={0} y={0} w={940} h={1640} color={pal.skySoft} seed="mgCv" amp={5} rimWidth={12}>
          {/* Big Magazine Masthead behind hero's top */}
          <div style={{position: 'absolute', left: 20, top: 45, width: 900, height: 220}}>
            <CutText
              text={props.magazineName}
              x={450}
              y={10}
              scale={1.08}
              maxWidth={860}
              colors={[pal.accent1, pal.night]}
              rimColor={CREAM}
              seed="mgMst"
            />
          </div>
          {/* Bold color circle backdrop behind Hero */}
          <Disc x={470} y={880} r={370} color={pal.sun} seed="mgCir" />
          {/* Hero Portrait */}
          <Me
            x={470}
            y={860 + cycle(f, [0, -14, -22, -10])}
            size={690}
            rot={jit('mgMe', f, 2.2)}
            pose="happy"
          />

          {/* Issue callout strips */}
          {f >= 48 && (
            <div style={{position: 'absolute', left: 30, top: 1210, width: 880, height: 180}}>
              <CutText
                text={props.headline}
                x={440}
                y={10}
                scale={0.82}
                maxWidth={820}
                colors={['#fffaf0']}
                rimColor={pal.accent1}
                bannerColor={pal.accent1}
                staggerFrom={48}
                staggerStep={1}
                seed="mgHd"
              />
            </div>
          )}

          {/* Cute cut-paper barcode sticker bottom-left */}
          <Paper x={48} y={1425} w={215} h={145} color="#fffdf7" seed="barc" amp={3} rimWidth={4}>
            <svg width={215} height={145}>
              {[18, 30, 46, 56, 72, 82, 92, 108, 120, 134, 144, 160, 174, 188].map((bx, i) => (
                <rect key={bx} x={bx} y={20} width={i % 3 === 0 ? 8 : 4} height={95} fill="#22232c" />
              ))}
            </svg>
          </Paper>

          {/* Corner Washi Tapes */}
          {f >= 45 && <WashiTape x={80} y={25} w={220} h={54} color={pal.accent2} rot={-32} seed="mgT1" pattern="stripes" />}
          {f >= 51 && <WashiTape x={860} y={1610} w={210} h={52} color={pal.accent4} rot={-28} seed="mgT2" pattern="dots" />}
        </Paper>
      </div>

      {/* Starburst #1 HIT badge */}
      {props.badge.trim() && f >= 60 && (
        <StickerBadge text={props.badge} x={855} y={485} r={136} color={pal.accent1} rot={13} seed="mgBdg" />
      )}

      {/* Celebratory fireworks & sparkles */}
      <Firework f={f} x={190} y={540} t0={75} color={pal.sun} />
      <Firework f={f} x={880} y={1080} t0={105} color={pal.accent4} />
      {f >= 30 && <Scraps seed="mgSc" n={44} size={18} rise={-f * 16} colors={[pal.sun, pal.accent1, '#fffaf0', pal.accent4]} />}

      {flash && (
        <AbsoluteFill style={{background: 'radial-gradient(circle, rgba(255,255,250,0.95) 0%, rgba(255,248,220,0.4) 100%)'}} />
      )}
    </Shake>
  );
};

export const MagazineCover: React.FC<Partial<MagazineProps>> = (rawProps) => {
  const props: MagazineProps = {
    ...DEFAULT_MAGAZINE_PROPS,
    ...rawProps,
    poses: {...DEFAULT_MAGAZINE_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#b388eb">
        <Bgm />
        <MagazineShow props={props} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// TEMPLATE 7: SCRAPBOOK POLAROID REEL (8s / 240 frames)
// Cozy page-flip journey: Polaroid Snap -> Hot-Air Balloon -> Surf -> Pocket Pop!
// =========================================================================
export const SCRAP_FRAMES = 240;

export const scrapbookSchema = baseCollageSchema.extend({
  caption: z.string().default('BEST DAY!'),
  finaleText: z.string().default('SO GOOD!'),
});

export type ScrapbookProps = z.infer<typeof scrapbookSchema>;

export const DEFAULT_SCRAPBOOK_PROPS: ScrapbookProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'botanical-sage',
  bgmTrack: 'bgm_chill',
  bgmVolume: 0.36,
  deskTitle: 'SCRAPBOOK REEL',
  deskSubtitle: 'COZY PAPER MEMORIES',
  caption: 'BEST DAY!',
  finaleText: 'SO GOOD!',
};

export const ScrapbookReel: React.FC<Partial<ScrapbookProps>> = (rawProps) => {
  const props: ScrapbookProps = {
    ...DEFAULT_SCRAPBOOK_PROPS,
    ...rawProps,
    poses: {...DEFAULT_SCRAPBOOK_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#faf4e6">
        <Bgm />
        <Sequence from={0} durationInFrames={60} name="polaroid">
          <PhotoSlot index={0}>
            <PolaroidScene caption={props.caption} badge="SNAP!" />
          </PhotoSlot>
        </Sequence>
        <Sequence from={60} durationInFrames={60} name="balloon">
          <PhotoSlot index={1}>
            <BalloonScene headline="DRIFTING..." />
          </PhotoSlot>
          <TransitionOverlay kind="flip" color="#faf4e6" accent="#e8b44c" seed="scr1" />
        </Sequence>
        <Sequence from={120} durationInFrames={60} name="surf">
          <PhotoSlot index={2}>
            <SurfScene />
          </PhotoSlot>
          <TransitionOverlay kind="tape" color="#b8d9c8" accent="#d96b52" seed="scr2" />
        </Sequence>
        <Sequence from={180} durationInFrames={60} name="pocket">
          <PhotoSlot index={3}>
            <PocketScene finaleText={props.finaleText} />
          </PhotoSlot>
          <TransitionOverlay kind="rip" color="#68b0a1" accent="#f5cf6e" seed="scr3" />
        </Sequence>
      </CraftStage>
    </CollageProvider>
  );
};
