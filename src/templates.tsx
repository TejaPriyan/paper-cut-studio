import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {z} from 'zod';
import {baseCollageSchema, CollageProvider, DEFAULT_BASE_PROPS, PhotoSlot, usePalette} from './context';
import {BalloonScene, NewspaperScene, PolaroidScene, SpaceScene} from './newScenes';
import {
  at, Bgm, circle, clip, CraftStage, CREAM, cycle, Fingers, foil, H, jit, kraft, Me, notebook, Paper, type Pt,
  roughen, Scraps, Sfx, SHADOW, Shake, stepIdx, svgPts, tex, useStep, W, WashiTape,
} from './paper';
import {Arm, Bg, Crumple, Disc, Svg} from './scenes';
import {crumpleOutline, Firework} from './newyear';
import {TransitionOverlay} from './transitions';
import {CutText, SpeechBubble, StickerBadge} from './typography';

// =========================================================================
// TEMPLATE 1: BIRTHDAY BURST (7s / 210 frames — SEAMLESS LOOP!)
// =========================================================================
export const BDAY_FRAMES = 210;

export const birthdaySchema = baseCollageSchema.extend({
  headline: z.string().default('HAPPY BDAY!'),
  name: z.string().default('FRIEND'),
  badgeText: z.string().default('PARTY!'),
});

export type BirthdayProps = z.infer<typeof birthdaySchema>;

export const DEFAULT_BIRTHDAY_PROPS: BirthdayProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'candy-pop',
  bgmTrack: 'bgm_party',
  bgmVolume: 0.34,
  deskTitle: 'BIRTHDAY BURST',
  deskSubtitle: 'SEAMLESS PARTY LOOP',
  headline: 'HAPPY BDAY!',
  name: 'FRIEND',
  badgeText: 'PARTY!',
};

const GiftBackdrop: React.FC = () => {
  const pal = usePalette();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={tex(pal.accent5)} />
      <Paper x={-20} y={300} w={1120} h={1120} color={pal.accent2} seed="gbd" pts={circle(560, 30)} />
      <Paper x={140} y={460} w={800} h={800} color="#fff2b8" seed="gbd2" pts={circle(400, 26)} />
      <Scraps seed="gbds" n={36} colors={[pal.accent1, pal.accent2, pal.accent3, pal.cream, '#ffffff']} />
    </AbsoluteFill>
  );
};

const GiftBox: React.FC<{lidLift: number; lidRot: number}> = ({lidLift, lidRot}) => {
  const pal = usePalette();
  return (
    <AbsoluteFill>
      {/* Box body */}
      <Paper x={165} y={760} w={750} h={720} color="" face={kraft('#e8c394')} seed="gbox" amp={6}>
        {/* Vertical festive ribbon */}
        <div style={{position: 'absolute', left: 325, top: 0, width: 100, height: 720, ...tex(pal.accent1)}} />
        <div style={{position: 'absolute', left: 0, top: 310, width: 750, height: 90, ...tex(pal.accent1)}} />
      </Paper>
      {/* Box lid + big paper bow (lifts and flies off when opened!) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: -lidLift,
          width: W,
          height: H,
          transform: `rotate(${lidRot}deg)`,
          transformOrigin: '540px 760px',
        }}
      >
        <Paper x={125} y={600} w={830} h={185} color={pal.accent1} seed="glid" amp={5}>
          <div style={{position: 'absolute', left: 365, top: 0, width: 100, height: 185, ...tex(pal.accent2)}} />
        </Paper>
        {/* Paper Bow loops */}
        <Svg>
          <g transform="translate(540 595)">
            <polygon points={svgPts(roughen([[0, 0], [-190, -140], [-220, -20], [-20, 15]], 'bowL', 6))} fill={pal.accent2} stroke={CREAM} strokeWidth={12} />
            <polygon points={svgPts(roughen([[0, 0], [190, -140], [220, -20], [20, 15]], 'bowR', 6))} fill={pal.accent2} stroke={CREAM} strokeWidth={12} />
            <circle r={48} fill={pal.accent1} stroke={CREAM} strokeWidth={10} />
          </g>
        </Svg>
      </div>
    </AbsoluteFill>
  );
};

const BirthdayPartyStage: React.FC<{f: number; props: BirthdayProps}> = ({f, props}) => {
  const pal = usePalette();
  const k = Math.max(0, stepIdx(f, 45, 3));
  const burst = [0.35, 0.92, 1.32, 0.92, 1.06][k] ?? 1;
  const hop = f >= 63 ? cycle(f, [0, -34, -48, -18]) : 0;
  const heroY = at(f, [45, 54], [920, 960]) + hop;
  const raiseK = Math.max(0, Math.min(3, stepIdx(f, 63, 3)));
  const raise = f >= 63 ? [115, 68, 35, 45][raiseK] : null;

  const balloons = [
    {x: 160, y: 690 - f * 2.2, col: pal.accent1, s: 'bl1'},
    {x: 920, y: 740 - f * 2.5, col: pal.accent3, s: 'bl2'},
    {x: 220, y: 1180 - f * 1.8, col: pal.accent4, s: 'bl3'},
    {x: 890, y: 1140 - f * 2.1, col: pal.accent2, s: 'bl4'},
  ];

  return (
    <AbsoluteFill>
      {/* Joyful pastel party sky */}
      <Bg color={pal.skySoft} />
      <Paper x={-80} y={1380} w={1240} h={640} color={pal.accent5} seed="bflr" rot={-2} amp={12} />
      {/* Hanging pennant bunting across top */}
      <Svg>
        <path d="M-20,90 Q540,210 1100,90" fill="none" stroke="#42364d" strokeWidth={8} />
        {Array.from({length: 9}, (_, i) => {
          const px = 40 + i * 125;
          const py = 100 + Math.sin((i / 8) * Math.PI) * 58;
          const c = [pal.accent1, pal.accent2, pal.accent3, pal.accent4, pal.accent5][i % 5];
          return (
            <polygon
              key={i}
              points={`${px - 46},${py} ${px + 46},${py} ${px},${py + 108}`}
              fill={c}
              stroke={CREAM}
              strokeWidth={8}
            />
          );
        })}
      </Svg>

      {/* Festive fireworks */}
      <Firework f={f} x={210} y={540} t0={69} color={pal.accent1} />
      <Firework f={f} x={880} y={520} t0={90} color={pal.accent2} />
      <Firework f={f} x={540} y={460} t0={120} color={pal.accent3} />

      {/* Floating paper balloons */}
      {balloons.map((b) => (
        <React.Fragment key={b.s}>
          <Svg>
            <path d={`M${b.x},${b.y + 95} Q${b.x - 25},${b.y + 190} ${b.x + 15},${b.y + 290}`} fill="none" stroke="#5c5266" strokeWidth={5} />
          </Svg>
          <Disc x={b.x} y={b.y} r={82} color={b.col} seed={b.s} />
        </React.Fragment>
      ))}

      {/* Celebrating hero with striped cut-paper party hat! */}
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
            size={560}
            sx={burst}
            sy={burst}
            rot={[-22, -10, 7, -3, 1][k] ?? jit('bhero', f, 3.5)}
            pose="happy"
          />
          {/* Jaunty striped paper party hat perched on top! */}
          <div
            style={{
              position: 'absolute',
              left: 540,
              top: heroY - 280,
              transform: `rotate(${8 + jit('hat', f, 3)}deg) scale(${burst})`,
            }}
          >
            <Paper
              x={-90}
              y={-195}
              w={180}
              h={210}
              color={pal.accent1}
              seed="phat"
              amp={4}
              pts={[[90, 0], [180, 210], [0, 210]]}
            >
              <div style={{position: 'absolute', left: 0, top: 85, width: 180, height: 34, ...tex(pal.accent2)}} />
              <div style={{position: 'absolute', left: 0, top: 150, width: 180, height: 32, ...tex(pal.accent4)}} />
            </Paper>
            <Disc x={0} y={-205} r={34} color={pal.sun} seed="pom" />
          </div>
        </>
      )}

      {/* 3-Tier Torn-Paper Birthday Cake with flickering candles in front! */}
      <Paper x={250} y={1420} w={580} h={210} color="#fff7e6" seed="ck1" amp={5}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 580, height: 54, ...tex(pal.accent1)}} />
        <div style={{position: 'absolute', left: 0, top: 120, width: 580, height: 28, ...tex(pal.accent2)}} />
      </Paper>
      <Paper x={335} y={1255} w={410} h={175} color={pal.accent4} seed="ck2" amp={5}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 410, height: 48, ...tex('#fff7e6')}} />
      </Paper>
      {/* 3 Candles with animated stop-motion paper flames */}
      {[430, 540, 650].map((cx, i) => (
        <React.Fragment key={cx}>
          <Paper x={cx - 16} y={1155} w={32} h={108} color={[pal.accent1, pal.accent3, pal.accent2][i]} seed={`cnd${i}`} amp={2} />
          <Svg>
            <path
              d={`M${cx},1090 Q${cx + 26},1132 ${cx},1156 Q${cx - 26},1132 ${cx},1090Z`}
              fill={pal.sun}
              stroke={pal.accent1}
              strokeWidth={5}
              transform={`translate(0 ${cycle(f, [0, -5, 2, -3])})`}
            />
          </Svg>
        </React.Fragment>
      ))}

      {/* Customizable Birthday Headline + Name banner */}
      {props.headline.trim() && f >= 54 && (
        <CutText
          text={props.headline}
          y={220}
          scale={0.86}
          colors={[pal.accent1, pal.accent2, pal.accent3, pal.accent4]}
          staggerFrom={54}
          staggerStep={2}
          dropIn
          seed="bdH"
        />
      )}
      {props.name.trim() && f >= 69 && (
        <CutText
          text={props.name}
          y={405}
          scale={0.72}
          colors={['#fffaf0']}
          rimColor={pal.accent1}
          bannerColor={pal.accent1}
          staggerFrom={69}
          staggerStep={2}
          seed="bdN"
        />
      )}
      {props.badgeText.trim() && f >= 78 && (
        <StickerBadge text={props.badgeText} x={885} y={1470} r={118} color={pal.accent2} textColor="#2b2640" rot={14} seed="bdBdg" />
      )}
      {f >= 54 && <Scraps seed="bconf" n={55} size={22} rise={-f * 22} colors={[pal.accent1, pal.accent2, pal.accent3, pal.accent4, '#ffffff']} />}
    </AbsoluteFill>
  );
};

const BirthdayShow: React.FC<{props: BirthdayProps}> = ({props}) => {
  const f = useStep();
  if (f < 12 || f >= 186) {
    const half = (f >= 6 && f < 12) || (f >= 186 && f < 198);
    const r = half ? (f >= 192 && f < 198 ? 285 : 355) : 235;
    return (
      <AbsoluteFill>
        <GiftBackdrop />
        <Crumple r={r} seed={half ? 'half' : 'ball'} rot={jit('bdr', f, 13)} depth={half ? 60 : 80} />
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
    const s = [0.76, 1.06][Math.max(0, stepIdx(f, 12, 3))] ?? 1;
    const lidLift = f >= 33 ? at(f, [33, 42], [20, 420]) : 0;
    const lidRot = f >= 33 ? at(f, [33, 42], [2, 22]) : 0;
    return (
      <AbsoluteFill>
        <GiftBackdrop />
        <AbsoluteFill style={{transform: `scale(${s}) rotate(${jit('gbx', f, 1.0)}deg)`, transformOrigin: '540px 1020px'}}>
          <GiftBox lidLift={lidLift} lidRot={lidRot} />
        </AbsoluteFill>
        {f >= 21 && (
          <Fingers x={890 + at(f, [21, 30, 42], [650, 0, 120])} y={660 - lidLift * 0.6} rot={-18} />
        )}
      </AbsoluteFill>
    );
  }
  if (f < 171) {
    return (
      <Shake impacts={[45, 69, 90]} amp={14}>
        <BirthdayPartyStage f={f} props={props} />
        {f >= 45 && f < 57 && <Scraps seed="bsh" n={42} x={540} y={880} rx={360} ry={400} size={36} spread={(f - 39) / 9} />}
        {f >= 165 && (
          <>
            <Fingers x={at(f, [165, 171], [1700, 1040])} y={860} />
            <Fingers x={at(f, [165, 171], [-620, 40])} y={860} flip />
          </>
        )}
      </Shake>
    );
  }
  // 171..186: squeeze party back into paper ball
  const k = Math.max(0, Math.min(4, stepIdx(f, 171, 3)));
  const t = [0.2, 0.4, 0.6, 0.77, 0.9][k];
  const outline = crumpleOutline(t);
  const rim = outline.map(([x, y]): Pt => [540 + (x - 540) * 1.035, 860 + (y - 860) * 1.025]);
  const edge = at(t * 100, [0, 100], [540, 340]);
  return (
    <AbsoluteFill>
      <GiftBackdrop />
      <AbsoluteFill style={{filter: SHADOW}}>
        <AbsoluteFill style={{...tex(CREAM), clipPath: clip(rim)}} />
        <AbsoluteFill style={{clipPath: clip(outline)}}>
          <AbsoluteFill style={{transform: `scale(${1 - 0.5 * t})`, transformOrigin: '540px 860px'}}>
            <BirthdayPartyStage f={168} props={props} />
          </AbsoluteFill>
          <AbsoluteFill style={{opacity: t * 0.85, mixBlendMode: 'multiply'}}>
            <Crumple r={900 - 500 * t} seed="bsq" rot={t * 40} depth={110} />
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      <Fingers x={540 + edge * (1 - t) + 320 * t} y={860} />
      <Fingers x={540 - edge * (1 - t) - 320 * t} y={860} flip />
    </AbsoluteFill>
  );
};

export const BirthdayBurst: React.FC<Partial<BirthdayProps>> = (rawProps) => {
  const props: BirthdayProps = {
    ...DEFAULT_BIRTHDAY_PROPS,
    ...rawProps,
    poses: {...DEFAULT_BIRTHDAY_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#b388eb">
        <Bgm seamless />
        <BirthdayShow props={props} />
        <Sfx name="rustle" from={0} volume={0.9} />
        <Sfx name="pop" from={12} volume={0.85} />
        <Sfx name="tape" from={30} volume={0.8} />
        <Sfx name="tear" from={36} volume={0.9} />
        <Sfx name="boom" from={45} volume={0.9} />
        <Sfx name="cheer" from={48} volume={0.85} />
        <Sfx name="sparkle" from={57} volume={0.75} />
        <Sfx name="boom" from={69} volume={0.7} />
        <Sfx name="crackle" from={73} volume={0.6} />
        <Sfx name="boom" from={90} volume={0.7} />
        <Sfx name="crackle" from={94} volume={0.6} />
        <Sfx name="boom" from={120} volume={0.75} />
        <Sfx name="rustle_2" from={171} volume={0.95} />
        <Sfx name="rustle_3" from={183} volume={0.9} />
        <Sfx name="pop_2" from={198} volume={0.55} />
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// TEMPLATE 2: TRAVEL RECAP (8s / 240 frames = 4 scenes)
// =========================================================================
export const TRAVEL_FRAMES = 240;

export const travelSchema = baseCollageSchema.extend({
  destination: z.string().default('TOKYO'),
  yearLabel: z.string().default('2026'),
  polaroidCaption: z.string().default('WISH U WERE HERE'),
  newspaperHeadline: z.string().default('WORLD TRAVELER!'),
});

export type TravelProps = z.infer<typeof travelSchema>;

export const DEFAULT_TRAVEL_PROPS: TravelProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'vintage-kraft',
  bgmTrack: 'bgm_cosmic',
  bgmVolume: 0.36,
  deskTitle: 'TRAVEL RECAP',
  deskSubtitle: 'POSTCARD MEMORIES',
  destination: 'TOKYO',
  yearLabel: '2026',
  polaroidCaption: 'WISH U WERE HERE',
  newspaperHeadline: 'WORLD TRAVELER!',
};

const PassportStampScene: React.FC<{destination: string; yearLabel: string}> = ({destination, yearLabel}) => {
  const f = useStep();
  const pal = usePalette();
  const stamped = f >= 21;
  const handOff = at(f, [9, 21, 30, 42], [720, 0, 0, 820]);
  const stampScale = stamped ? [1.3, 0.94, 1.03, 1][Math.max(0, Math.min(3, stepIdx(f, 21, 3)))] : 0;

  return (
    <Shake impacts={[21]} amp={14}>
      <Sfx name="rustle" from={0} volume={0.7} />
      <Sfx name="stamp" from={21} volume={1.0} />
      <Sfx name="sparkle" from={30} volume={0.6} />

      {/* Warm desk + open ruled passport / travel notebook */}
      <AbsoluteFill style={kraft('#a88157')} />
      <Paper x={70} y={190} w={940} h={1540} color="" face={notebook()} seed="passPg" rot={-1.5} amp={6}>
        {/* Dashed red flight route across map */}
        <svg width={940} height={1540} style={{position: 'absolute', inset: 0}}>
          <path
            d="M140,1290 C280,1040 680,1150 760,760"
            fill="none"
            stroke={pal.accent1}
            strokeWidth={10}
            strokeDasharray="24 18"
          />
          <circle cx={140} cy={1290} r={18} fill={pal.accent3} />
          <circle cx={760} cy={760} r={18} fill={pal.accent1} />
        </svg>

        {/* Passport header */}
        <div style={{position: 'absolute', left: 100, top: 65, width: 780, height: 150}}>
          <CutText
            text="PASSPORT"
            x={390}
            y={0}
            scale={0.78}
            colors={[pal.accent3]}
            rimColor="#fcf8ec"
            seed="pHdr"
          />
        </div>

        {/* Taped Passport Photo */}
        <Paper x={135} y={260} w={420} h={480} color={pal.skySoft} seed="pPic" rot={-3} amp={4}>
          <Me x={210} y={255} size={360} rot={jit('pMe', f, 2)} pose="happy" />
        </Paper>
        <WashiTape x={165} y={270} w={175} h={46} color={pal.accent2} rot={-34} seed="pWt1" pattern="stripes" />
        <WashiTape x={525} y={725} w={165} h={44} color={pal.accent4} rot={-28} seed="pWt2" pattern="dots" />

        {/* Destination CutText */}
        {stamped && (
          <div style={{position: 'absolute', left: 90, top: 1210, width: 780, height: 220}}>
            <CutText
              text={`${destination} ${yearLabel}`}
              x={390}
              y={10}
              scale={0.78}
              maxWidth={740}
              colors={[pal.accent1, pal.accent3, pal.accent2]}
              rimColor="#fcf8ec"
              staggerFrom={21}
              staggerStep={1}
              seed="pDst"
            />
          </div>
        )}
      </Paper>

      {/* Chunky Circular Ink Passport Stamp slammed onto the page! */}
      {stamped && (
        <div
          style={{
            position: 'absolute',
            left: 530,
            top: 760,
            width: 390,
            height: 390,
            transform: `rotate(-14deg) scale(${stampScale})`,
            opacity: 0.9,
          }}
        >
          <svg width={390} height={390} style={{overflow: 'visible'}}>
            <circle cx={195} cy={195} r={175} fill="none" stroke="#c73b32" strokeWidth={14} strokeDasharray="34 10" />
            <circle cx={195} cy={195} r={148} fill="none" stroke="#c73b32" strokeWidth={7} />
          </svg>
          <div style={{position: 'absolute', inset: 0}}>
            <CutText
              text={`${destination}\n${yearLabel}`}
              x={195}
              y={105}
              scale={0.44}
              maxWidth={270}
              colors={['#c73b32']}
              rimColor="#fcf8ec"
              jitter={0.8}
              seed="pStmp"
            />
          </div>
        </div>
      )}

      {/* Hand stamping the passport */}
      {f >= 9 && f < 45 && <Fingers x={760 + handOff} y={920} rot={-14} cuffColor={pal.accent3} />}
    </Shake>
  );
};

export const TravelRecap: React.FC<Partial<TravelProps>> = (rawProps) => {
  const props: TravelProps = {
    ...DEFAULT_TRAVEL_PROPS,
    ...rawProps,
    poses: {...DEFAULT_TRAVEL_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#e8dcc4">
        <Bgm />
        <Sequence from={0} durationInFrames={60} name="passport">
          <PhotoSlot index={0}>
            <PassportStampScene destination={props.destination} yearLabel={props.yearLabel} />
          </PhotoSlot>
        </Sequence>
        <Sequence from={60} durationInFrames={60} name="balloon">
          <PhotoSlot index={1}>
            <BalloonScene headline={props.destination} />
          </PhotoSlot>
          <TransitionOverlay kind="rip" color="#fcf8ec" accent="#d99b43" seed="trv1" />
        </Sequence>
        <Sequence from={120} durationInFrames={60} name="polaroid">
          <PhotoSlot index={2}>
            <PolaroidScene caption={props.polaroidCaption} badge={props.yearLabel} />
          </PhotoSlot>
          <TransitionOverlay kind="tape" color="#e8dcc4" accent="#c85a3a" seed="trv2" />
        </Sequence>
        <Sequence from={180} durationInFrames={60} name="newspaper">
          <PhotoSlot index={3}>
            <NewspaperScene paperName="TRAVEL WEEKLY" headline={props.newspaperHeadline} badge="BON VOYAGE!" />
          </PhotoSlot>
          <TransitionOverlay kind="flip" color="#cfa778" accent="#4a6b7c" seed="trv3" />
        </Sequence>
      </CraftStage>
    </CollageProvider>
  );
};

// =========================================================================
// TEMPLATE 3: SPACE LAUNCH / HYPE REVEAL (6s / 180 frames)
// =========================================================================
export const SPACE_FRAMES = 180;

export const spaceLaunchSchema = baseCollageSchema.extend({
  headline: z.string().default('LAUNCH DAY!'),
  tagline: z.string().default('OUT NOW!'),
  badge: z.string().default('NEW!'),
});

export type SpaceLaunchProps = z.infer<typeof spaceLaunchSchema>;

export const DEFAULT_SPACE_LAUNCH_PROPS: SpaceLaunchProps = {
  ...DEFAULT_BASE_PROPS,
  palette: 'midnight-neon',
  bgmTrack: 'bgm_cosmic',
  bgmVolume: 0.36,
  deskTitle: 'SPACE LAUNCH',
  deskSubtitle: 'HYPE & PROMO REVEAL',
  headline: 'LAUNCH DAY!',
  tagline: 'OUT NOW!',
  badge: 'NEW!',
};

const CountdownScene: React.FC = () => {
  const f = useStep();
  const pal = usePalette();
  const digit = f < 18 ? '3' : f < 36 ? '2' : '1';
  const localF = f % 18;
  const popS = [0.45, 1.24, 0.94, 1.04][Math.max(0, Math.min(3, stepIdx(localF, 0, 3)))] ?? 1;
  const cardBg = digit === '3' ? pal.accent3 : digit === '2' ? pal.accent2 : pal.accent1;

  return (
    <Shake impacts={[0, 18, 36]} amp={12}>
      <Sfx name="pop" from={0} volume={0.85} />
      <Sfx name="pop_2" from={18} volume={0.9} />
      <Sfx name="pop_3" from={36} volume={0.95} />
      <Sfx name="rustle_2" from={15} volume={0.6} />
      <Sfx name="rustle_3" from={33} volume={0.6} />
      <Bg color={pal.night} />
      <Scraps seed="cdSt" n={42} size={14} colors={[pal.sun, '#ffffff', pal.accent3, pal.accent5]} />
      <Disc x={540} y={960} r={420} color={cardBg} seed={`cdD${digit}`} />
      <Disc x={540} y={960} r={320} color={pal.cream} seed={`cdI${digit}`} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${popS})`,
          transformOrigin: '540px 960px',
        }}
      >
        <CutText text={digit} y={760} scale={2.5} colors={[cardBg]} rimColor={pal.night} seed={`cd${digit}`} />
      </div>
      <CutText text="GET READY..." y={250} scale={0.62} colors={[pal.sun, pal.cream]} rimColor={pal.night} seed="cdLbl" />
    </Shake>
  );
};

const CosmicFinaleScene: React.FC<{headline: string; tagline: string; badge: string}> = ({
  headline,
  tagline,
  badge,
}) => {
  const f = useStep();
  const pal = usePalette();
  const k = Math.max(0, stepIdx(f, 0, 3));
  const pop = [0.35, 1.22, 0.94, 1.04][k] ?? 1;
  const raiseK = Math.max(0, Math.min(3, stepIdx(f, 9, 3)));
  const raise = f >= 9 ? [115, 68, 38, 46][raiseK] : null;
  const heroY = 980 + cycle(f, [0, -24, -36, -14]);

  return (
    <Shake impacts={[0, 18]} amp={15}>
      <Sfx name="boom" from={0} volume={0.95} />
      <Sfx name="cheer" from={6} volume={0.85} />
      <Sfx name="sparkle" from={18} volume={0.8} />
      <Bg color={pal.night} />
      <Disc x={540} y={960} r={520} color={pal.hill} seed="cfHalo" />
      <Paper x={-60} y={1540} w={1200} h={480} color={pal.accent4} seed="cfBot" rot={-3} amp={14} />
      <Paper x={70} y={1360} w={210} h={210} color="" face={foil(pal.sun)} seed="cfPl1" pts={circle(105)} />
      <Paper x={800} y={320} w={190} h={190} color={pal.accent3} seed="cfPl2" pts={circle(95)} />
      <Firework f={f} x={210} y={640} t0={9} color={pal.sun} />
      <Firework f={f} x={880} y={660} t0={21} color={pal.accent1} />

      {raise !== null && (
        <>
          <Arm x={430} y={heroY + 95} angle={-raise} />
          <Arm x={650} y={heroY + 95} angle={raise} />
        </>
      )}
      <Me x={540} y={heroY} size={600} sx={pop} sy={pop} rot={jit('cfMe', f, 3.5)} pose="happy" />

      {headline.trim() && (
        <CutText
          text={headline}
          y={195}
          scale={0.92}
          colors={[pal.sun, pal.accent1, pal.accent3, pal.accent5]}
          staggerFrom={3}
          staggerStep={2}
          dropIn
          seed="cfH"
        />
      )}
      {tagline.trim() && f >= 18 && (
        <SpeechBubble
          text={tagline}
          x={540}
          y={1500}
          w={660}
          h={175}
          tailSide="left"
          color={pal.cream}
          textColor={pal.night}
          seed="cfTag"
        />
      )}
      {badge.trim() && f >= 24 && (
        <StickerBadge text={badge} x={875} y={1300} r={125} color={pal.accent1} rot={14} seed="cfBdg" />
      )}
      <Scraps seed="cfSc" n={55} size={20} rise={-f * 24} colors={[pal.sun, pal.accent1, pal.accent3, '#ffffff', pal.accent5]} />
    </Shake>
  );
};

export const SpaceLaunch: React.FC<Partial<SpaceLaunchProps>> = (rawProps) => {
  const props: SpaceLaunchProps = {
    ...DEFAULT_SPACE_LAUNCH_PROPS,
    ...rawProps,
    poses: {...DEFAULT_SPACE_LAUNCH_PROPS.poses, ...(rawProps.poses ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <CraftStage bgColor="#131636">
        <Bgm />
        <Sequence from={0} durationInFrames={54} name="countdown">
          <CountdownScene />
        </Sequence>
        <Sequence from={54} durationInFrames={63} name="rocket-launch">
          <SpaceScene headline="" />
          <TransitionOverlay kind="rip" color="#ff5e78" accent="#ffd452" seed="spl1" />
        </Sequence>
        <Sequence from={117} durationInFrames={63} name="cosmic-reveal">
          <CosmicFinaleScene headline={props.headline} tagline={props.tagline} badge={props.badge} />
        </Sequence>
      </CraftStage>
    </CollageProvider>
  );
};
