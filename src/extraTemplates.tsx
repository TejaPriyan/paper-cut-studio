import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {z} from 'zod';
import {baseCollageSchema, CollageProvider, DEFAULT_BASE_PROPS, PhotoSlot, usePalette} from './context';
import {crumpleOutline, Firework} from './newyear';
import {
  at, Bgm, cardboard, circle, clip, CraftStage, CREAM, cycle, Fingers, foil, H, jit, kraft, Me, newsprint,
  notebook, Paper, type Pt, rnd, roughen, Scraps, Sfx, SHADOW, Shake, stepIdx, svgPts, tex, useStep, W, WashiTape,
} from './paper';
import {Arm, Bg, Cloud, Crumple, Disc, Svg} from './scenes';
import {TransitionOverlay} from './transitions';
import {CutText, SpeechBubble, StickerBadge} from './typography';

// =========================================================================
// 1. COMIC HERO POP (6s / 180 frames)
// Halftone pop-art comic panels, radial speed lines & bursting POW!/SUPER! stickers
// =========================================================================
export const COMIC_FRAMES = 180;
export const comicSchema = baseCollageSchema.extend({
  headline: z.string().default('SUPER!'),
  burstWord: z.string().default('POW!'),
});
export type ComicProps = z.infer<typeof comicSchema>;
export const DEFAULT_COMIC_PROPS: ComicProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'candy-pop',
  bgmTrack: 'bgm_arcade',
  bgmVolume: 0.34,
  deskTitle: 'COMIC HERO',
  deskSubtitle: 'HALFTONE PAPER POP',
  headline: 'SUPER!',
  burstWord: 'POW!',
};

const ComicShow: React.FC<{props: ComicProps}> = ({props}) => {
  const f = useStep();
  const pal = usePalette();
  const k = Math.max(0, stepIdx(f, 0, 3));
  const pop = [0.35, 1.25, 0.94, 1.05][k] ?? 1;
  const heroY = 980 + cycle(f, [0, -28, -42, -16]);
  const panelSpin = (f / 3) * 0.08;

  return (
    <Shake impacts={[0, 30, 66, 114]} amp={15}>
      <Sfx name="pow" from={0} volume={0.95} />
      <Sfx name="boing" from={30} volume={0.8} />
      <Sfx name="pow" from={66} volume={0.9} rate={1.12} />
      <Sfx name="sparkle" from={96} volume={0.75} />
      <Sfx name="cheer" from={114} volume={0.8} />

      {/* Bold halftone yellow/coral comic background + speed rays */}
      <Bg color={pal.sun} />
      <Svg shadow={false}>
        {Array.from({length: 16}, (_, i) => {
          const a1 = (i / 16) * Math.PI * 2 + panelSpin;
          const a2 = a1 + Math.PI / 16;
          return (
            <polygon
              key={i}
              points={`540,980 ${540 + Math.cos(a1) * 1650},${980 + Math.sin(a1) * 1650} ${540 + Math.cos(a2) * 1650},${980 + Math.sin(a2) * 1650}`}
              fill={i % 2 === 0 ? pal.accent1 : '#ffffff'}
              opacity={0.32}
            />
          );
        })}
      </Svg>

      {/* Torn comic-panel ink frame */}
      <Paper x={55} y={130} w={970} h={1660} color="" face={newsprint(pal.skySoft)} seed="cmFrm" amp={6} rimWidth={12}>
        <div
          style={{
            position: 'absolute',
            inset: 18,
            border: '12px solid #1d1a26',
            pointerEvents: 'none',
          }}
        />
      </Paper>

      {/* Hero bursting forward with comic arms */}
      <Arm x={420} y={heroY + 90} angle={cycle(f, [-45, -75, -35, -60])} />
      <Arm x={660} y={heroY + 90} angle={cycle(f, [45, 75, 35, 60])} />
      <Me x={540} y={heroY} size={620} sx={pop} sy={pop} rot={cycle(f, [-6, 4, 8, -3])} pose="surprised" />

      {/* Top Comic Title Banner */}
      <CutText
        text={props.headline}
        y={205}
        scale={1.08}
        colors={[pal.accent1, pal.sun, '#fffaf0']}
        rimColor="#1d1a26"
        staggerFrom={6}
        staggerStep={1}
        dropIn
        seed="cmH"
      />

      {/* Popping Comic Starburst Action Stickers */}
      {f >= 24 && (
        <StickerBadge text={props.burstWord || 'POW!'} x={225} y={640} r={145} color={pal.accent1} rot={-15} seed="cmPow" />
      )}
      {f >= 60 && (
        <StickerBadge text="BAM!" x={855} y={690} r={135} color={pal.accent2} textColor="#1d1a26" rot={14} seed="cmBam" />
      )}
      {f >= 96 && (
        <SpeechBubble text="SO COOL!" x={540} y={1520} w={620} h={175} color="#fffaf0" textColor="#1d1a26" seed="cmBub" />
      )}

      <Scraps seed="cmSc" n={42} size={22} rise={-f * 20} colors={[pal.accent1, pal.sun, '#1d1a26', '#fffaf0', pal.accent3]} />
    </Shake>
  );
};

export const ComicPop: React.FC<Partial<ComicProps>> = (rawProps) => {
  const props: ComicProps = {
    ...DEFAULT_COMIC_PROPS,
    ...rawProps,
    poses: {...DEFAULT_COMIC_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#ffe066">
        <Bgm />
        <ComicShow props={props} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// 2. RETRO PAPER ARCADE (7s / 210 frames — SEAMLESS LOOP!)
// Handheld cardboard Game Boy -> jumping hero grabs foil gold coins -> LEVEL UP!
// =========================================================================
export const ARCADE_FRAMES = 210;
export const arcadeSchema = baseCollageSchema.extend({
  headline: z.string().default('LEVEL UP!'),
});
export type ArcadeProps = z.infer<typeof arcadeSchema>;
export const DEFAULT_ARCADE_PROPS: ArcadeProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'sunset-craft',
  bgmTrack: 'bgm_arcade',
  bgmVolume: 0.34,
  deskTitle: 'PAPER ARCADE',
  deskSubtitle: '8-BIT CARDBOARD PLAY',
  headline: 'LEVEL UP!',
};

const ArcadeShow: React.FC<{props: ArcadeProps}> = ({props}) => {
  const f = useStep();
  const pal = usePalette();
  // Seamless jump cycle every 42 frames (210 = 5 clean jumps!)
  const phase = (f % 42) / 42;
  const jumpH = Math.sin(phase * Math.PI) * 210;
  const coinHit = phase > 0.35 && phase < 0.72;
  const btnPressA = phase > 0.1 && phase < 0.4;
  const btnPressB = phase > 0.55 && phase < 0.85;

  return (
    <Shake impacts={[18, 60, 102, 144, 186]} amp={8}>
      <Sfx name="boing" from={6} volume={0.65} />
      <Sfx name="coin" from={18} volume={0.85} />
      <Sfx name="boing" from={48} volume={0.65} />
      <Sfx name="coin" from={60} volume={0.85} />
      <Sfx name="powerup" from={102} volume={0.85} />
      <Sfx name="coin" from={144} volume={0.85} />
      <Sfx name="coin" from={186} volume={0.85} />

      <Bg color={pal.accent5} />
      <Scraps seed="arcBg" n={32} size={18} colors={[pal.sun, pal.accent1, pal.cream, pal.accent4]} />

      {/* Chunky Torn-Paper Handheld Console Body */}
      <Paper x={70} y={120} w={940} h={1680} color="#efe7d3" seed="arcBody" amp={7} rimWidth={12}>
        {/* Top colorful stripe */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 940, height: 110, ...tex(pal.accent3)}} />

        {/* Recessed Arcade Screen */}
        <div
          style={{
            position: 'absolute',
            left: 72,
            top: 155,
            width: 796,
            height: 820,
            backgroundColor: '#263459',
            border: '18px solid #2b2938',
            overflow: 'hidden',
          }}
        >
          <AbsoluteFill style={tex(pal.sky)} />
          <Cloud x={60 - (f * 2) % 900} y={70} w={260} seed="acl1" />
          <Cloud x={520 - (f * 2) % 900} y={160} w={230} seed="acl2" />

          {/* Floating brick question block */}
          <Paper x={298} y={240 - (coinHit ? 24 : 0)} w={160} h={140} color="" face={foil(pal.accent2)} seed="qblk" amp={3}>
            <CutText text="?" x={80} y={24} scale={0.58} colors={['#2b2938']} rimColor={pal.accent2} seed="qtxt" />
          </Paper>

          {/* Spinning Foil Gold Coin popping out of block */}
          {coinHit && (
            <Paper
              x={338}
              y={110 - (phase - 0.35) * 160}
              w={84}
              h={84}
              color=""
              face={foil('#ffd447')}
              seed="coinP"
              pts={circle(42)}
              amp={2}
            />
          )}

          {/* Paper ground bricks */}
          <Paper x={-20} y={670} w={840} h={170} color="" face={cardboard('#c96a48')} seed="agnd" amp={6} />
          <Paper x={-20} y={645} w={840} h={46} color={pal.accent4} seed="agrs" amp={5} />

          {/* Jumping Hero! */}
          <Me
            x={380}
            y={535 - jumpH}
            size={285}
            rot={cycle(f, [-5, 5, -3, 3])}
            sx={jumpH > 90 ? 0.94 : 1.05}
            sy={jumpH > 90 ? 1.08 : 0.95}
            pose="jump"
          />
        </div>

        {/* Arcade D-Pad (Left) & Bright A/B Paper Buttons (Right) */}
        <Svg>
          {/* D-Pad */}
          <g transform="translate(230 1270)">
            <rect x={-36} y={-105} width={72} height={210} rx={12} fill="#2b2938" stroke={CREAM} strokeWidth={10} />
            <rect x={-105} y={-36} width={210} height={72} rx={12} fill="#2b2938" stroke={CREAM} strokeWidth={10} />
            <circle r={24} fill="#4a485e" />
          </g>
          {/* A & B Buttons */}
          <g transform={`translate(620 1320) scale(${btnPressB ? 0.9 : 1})`}>
            <circle r={66} fill={pal.accent1} stroke={CREAM} strokeWidth={11} />
          </g>
          <g transform={`translate(765 1210) scale(${btnPressA ? 0.9 : 1})`}>
            <circle r={66} fill={pal.accent2} stroke={CREAM} strokeWidth={11} />
          </g>
          {/* Speaker vent slots */}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={390 + i * 42} y={1490} width={20} height={95} rx={10} transform="rotate(-18 450 1540)" fill="#b8ad98" />
          ))}
        </Svg>
      </Paper>

      {/* Headline banner across top */}
      <CutText
        text={props.headline}
        y={132}
        scale={0.72}
        colors={[pal.sun, '#fffaf0']}
        rimColor={pal.accent3}
        seed="arcH"
      />
      <StickerBadge text="1UP!" x={870} y={1085} r={105} color={pal.accent4} rot={12} seed="arc1up" />
    </Shake>
  );
};

export const ArcadePaper: React.FC<Partial<ArcadeProps>> = (rawProps) => {
  const props: ArcadeProps = {
    ...DEFAULT_ARCADE_PROPS,
    ...rawProps,
    poses: {...DEFAULT_ARCADE_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#a293cc">
        <Bgm seamless />
        <ArcadeShow props={props} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// 3. COZY COFFEE MUG (7s / 210 frames — SEAMLESS LOOP!)
// Warm notebook cafe desk + steaming paper mug with hero peeking cozily out!
// =========================================================================
export const COZY_FRAMES = 210;
export const cozySchema = baseCollageSchema.extend({
  headline: z.string().default('GOOD MORNING!'),
  mugWord: z.string().default('COZY'),
});
export type CozyProps = z.infer<typeof cozySchema>;
export const DEFAULT_COZY_PROPS: CozyProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'vintage-kraft',
  bgmTrack: 'bgm_lofi',
  bgmVolume: 0.36,
  deskTitle: 'COZY CUP',
  deskSubtitle: 'MORNING PAPER BREW',
  headline: 'GOOD MORNING!',
  mugWord: 'COZY',
};

const CozyShow: React.FC<{props: CozyProps}> = ({props}) => {
  const f = useStep();
  const pal = usePalette();
  const peekY = 890 + cycle(f, [0, -18, -28, -12]);
  const steamShift = (f * 6) % 240;

  return (
    <AbsoluteFill>
      <Sfx name="steam" from={12} volume={0.65} />
      <Sfx name="pop_2" from={45} volume={0.6} />
      <Sfx name="steam" from={114} volume={0.65} />
      <Sfx name="sparkle" from={150} volume={0.6} />

      {/* Warm kraft wood tabletop + taped notebook placemat */}
      <AbsoluteFill style={kraft('#c29463')} />
      <Paper x={65} y={130} w={950} h={1640} color="" face={notebook()} seed="czNb" rot={-1.2} amp={6} />
      <WashiTape x={145} y={135} w={230} h={54} color={pal.accent2} rot={-28} seed="czT1" pattern="stripes" />
      <WashiTape x={930} y={1750} w={220} h={52} color={pal.accent4} rot={-24} seed="czT2" pattern="dots" />

      {/* Rising curling cut-paper steam ribbons */}
      <Svg>
        {[380, 540, 700].map((sx, i) => {
          const yOff = (steamShift + i * 80) % 240;
          const op = Math.sin((yOff / 240) * Math.PI);
          return (
            <path
              key={sx}
              d={`M${sx},${720 - yOff} Q${sx - 44},${660 - yOff} ${sx + 10},${600 - yOff} Q${sx + 48},${540 - yOff} ${sx},${480 - yOff}`}
              fill="none"
              stroke={CREAM}
              strokeWidth={22}
              strokeLinecap="round"
              opacity={op * 0.9}
            />
          );
        })}
      </Svg>

      {/* Mug back rim + Hero peeking cozily inside! */}
      <Paper x={215} y={965} w={610} h={135} color="#523724" seed="mugIn" pts={circle(305, 22).map(([x, y]): Pt => [x, y * 0.22])} amp={3} />
      <Me x={520} y={peekY} size={460} rot={cycle(f, [-4, 2, 4, -2])} pose="happy" />

      {/* Ceramic Paper Mug Handle + Front Body */}
      <Svg>
        <path
          d="M800,1085 C965,1085 965,1370 790,1370"
          fill="none"
          stroke={CREAM}
          strokeWidth={74}
          strokeLinecap="round"
        />
        <path
          d="M800,1085 C965,1085 965,1370 790,1370"
          fill="none"
          stroke={pal.accent1}
          strokeWidth={50}
          strokeLinecap="round"
        />
      </Svg>
      <Paper
        x={205}
        y={1015}
        w={630}
        h={530}
        color={pal.accent1}
        seed="mugBody"
        amp={5}
        pts={[[0, 0], [630, 0], [595, 455], [515, 530], [115, 530], [35, 455]]}
      >
        <div style={{position: 'absolute', left: 0, top: 85, width: 630, height: 55, ...tex(pal.accent2)}} />
        <div style={{position: 'absolute', left: 65, top: 215, width: 500, height: 180}}>
          <CutText text={props.mugWord || 'COZY'} x={250} y={20} scale={0.78} colors={[CREAM]} rimColor={pal.accent1} seed="mugW" />
        </div>
      </Paper>

      {/* Saucer underneath */}
      <Paper
        x={120}
        y={1505}
        w={800}
        h={125}
        color={pal.cream}
        seed="saucer"
        pts={[[0, 35], [800, 35], [700, 125], [100, 125]]}
        amp={4}
      />

      {/* Top Headline */}
      <CutText
        text={props.headline}
        y={235}
        scale={0.76}
        colors={[pal.accent1, pal.accent3, pal.accent2]}
        rimColor="#fcf8ec"
        seed="czH"
      />
      <Scraps seed="czSc" n={26} size={18} rise={-f * 12} colors={[pal.sun, pal.accent1, pal.accent4, '#fffaf0']} />
    </AbsoluteFill>
  );
};

export const CozyCup: React.FC<Partial<CozyProps>> = (rawProps) => {
  const props: CozyProps = {
    ...DEFAULT_COZY_PROPS,
    ...rawProps,
    poses: {...DEFAULT_COZY_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#c29463">
        <Bgm seamless />
        <CozyShow props={props} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// 4. PAPER SNOWGLOBE (7s / 210 frames — SEAMLESS LOOP!)
// Paper hands enter & physically shake the snowglobe -> paper snowflakes swirl!
// =========================================================================
export const GLOBE_FRAMES = 210;
export const globeSchema = baseCollageSchema.extend({
  headline: z.string().default('MAGIC!'),
});
export type GlobeProps = z.infer<typeof globeSchema>;
export const DEFAULT_GLOBE_PROPS: GlobeProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'midnight-neon',
  bgmTrack: 'bgm_chill',
  bgmVolume: 0.36,
  deskTitle: 'PAPER GLOBE',
  deskSubtitle: 'WINTER SNOWGLOBE LOOP',
  headline: 'MAGIC!',
};

const GlobeShow: React.FC<{props: GlobeProps}> = ({props}) => {
  const f = useStep();
  const pal = usePalette();

  // Hands enter (18..36), shake globe vigorously (36..72), leave (72..90), calm snowfall (90..210)
  const shaking = f >= 36 && f < 72;
  const handOff = f < 18 ? 720 : f < 36 ? at(f, [18, 36], [720, 0]) : f < 72 ? 0 : f < 96 ? at(f, [72, 96], [0, 760]) : 760;
  const globeRot = shaking ? cycle(f, [-14, 14, -10, 12]) : cycle(f, [-1, 0, 1, 0]);
  const globeX = shaking ? cycle(f, [-26, 26, -18, 20]) : 0;
  const snowSpeed = f < 36 ? 8 : f < 120 ? 28 : 14;

  return (
    <AbsoluteFill>
      <Sfx name="rustle" from={21} volume={0.7} />
      <Sfx name="jingle" from={39} volume={0.9} />
      <Sfx name="sparkle" from={66} volume={0.8} />
      <Sfx name="jingle" from={120} volume={0.55} />

      <Bg color={pal.night} />
      <Scraps seed="glStars" n={38} size={12} colors={['#fffaf0', pal.sun, '#9ce5f4']} />
      <Paper x={-80} y={1450} w={1240} h={540} color="" face={kraft('#7a593f')} seed="glTbl" rot={-1.5} amp={10} />

      {/* Top Headline */}
      <CutText text={props.headline} y={150} scale={0.92} colors={[pal.sun, '#fffaf0', pal.accent3]} rimColor={pal.night} seed="glH" />

      {/* Whole Snowglobe Group shakes together! */}
      <div
        style={{
          position: 'absolute',
          left: globeX,
          top: 0,
          width: W,
          height: H,
          transform: `rotate(${globeRot}deg)`,
          transformOrigin: '540px 1040px',
        }}
      >
        {/* Outer Cream-Rimmed Glass Globe */}
        <Paper x={100} y={420} w={880} h={880} color="#68b6d4" seed="glOrb" pts={circle(440, 32)} amp={5}>
          {/* Inner Winter Wonderland clipped inside the circle */}
          <div style={{position: 'absolute', inset: 14, borderRadius: '50%', overflow: 'hidden', ...tex('#55a4c7')}}>
            {/* Folded paper pine trees */}
            <Svg shadow={false}>
              {[[170, 560, 1], [670, 580, 0.9], [250, 610, 0.75]].map(([tx, ty, ts], idx) => (
                <g key={idx} transform={`translate(${tx} ${ty}) scale(${ts})`}>
                  <polygon points="0,-160 72,0 -72,0" fill="#3a8a64" stroke={CREAM} strokeWidth={7} />
                  <polygon points="0,-105 84,55 -84,55" fill="#2d7352" stroke={CREAM} strokeWidth={7} />
                </g>
              ))}
            </Svg>
            {/* Snowy torn hills */}
            <Paper x={-40} y={620} w={940} h={280} color="#fffdf7" seed="glSnw" rot={-3} amp={10} />
            {/* Hero inside the snowglobe! */}
            <Me x={426} y={485 + cycle(f, [0, -14, -22, -10])} size={420} rot={shaking ? cycle(f, [-10, 10]) : jit('glMe', f, 2)} pose="happy" />
            {/* Swirling cut-paper snowflakes */}
            <Scraps
              seed="flakes"
              n={48}
              x={426}
              y={426}
              rx={410}
              ry={410}
              size={14}
              rise={-f * snowSpeed}
              colors={['#ffffff', '#fffaf0', '#d4f1ff', pal.sun]}
            />
            {/* Glass shine arc */}
            <svg width={852} height={852} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
              <path d="M165,245 A325,325 0 0,1 355,100" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={24} strokeLinecap="round" />
            </svg>
          </div>
        </Paper>

        {/* Corrugated Cardboard Pedestal Base */}
        <Paper
          x={200}
          y={1210}
          w={680}
          h={310}
          color=""
          face={cardboard('#b87948')}
          seed="glBase"
          amp={6}
          pts={[[55, 0], [625, 0], [680, 310], [0, 310]]}
        >
          <Paper x={135} y={95} w={410} h={125} color="" face={foil(pal.sun)} seed="glPlq" amp={3}>
            <CutText text="SHAKE ME!" x={205} y={24} scale={0.34} maxWidth={360} colors={['#2b2434']} rimColor={pal.sun} seed="glPlT" />
          </Paper>
        </Paper>
      </div>

      {/* Hands entering to shake the snowglobe */}
      {handOff < 740 && (
        <>
          <Fingers x={910 + handOff + globeX} y={860} rot={-6} cuffColor={pal.accent1} />
          <Fingers x={170 - handOff + globeX} y={860} rot={-6} flip cuffColor={pal.accent1} />
        </>
      )}
    </AbsoluteFill>
  );
};

export const PaperGlobe: React.FC<Partial<GlobeProps>> = (rawProps) => {
  const props: GlobeProps = {
    ...DEFAULT_GLOBE_PROPS,
    ...rawProps,
    poses: {...DEFAULT_GLOBE_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#131636">
        <Bgm seamless />
        <GlobeShow props={props} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// 5. WANTED POSTER (6s / 180 frames)
// Aged kraft parchment WANTED poster + brass tack + slammed TOO CUTE! stamp
// =========================================================================
export const WANTED_FRAMES = 180;
export const wantedSchema = baseCollageSchema.extend({
  stampText: z.string().default('TOO CUTE!'),
  rewardText: z.string().default('1000 HUGS'),
});
export type WantedProps = z.infer<typeof wantedSchema>;
export const DEFAULT_WANTED_PROPS: WantedProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'vintage-kraft',
  bgmTrack: 'bgm_acoustic',
  bgmVolume: 0.36,
  deskTitle: 'WANTED POSTER',
  deskSubtitle: 'WILD PAPER WEST',
  stampText: 'TOO CUTE!',
  rewardText: '1000 HUGS',
};

const WantedShow: React.FC<{props: WantedProps}> = ({props}) => {
  const f = useStep();
  const stamped = f >= 42;
  const posterDrop = at(f, [0, 15], [-900, 0]);
  const stampScale = stamped ? [1.4, 0.92, 1.04, 1][Math.max(0, Math.min(3, stepIdx(f, 42, 3)))] : 0;
  const handOff = f < 24 ? 800 : f < 42 ? at(f, [24, 42], [800, 0]) : f < 63 ? at(f, [45, 63], [0, 860]) : 860;

  return (
    <Shake impacts={[15, 42]} amp={15}>
      <Sfx name="whoosh" from={0} volume={0.8} />
      <Sfx name="thud" from={15} volume={0.9} />
      <Sfx name="stamp" from={42} volume={1.0} />
      <Sfx name="sparkle" from={60} volume={0.65} />

      {/* Warm corrugated barn-wood wall */}
      <AbsoluteFill style={cardboard('#8a5d3b')} />

      {/* Aged Kraft Parchment WANTED Poster */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 150 + posterDrop,
          width: 900,
          height: 1560,
          transform: `rotate(${-1.8 + jit('wntR', f, 0.5)}deg)`,
        }}
      >
        <Paper x={0} y={0} w={900} h={1560} color="" face={kraft('#ebd5b0')} seed="wntPg" amp={9} rimWidth={11}>
          {/* Double rustic ink border */}
          <div style={{position: 'absolute', inset: 34, border: '10px solid #3a2616', pointerEvents: 'none'}} />
          <div style={{position: 'absolute', inset: 50, border: '4px dashed #5e3f24', pointerEvents: 'none'}} />

          {/* WANTED Masthead */}
          <div style={{position: 'absolute', left: 30, top: 85, width: 840, height: 210}}>
            <CutText text="WANTED" x={420} y={0} scale={1.12} maxWidth={760} colors={['#3a2616']} rimColor="#ebd5b0" seed="wntH" />
          </div>

          {/* Center Framed Hero */}
          <div
            style={{
              position: 'absolute',
              left: 115,
              top: 320,
              width: 670,
              height: 670,
              border: '10px solid #3a2616',
              overflow: 'hidden',
              ...tex('#d8c19a'),
            }}
          >
            <Me x={335} y={355} size={540} rot={jit('wntMe', f, 2.2)} pose="surprised" />
          </div>

          {/* Reward line */}
          <div style={{position: 'absolute', left: 40, top: 1050, width: 820, height: 150}}>
            <CutText text="REWARD" x={410} y={0} scale={0.58} colors={['#7d3622']} rimColor="#ebd5b0" seed="rwLbl" />
          </div>
          <div style={{position: 'absolute', left: 40, top: 1185, width: 820, height: 200}}>
            <CutText
              text={props.rewardText || '1000 HUGS'}
              x={410}
              y={10}
              scale={0.82}
              maxWidth={740}
              colors={['#3a2616']}
              rimColor="#ebd5b0"
              seed="rwVal"
            />
          </div>
        </Paper>

        {/* Brass Pushpin at top-center */}
        <Svg>
          <g transform="translate(450 38)">
            <circle r={34} fill="#c9933b" stroke={CREAM} strokeWidth={8} />
            <circle cx={-8} cy={-8} r={10} fill="#f7dc94" />
          </g>
        </Svg>

        {/* Slammed Crimson Ink Stamp */}
        {stamped && (
          <div
            style={{
              position: 'absolute',
              left: 120,
              top: 660,
              width: 680,
              height: 220,
              transform: `rotate(-14deg) scale(${stampScale})`,
              opacity: 0.92,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                border: '14px solid #c42b2b',
                backgroundColor: 'rgba(255,248,236,0.82)',
              }}
            />
            <CutText
              text={props.stampText || 'TOO CUTE!'}
              x={340}
              y={45}
              scale={0.78}
              maxWidth={620}
              colors={['#c42b2b']}
              rimColor="#fff8ec"
              seed="wStmp"
            />
          </div>
        )}
      </div>

      {/* Hand slamming the stamp */}
      {handOff < 840 && <Fingers x={760 + handOff} y={920} rot={-18} cuffColor="#c85a3a" />}
    </Shake>
  );
};

export const WantedPoster: React.FC<Partial<WantedProps>> = (rawProps) => {
  const props: WantedProps = {
    ...DEFAULT_WANTED_PROPS,
    ...rawProps,
    poses: {...DEFAULT_WANTED_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#8a5d3b">
        <Bgm />
        <WantedShow props={props} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// 6. TROPHY WIN (7s / 210 frames — SEAMLESS LOOP!)
// Crumpled paper unfolds -> foil gold trophy + celebrating hero -> crumples back!
// =========================================================================
export const TROPHY_FRAMES = 210;
export const trophySchema = baseCollageSchema.extend({
  headline: z.string().default('YOU DID IT!'),
  badgeText: z.string().default('#1'),
});
export type TrophyProps = z.infer<typeof trophySchema>;
export const DEFAULT_TROPHY_PROPS: TrophyProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'sunset-craft',
  bgmTrack: 'bgm_epic',
  bgmVolume: 0.36,
  deskTitle: 'TROPHY WIN',
  deskSubtitle: 'CHAMPION CELEBRATION',
  headline: 'YOU DID IT!',
  badgeText: '#1',
};

const TrophyStage: React.FC<{f: number; props: TrophyProps}> = ({f, props}) => {
  const pal = usePalette();
  const k = Math.max(0, stepIdx(f, 30, 3));
  const burst = [0.35, 0.95, 1.3, 0.95, 1.05][k] ?? 1;
  const hop = f >= 48 ? cycle(f, [0, -28, -42, -16]) : 0;
  const heroY = 930 + hop;
  const raiseK = Math.max(0, Math.min(3, stepIdx(f, 48, 3)));
  const raise = f >= 48 ? [115, 68, 36, 46][raiseK] : null;

  return (
    <AbsoluteFill>
      <Bg color={pal.accent3} />
      <Disc x={540} y={960} r={540} color={pal.sun} seed="trHalo" />
      <Disc x={540} y={960} r={400} color="#fff2b8" seed="trHal2" />
      <Paper x={-80} y={1480} w={1240} h={520} color={pal.night} seed="trPdm" rot={-2} amp={10} />

      <Firework f={f} x={210} y={560} t0={54} color={pal.accent1} />
      <Firework f={f} x={875} y={540} t0={78} color={pal.accent4} />
      <Firework f={f} x={540} y={420} t0={111} color={pal.sun} />

      {/* Celebrating Hero emerging from gold cup! */}
      {f >= 30 && (
        <>
          {raise !== null && (
            <>
              <Arm x={425} y={heroY + 100} angle={-raise} />
              <Arm x={655} y={heroY + 100} angle={raise} />
            </>
          )}
          <Me x={540} y={heroY} size={540} sx={burst} sy={burst} rot={jit('trMe', f, 3)} pose="happy" />
        </>
      )}

      {/* Shimmering Foil-Gold Paper Trophy Cup in front */}
      <Svg>
        {/* Left & Right handles */}
        <path d="M265,1120 C140,1120 140,1320 295,1340" fill="none" stroke={CREAM} strokeWidth={52} strokeLinecap="round" />
        <path d="M265,1120 C140,1120 140,1320 295,1340" fill="none" stroke="#e8a830" strokeWidth={32} strokeLinecap="round" />
        <path d="M815,1120 C940,1120 940,1320 785,1340" fill="none" stroke={CREAM} strokeWidth={52} strokeLinecap="round" />
        <path d="M815,1120 C940,1120 940,1320 785,1340" fill="none" stroke="#e8a830" strokeWidth={32} strokeLinecap="round" />
      </Svg>
      {/* Cup bowl */}
      <Paper
        x={245}
        y={1075}
        w={590}
        h={370}
        color=""
        face={foil('#f7c548')}
        seed="trCup"
        amp={5}
        pts={[[0, 0], [590, 0], [510, 290], [375, 370], [215, 370], [80, 290]]}
      >
        <div style={{position: 'absolute', left: 95, top: 105, width: 400, height: 150}}>
          <CutText text={props.badgeText || '#1'} x={200} y={10} scale={0.95} colors={[pal.accent1]} rimColor={CREAM} seed="trN1" />
        </div>
      </Paper>
      {/* Trophy stem & pedestal */}
      <Paper x={470} y={1425} w={140} h={145} color="" face={foil('#e0a630')} seed="trStm" amp={3} />
      <Paper x={275} y={1545} w={530} h={175} color="" face={cardboard('#6e482b')} seed="trPed" amp={5}>
        <Paper x={115} y={40} w={300} h={90} color="" face={foil('#f7c548')} seed="trPlq" amp={2}>
          <CutText text="CHAMPION" x={150} y={18} scale={0.28} maxWidth={260} colors={['#2b2434']} rimColor="#f7c548" seed="trCh" />
        </Paper>
      </Paper>

      {/* Top Headline Ribbon */}
      {props.headline.trim() && f >= 39 && (
        <CutText
          text={props.headline}
          y={175}
          scale={0.88}
          colors={['#fffaf0', pal.sun]}
          rimColor={pal.accent1}
          bannerColor={pal.accent1}
          staggerFrom={39}
          staggerStep={1}
          dropIn
          seed="trH"
        />
      )}
      <Scraps seed="trConf" n={55} size={22} rise={-f * 22} colors={[pal.sun, pal.accent1, '#fffaf0', pal.accent4, '#5fd0c5']} />
    </AbsoluteFill>
  );
};

const TrophyShow: React.FC<{props: TrophyProps}> = ({props}) => {
  const f = useStep();
  const pal = usePalette();
  if (f < 15 || f >= 186) {
    const half = (f >= 6 && f < 15) || (f >= 186 && f < 198);
    const r = half ? 340 : 235;
    return (
      <AbsoluteFill>
        <Bg color={pal.accent3} />
        <Disc x={540} y={860} r={540} color={pal.sun} seed="trBd" />
        <Crumple r={r} seed={half ? 'half' : 'ball'} rot={jit('trr', f, 12)} depth={half ? 58 : 78} />
        {f >= 186 && f < 201 && (
          <>
            <Fingers x={540 + r - 20 + at(f, [186, 192, 201], [0, 0, 900])} y={860} />
            <Fingers x={540 - r + 20 - at(f, [186, 192, 201], [0, 0, 900])} y={860} flip />
          </>
        )}
      </AbsoluteFill>
    );
  }
  if (f < 171) {
    return (
      <Shake impacts={[30, 54, 78]} amp={14}>
        <TrophyStage f={f} props={props} />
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
      <Bg color={pal.accent3} />
      <Disc x={540} y={860} r={540} color={pal.sun} seed="trBd2" />
      <AbsoluteFill style={{filter: SHADOW}}>
        <AbsoluteFill style={{...tex(CREAM), clipPath: clip(rim)}} />
        <AbsoluteFill style={{clipPath: clip(outline)}}>
          <AbsoluteFill style={{transform: `scale(${1 - 0.5 * t})`, transformOrigin: '540px 860px'}}>
            <TrophyStage f={168} props={props} />
          </AbsoluteFill>
          <AbsoluteFill style={{opacity: t * 0.85, mixBlendMode: 'multiply'}}>
            <Crumple r={900 - 500 * t} seed="trSq" rot={t * 40} depth={110} />
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      <Fingers x={540 + edge * (1 - t) + 320 * t} y={860} />
      <Fingers x={540 - edge * (1 - t) - 320 * t} y={860} flip />
    </AbsoluteFill>
  );
};

export const TrophyPop: React.FC<Partial<TrophyProps>> = (rawProps) => {
  const props: TrophyProps = {
    ...DEFAULT_TROPHY_PROPS,
    ...rawProps,
    poses: {...DEFAULT_TROPHY_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#3b7fc4">
        <Bgm seamless />
        <TrophyShow props={props} />
        <Sfx name="rustle" from={0} volume={0.85} />
        <Sfx name="pop" from={15} volume={0.8} />
        <Sfx name="fanfare" from={30} volume={0.95} />
        <Sfx name="cheer" from={48} volume={0.8} />
        <Sfx name="boom" from={54} volume={0.7} />
        <Sfx name="boom" from={78} volume={0.7} />
        <Sfx name="sparkle" from={96} volume={0.7} />
        <Sfx name="rustle_2" from={171} volume={0.95} />
        <Sfx name="rustle_3" from={183} volume={0.9} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// 7. BESTIES / COUPLE DUAL-PHOTO COLLAGE (8s / 240 frames)
// Stars Photo #1 & Photo #2 side-by-side (or duplicates #1 gracefully if only 1 uploaded!)
// =========================================================================
export const BESTIES_FRAMES = 240;
export const bestiesSchema = baseCollageSchema.extend({
  headline: z.string().default('BESTIES!'),
  caption: z.string().default('FOREVER!'),
});
export type BestiesProps = z.infer<typeof bestiesSchema>;
export const DEFAULT_BESTIES_PROPS: BestiesProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'candy-pop',
  bgmTrack: 'bgm_playful',
  bgmVolume: 0.36,
  deskTitle: 'BESTIES',
  deskSubtitle: 'DUAL PHOTO PAPER REEL',
  headline: 'BESTIES!',
  caption: 'FOREVER!',
};

const DualPolaroidScene: React.FC<{headline: string}> = ({headline}) => {
  const f = useStep();
  const pal = usePalette();
  const s1 = at(f, [0, 15], [-760, 0]);
  const s2 = at(f, [9, 24], [760, 0]);
  const flash = f >= 27 && f < 33;

  return (
    <Shake impacts={[27]} amp={10}>
      <Sfx name="whoosh" from={0} volume={0.7} />
      <Sfx name="whoosh_2" from={9} volume={0.7} />
      <Sfx name="shutter" from={27} volume={0.9} />
      <Sfx name="tape" from={36} volume={0.75} />

      <AbsoluteFill style={kraft('#d1a97a')} />
      <Paper x={-80} y={-80} w={560} h={460} color={pal.sky} seed="bsK1" rot={-8} amp={10} />
      <Paper x={620} y={1450} w={560} h={520} color={pal.accent1} seed="bsK2" rot={9} amp={10} />

      <CutText text={headline} y={145} scale={0.9} colors={[pal.accent1, pal.accent3, pal.sun]} seed="bsH1" />

      {/* Left Polaroid (Photo 1) */}
      <div style={{position: 'absolute', left: 55 + s1, top: 430, width: 510, height: 630, transform: `rotate(${-6 + jit('bp1', f, 0.7)}deg)`}}>
        <Paper x={0} y={0} w={510} h={630} color="#fffdf7" seed="bpol1" amp={4} rimWidth={7}>
          <div style={{position: 'absolute', left: 32, top: 34, width: 446, height: 446, overflow: 'hidden', ...tex(pal.skySoft)}}>
            <Me x={223} y={240} size={340} rot={jit('bm1', f, 2.5)} slot={0} pose="happy" />
          </div>
          <CutText text="ME" x={255} y={505} scale={0.42} colors={[pal.accent1]} rimColor="#fffdf7" seed="bp1T" />
        </Paper>
        {f >= 36 && <WashiTape x={80} y={8} w={170} h={44} color={pal.accent2} rot={-32} seed="bpt1" pattern="stripes" />}
      </div>

      {/* Right Polaroid (Photo 2) */}
      <div style={{position: 'absolute', left: 515 + s2, top: 760, width: 510, height: 630, transform: `rotate(${6 + jit('bp2', f, 0.7)}deg)`}}>
        <Paper x={0} y={0} w={510} h={630} color="#fffdf7" seed="bpol2" amp={4} rimWidth={7}>
          <div style={{position: 'absolute', left: 32, top: 34, width: 446, height: 446, overflow: 'hidden', ...tex('#ffd1dc')}}>
            <Me x={223} y={240} size={340} rot={jit('bm2', f, 2.5)} slot={1} pose="happy" />
          </div>
          <CutText text="YOU" x={255} y={505} scale={0.42} colors={[pal.accent3]} rimColor="#fffdf7" seed="bp2T" />
        </Paper>
        {f >= 42 && <WashiTape x={425} y={8} w={170} h={44} color={pal.accent4} rot={28} seed="bpt2" pattern="dots" />}
      </div>

      {f >= 36 && <StickerBadge text="&" x={540} y={960} r={88} color={pal.accent1} rot={-8} seed="bsAmp" />}
      {flash && <AbsoluteFill style={{background: 'rgba(255,255,248,0.85)'}} />}
    </Shake>
  );
};

const DualHeartScene: React.FC<{caption: string}> = ({caption}) => {
  const f = useStep();
  const pal = usePalette();
  const hop1 = cycle(f, [0, -24, -36, -12]);
  const hop2 = cycle(f + 6, [0, -24, -36, -12]);

  return (
    <AbsoluteFill>
      <Sfx name="pop_2" from={6} volume={0.85} />
      <Sfx name="sparkle" from={24} volume={0.75} />
      <Bg color={pal.accent1} />
      <Disc x={540} y={960} r={520} color="#ffd1dc" seed="dhC1" />
      <Disc x={540} y={960} r={410} color="#fff7f9" seed="dhC2" />

      <Me x={320} y={980 + hop1} size={410} rot={cycle(f, [-7, -2, 4, -1])} slot={0} pose="happy" />
      <Me x={760} y={980 + hop2} size={410} rot={cycle(f, [7, 2, -4, 1])} slot={1} pose="happy" />

      <CutText text={caption} y={220} scale={0.9} colors={['#fffaf0', pal.sun]} rimColor={pal.accent1} staggerFrom={6} staggerStep={1} dropIn seed="dhH" />
      <Scraps seed="dhSc" n={46} size={20} rise={-f * 20} colors={['#fffaf0', pal.sun, pal.accent3, pal.accent4]} />
    </AbsoluteFill>
  );
};

const TandemBalloonScene: React.FC<{headline: string}> = ({headline}) => {
  const f = useStep();
  const pal = usePalette();
  const by = at(f, [0, 75], [990, 810]) + cycle(f, [-14, 0, 12, 0]);
  const brot = cycle(f, [-3, 0, 3, 0]);

  return (
    <AbsoluteFill>
      <Sfx name="whoosh_2" from={0} volume={0.7} />
      <Sfx name="cheer" from={36} volume={0.75} />
      <Bg color={pal.skySoft} />
      <Disc x={860} y={240} r={125} color={pal.sun} seed="tbSun" />
      <Cloud x={50 + f * 1.4} y={240} w={360} seed="tbC1" />
      <Cloud x={660 - f * 1.2} y={540} w={330} seed="tbC2" />
      <Paper x={-80} y={1420} w={1240} h={560} color={pal.accent4} seed="tbHill" rot={-3} amp={16} />

      <div style={{position: 'absolute', left: 540, top: by, transform: `rotate(${brot}deg)`}}>
        <Svg>
          <line x1={-125} y1={25} x2={-110} y2={245} stroke="#6e4b2c" strokeWidth={7} />
          <line x1={125} y1={25} x2={110} y2={245} stroke="#6e4b2c" strokeWidth={7} />
          <line x1={0} y1={30} x2={0} y2={245} stroke="#6e4b2c" strokeWidth={5} />
        </Svg>
        <Me x={-95} y={195} size={235} rot={jit('tbM1', f, 3)} slot={0} pose="happy" />
        <Me x={95} y={195} size={235} rot={jit('tbM2', f, 3)} slot={1} pose="happy" />
        <Paper
          x={-180}
          y={225}
          w={360}
          h={150}
          color=""
          face={cardboard('#c48f52')}
          seed="tbBsk"
          amp={4}
          pts={[[0, 0], [360, 0], [325, 150], [35, 150]]}
        />
        <Paper
          x={-295}
          y={-510}
          w={590}
          h={540}
          color={pal.accent1}
          seed="tbEnv"
          amp={7}
          pts={[
            [295, 0], [470, 42], [575, 165], [580, 305], [475, 445], [380, 540],
            [210, 540], [115, 445], [10, 305], [15, 165], [120, 42],
          ]}
        >
          <div style={{position: 'absolute', left: 120, top: 0, width: 115, height: 540, ...tex(pal.accent2)}} />
          <div style={{position: 'absolute', left: 235, top: 0, width: 120, height: 540, ...tex(pal.cream)}} />
          <div style={{position: 'absolute', left: 355, top: 0, width: 115, height: 540, ...tex(pal.accent4)}} />
          <div style={{position: 'absolute', left: 0, top: 240, width: 590, height: 54, ...tex(pal.accent3)}} />
        </Paper>
      </div>
      <CutText text={headline} y={145} scale={0.82} colors={[pal.accent1, pal.accent3, pal.accent2]} seed="tbH" />
    </AbsoluteFill>
  );
};

export const BestiesCollage: React.FC<Partial<BestiesProps>> = (rawProps) => {
  const props: BestiesProps = {
    ...DEFAULT_BESTIES_PROPS,
    ...rawProps,
    poses: {...DEFAULT_BESTIES_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#ffd1dc">
        <Bgm />
        <Sequence from={0} durationInFrames={80} name="dual-polaroids">
          <DualPolaroidScene headline={props.headline} />
        </Sequence>
        <Sequence from={80} durationInFrames={80} name="dual-heart">
          <DualHeartScene caption={props.caption} />
          <TransitionOverlay kind="rip" color="#d1a97a" accent="#ff6b9d" seed="bst1" />
        </Sequence>
        <Sequence from={160} durationInFrames={80} name="tandem-balloon">
          <PhotoSlot index={0}>
            <TandemBalloonScene headline={props.headline} />
          </PhotoSlot>
          <TransitionOverlay kind="tape" color="#ffd1dc" accent="#ffd166" seed="bst2" />
        </Sequence>
      </CraftStage>
    </CollageProvider>
  );
};
