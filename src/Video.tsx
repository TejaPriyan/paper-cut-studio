import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {z} from 'zod';
import {baseCollageSchema, CollageProvider, DEFAULT_BASE_PROPS, PhotoSlot, usePalette} from './context';
import {BalloonScene, NewspaperScene, PolaroidScene, SpaceScene} from './newScenes';
import {Bgm, CraftStage, kraft, Paper, WashiTape} from './paper';
import {BallScene, CityScene, KnitScene, PocketScene, SurfScene, WhaleScene, ZipperScene} from './scenes';
import {type TransitionKind, TransitionOverlay} from './transitions';
import {CutText, StickerBadge} from './typography';

export const transitionModeSchema = z.enum(['auto', 'rip', 'tape', 'slide', 'flip', 'none']);

export const scenesToggleSchema = z.object({
  ball: z.boolean().default(true),
  city: z.boolean().default(true),
  surf: z.boolean().default(true),
  whale: z.boolean().default(true),
  zipper: z.boolean().default(true),
  knit: z.boolean().default(true),
  balloon: z.boolean().default(false),
  space: z.boolean().default(false),
  polaroid: z.boolean().default(false),
  newspaper: z.boolean().default(false),
  pocket: z.boolean().default(true),
});

export const paperCollageSchema = baseCollageSchema.extend({
  transitions: transitionModeSchema.default('auto'),
  introText: z.string().default(''),
  finaleText: z.string().default(''),
  balloonHeadline: z.string().default('UP & AWAY!'),
  spaceHeadline: z.string().default('BLAST OFF!'),
  polaroidCaption: z.string().default('GOOD VIBES!'),
  newspaperHeadline: z.string().default('BIG NEWS!'),
  scenes: scenesToggleSchema.default({
    ball: true,
    city: true,
    surf: true,
    whale: true,
    zipper: true,
    knit: true,
    balloon: false,
    space: false,
    polaroid: false,
    newspaper: false,
    pocket: true,
  }),
});

export type PaperCollageProps = z.infer<typeof paperCollageSchema>;

export const DEFAULT_PAPER_COLLAGE_PROPS: PaperCollageProps = {
  ...DEFAULT_BASE_PROPS,
  transitions: 'auto',
  introText: '',
  finaleText: '',
  balloonHeadline: 'UP & AWAY!',
  spaceHeadline: 'BLAST OFF!',
  polaroidCaption: 'GOOD VIBES!',
  newspaperHeadline: 'BIG NEWS!',
  scenes: {
    ball: true,
    city: true,
    surf: true,
    whale: true,
    zipper: true,
    knit: true,
    balloon: false,
    space: false,
    polaroid: false,
    newspaper: false,
    pocket: true,
  },
};

export const EXTENDED_PAPER_COLLAGE_PROPS: PaperCollageProps = {
  ...DEFAULT_PAPER_COLLAGE_PROPS,
  introText: 'PAPER WORLD!',
  finaleText: 'THE END!',
  deskTitle: 'DIRECTORS CUT',
  deskSubtitle: '11 HANDCRAFTED SCENES',
  scenes: {
    ball: true,
    city: true,
    surf: true,
    whale: true,
    zipper: true,
    knit: true,
    balloon: true,
    space: true,
    polaroid: true,
    newspaper: true,
    pocket: true,
  },
};

type SceneKey = keyof PaperCollageProps['scenes'];

interface SceneDef {
  key: SceneKey;
  length: number;
  autoTransition: TransitionKind;
}

const SCENE_CATALOG: SceneDef[] = [
  {key: 'ball', length: 45, autoTransition: 'none'},
  {key: 'city', length: 60, autoTransition: 'slide'},
  {key: 'surf', length: 60, autoTransition: 'tape'},
  {key: 'whale', length: 45, autoTransition: 'none'}, // seamless sea continuation
  {key: 'zipper', length: 45, autoTransition: 'rip'},
  {key: 'knit', length: 45, autoTransition: 'flip'},
  {key: 'balloon', length: 60, autoTransition: 'tape'},
  {key: 'space', length: 60, autoTransition: 'rip'},
  {key: 'polaroid', length: 60, autoTransition: 'slide'},
  {key: 'newspaper', length: 60, autoTransition: 'flip'},
  {key: 'pocket', length: 60, autoTransition: 'none'}, // falls straight out of previous scene
];

export const buildTimeline = (props: PaperCollageProps) => {
  const active = SCENE_CATALOG.filter((s) => props.scenes[s.key]);
  const list = active.length > 0 ? active : [SCENE_CATALOG[0]];
  let cursor = 0;
  return list.map((s, idx) => {
    const entry = {...s, from: cursor, isFirst: idx === 0};
    cursor += s.length;
    return entry;
  });
};

export const computePaperCollageDuration = (rawProps: z.input<typeof paperCollageSchema>): number => {
  const merged: PaperCollageProps = {
    ...DEFAULT_PAPER_COLLAGE_PROPS,
    ...rawProps,
    poses: {...DEFAULT_PAPER_COLLAGE_PROPS.poses, ...(rawProps.poses ?? {})},
    scenes: {...DEFAULT_PAPER_COLLAGE_PROPS.scenes, ...(rawProps.scenes ?? {})},
  };
  const timeline = buildTimeline(merged);
  return timeline.reduce((acc, s) => acc + s.length, 0);
};

const DeskSideCard: React.FC<{title: string; subtitle: string; sceneCount: number}> = ({
  title,
  subtitle,
  sceneCount,
}) => {
  const pal = usePalette();
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      {/* Kraft scrapbook title sheet pinned to the cutting mat */}
      <Paper x={30} y={185} w={680} h={640} color="" face={kraft('#e8dcc4')} seed="dskCard" rot={-2.5} amp={8}>
        <div style={{position: 'absolute', left: 30, top: 90, width: 620, height: 170}}>
          <CutText
            text={title || 'PAPER COLLAGE'}
            x={310}
            y={10}
            scale={0.72}
            maxWidth={560}
            colors={[pal.accent1, pal.accent3, pal.accent4, pal.accent2]}
            rimColor="#fbf5e8"
            seed="dskT"
          />
        </div>
        {/* Decorative hand-stitched craft rule */}
        <svg width={680} height={640} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
          <line x1={75} y1={245} x2={605} y2={245} stroke={pal.accent1} strokeWidth={7} strokeDasharray="22 14" />
        </svg>
        <div style={{position: 'absolute', left: 40, top: 285, width: 600, height: 120}}>
          <CutText
            text={subtitle || 'HANDCRAFTED STOP MOTION'}
            x={300}
            y={10}
            scale={0.34}
            maxWidth={540}
            colors={['#2b334e']}
            rimColor="#e8dcc4"
            seed="dskS"
          />
        </div>
        <div style={{position: 'absolute', left: 60, top: 430, width: 340, height: 110}}>
          <CutText
            text={'STOP MOTION\n30 FPS'}
            x={170}
            y={0}
            scale={0.28}
            maxWidth={320}
            colors={[pal.accent3, pal.accent4]}
            rimColor="#e8dcc4"
            seed="dskMeta"
          />
        </div>
        <StickerBadge text={`${sceneCount} SCENES`} x={535} y={505} r={108} color={pal.accent1} rot={11} seed="dskBdg" />
      </Paper>
      <WashiTape x={140} y={185} w={210} h={52} color={pal.accent4} rot={-26} seed="dskWt1" pattern="stripes" />
      <WashiTape x={590} y={795} w={195} h={48} color={pal.accent2} rot={-18} seed="dskWt2" pattern="dots" />
    </div>
  );
};

const PaperCollageInner: React.FC<{props: PaperCollageProps}> = ({props}) => {
  const pal = usePalette();
  const timeline = buildTimeline(props);

  const renderScene = (key: SceneKey) => {
    switch (key) {
      case 'ball':
        return <BallScene introText={props.introText} />;
      case 'city':
        return <CityScene />;
      case 'surf':
        return <SurfScene />;
      case 'whale':
        return <WhaleScene />;
      case 'zipper':
        return <ZipperScene />;
      case 'knit':
        return <KnitScene />;
      case 'balloon':
        return <BalloonScene headline={props.balloonHeadline} />;
      case 'space':
        return <SpaceScene headline={props.spaceHeadline} />;
      case 'polaroid':
        return <PolaroidScene caption={props.polaroidCaption} />;
      case 'newspaper':
        return <NewspaperScene headline={props.newspaperHeadline} />;
      case 'pocket':
        return <PocketScene finaleText={props.finaleText} />;
    }
  };

  const transitionColors = [pal.cream, pal.accent2, pal.skySoft, pal.accent1, pal.accent4];

  return (
    <CraftStage
      bgColor="#f3ead3"
      sidePanel={<DeskSideCard title={props.deskTitle} subtitle={props.deskSubtitle} sceneCount={timeline.length} />}
    >
      <Bgm />
      {timeline.map((item, idx) => {
        const trKind: TransitionKind = item.isFirst
          ? 'none'
          : props.transitions === 'auto'
          ? item.autoTransition
          : props.transitions;
        return (
          <Sequence key={`${item.key}-${item.from}`} from={item.from} durationInFrames={item.length} name={item.key}>
            <PhotoSlot index={idx}>
              <AbsoluteFill>
                {renderScene(item.key)}
                {trKind !== 'none' && (
                  <TransitionOverlay
                    kind={trKind}
                    color={transitionColors[idx % transitionColors.length]}
                    accent={transitionColors[(idx + 1) % transitionColors.length]}
                    seed={`tr_${item.key}`}
                  />
                )}
              </AbsoluteFill>
            </PhotoSlot>
          </Sequence>
        );
      })}
    </CraftStage>
  );
};

export const PaperCollage: React.FC<Partial<PaperCollageProps>> = (rawProps) => {
  const props: PaperCollageProps = {
    ...DEFAULT_PAPER_COLLAGE_PROPS,
    ...rawProps,
    poses: {...DEFAULT_PAPER_COLLAGE_PROPS.poses, ...(rawProps.poses ?? {})},
    scenes: {...DEFAULT_PAPER_COLLAGE_PROPS.scenes, ...(rawProps.scenes ?? {})},
  };
  return (
    <CollageProvider value={props}>
      <PaperCollageInner props={props} />
    </CollageProvider>
  );
};
