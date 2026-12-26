import React from 'react';
import {Composition, Folder} from 'remotion';
import {z} from 'zod';
import {baseCollageSchema, CollageProvider, DEFAULT_BASE_PROPS, formatDimensions} from './context';
import {
  ARCADE_FRAMES,
  ArcadePaper,
  arcadeSchema,
  BESTIES_FRAMES,
  BestiesCollage,
  bestiesSchema,
  COMIC_FRAMES,
  ComicPop,
  comicSchema,
  COZY_FRAMES,
  CozyCup,
  cozySchema,
  DEFAULT_ARCADE_PROPS,
  DEFAULT_BESTIES_PROPS,
  DEFAULT_COMIC_PROPS,
  DEFAULT_COZY_PROPS,
  DEFAULT_GLOBE_PROPS,
  DEFAULT_TROPHY_PROPS,
  DEFAULT_WANTED_PROPS,
  GLOBE_FRAMES,
  PaperGlobe,
  globeSchema,
  TROPHY_FRAMES,
  TrophyPop,
  trophySchema,
  WANTED_FRAMES,
  WantedPoster,
  wantedSchema,
} from './extraTemplates';
import {
  DEFAULT_LOVE_NOTE_PROPS,
  DEFAULT_MAGAZINE_PROPS,
  DEFAULT_SCRAPBOOK_PROPS,
  DEFAULT_VINYL_PROPS,
  LOVE_FRAMES,
  LoveNote,
  loveNoteSchema,
  MAG_FRAMES,
  MagazineCover,
  magazineSchema,
  SCRAP_FRAMES,
  ScrapbookReel,
  scrapbookSchema,
  VINYL_FRAMES,
  VinylGroove,
  vinylSchema,
} from './moreTemplates';
import {BalloonScene, NewspaperScene, PolaroidScene, SpaceScene} from './newScenes';
import {DEFAULT_NEW_YEAR_PROPS, NewYearBurst, newYearSchema, NY_FRAMES} from './newyear';
import {CraftStage} from './paper';
import {
  BDAY_FRAMES,
  BirthdayBurst,
  birthdaySchema,
  DEFAULT_BIRTHDAY_PROPS,
  DEFAULT_SPACE_LAUNCH_PROPS,
  DEFAULT_TRAVEL_PROPS,
  SPACE_FRAMES,
  SpaceLaunch,
  spaceLaunchSchema,
  TRAVEL_FRAMES,
  TravelRecap,
  travelSchema,
} from './templates';
import {
  computePaperCollageDuration,
  DEFAULT_PAPER_COLLAGE_PROPS,
  EXTENDED_PAPER_COLLAGE_PROPS,
  PaperCollage,
  paperCollageSchema,
} from './Video';

// Standalone scene showcase wrappers
const spacePreviewSchema = baseCollageSchema.extend({headline: z.string().default('BLAST OFF!')});
const polaroidPreviewSchema = baseCollageSchema.extend({
  caption: z.string().default('GOOD VIBES!'),
  badge: z.string().default('SNAP!'),
});
const newsPreviewSchema = baseCollageSchema.extend({
  paperName: z.string().default('THE PAPER DAILY'),
  headline: z.string().default('BIG NEWS!'),
  badge: z.string().default('EXTRA!'),
});
const balloonPreviewSchema = baseCollageSchema.extend({headline: z.string().default('UP & AWAY!')});

const SpacePreview: React.FC<z.infer<typeof spacePreviewSchema>> = (p) => (
  <CollageProvider value={p}>
    <CraftStage bgColor="#131636">
      <SpaceScene headline={p.headline} />
    </CraftStage>
  </CollageProvider>
);
const PolaroidPreview: React.FC<z.infer<typeof polaroidPreviewSchema>> = (p) => (
  <CollageProvider value={p}>
    <CraftStage bgColor="#cfa778">
      <PolaroidScene caption={p.caption} badge={p.badge} />
    </CraftStage>
  </CollageProvider>
);
const NewsPreview: React.FC<z.infer<typeof newsPreviewSchema>> = (p) => (
  <CollageProvider value={p}>
    <CraftStage bgColor="#ec7058">
      <NewspaperScene paperName={p.paperName} headline={p.headline} badge={p.badge} />
    </CraftStage>
  </CollageProvider>
);
const BalloonPreview: React.FC<z.infer<typeof balloonPreviewSchema>> = (p) => (
  <CollageProvider value={p}>
    <CraftStage bgColor="#93d8e8">
      <BalloonScene headline={p.headline} />
    </CraftStage>
  </CollageProvider>
);

const byFormat = ({props}: {props: {format?: 'portrait' | 'square' | 'wide'}}) => formatDimensions(props.format);

export const Root: React.FC = () => (
  <>
    <Folder name="Paper-Collage">
      <Composition
        id="PaperCollage"
        component={PaperCollage}
        schema={paperCollageSchema}
        defaultProps={DEFAULT_PAPER_COLLAGE_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={360}
        calculateMetadata={({props}) => ({
          ...formatDimensions(props.format),
          durationInFrames: computePaperCollageDuration(props),
        })}
      />
      <Composition
        id="PaperCollageExtended"
        component={PaperCollage}
        schema={paperCollageSchema}
        defaultProps={EXTENDED_PAPER_COLLAGE_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={600}
        calculateMetadata={({props}) => ({
          ...formatDimensions(props.format),
          durationInFrames: computePaperCollageDuration(props),
        })}
      />
      <Composition
        id="PaperCollageSquare"
        component={PaperCollage}
        schema={paperCollageSchema}
        defaultProps={{...DEFAULT_PAPER_COLLAGE_PROPS, format: 'square'}}
        width={1080}
        height={1080}
        fps={30}
        durationInFrames={360}
        calculateMetadata={({props}) => ({
          durationInFrames: computePaperCollageDuration(props),
        })}
      />
      <Composition
        id="PaperCollageWide"
        component={PaperCollage}
        schema={paperCollageSchema}
        defaultProps={{...DEFAULT_PAPER_COLLAGE_PROPS, format: 'wide'}}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={360}
        calculateMetadata={({props}) => ({
          durationInFrames: computePaperCollageDuration(props),
        })}
      />
    </Folder>

    <Folder name="Themed-Templates">
      <Composition
        id="NewYearBurst"
        component={NewYearBurst}
        schema={newYearSchema}
        defaultProps={DEFAULT_NEW_YEAR_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={NY_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="BirthdayBurst"
        component={BirthdayBurst}
        schema={birthdaySchema}
        defaultProps={DEFAULT_BIRTHDAY_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={BDAY_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="TravelRecap"
        component={TravelRecap}
        schema={travelSchema}
        defaultProps={DEFAULT_TRAVEL_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={TRAVEL_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="SpaceLaunch"
        component={SpaceLaunch}
        schema={spaceLaunchSchema}
        defaultProps={DEFAULT_SPACE_LAUNCH_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={SPACE_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="LoveNote"
        component={LoveNote}
        schema={loveNoteSchema}
        defaultProps={DEFAULT_LOVE_NOTE_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={LOVE_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="VinylGroove"
        component={VinylGroove}
        schema={vinylSchema}
        defaultProps={DEFAULT_VINYL_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={VINYL_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="MagazineCover"
        component={MagazineCover}
        schema={magazineSchema}
        defaultProps={DEFAULT_MAGAZINE_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={MAG_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="ScrapbookReel"
        component={ScrapbookReel}
        schema={scrapbookSchema}
        defaultProps={DEFAULT_SCRAPBOOK_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={SCRAP_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="ComicPop"
        component={ComicPop}
        schema={comicSchema}
        defaultProps={DEFAULT_COMIC_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={COMIC_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="ArcadePaper"
        component={ArcadePaper}
        schema={arcadeSchema}
        defaultProps={DEFAULT_ARCADE_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={ARCADE_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="CozyCup"
        component={CozyCup}
        schema={cozySchema}
        defaultProps={DEFAULT_COZY_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={COZY_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="PaperGlobe"
        component={PaperGlobe}
        schema={globeSchema}
        defaultProps={DEFAULT_GLOBE_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={GLOBE_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="WantedPoster"
        component={WantedPoster}
        schema={wantedSchema}
        defaultProps={DEFAULT_WANTED_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={WANTED_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="TrophyPop"
        component={TrophyPop}
        schema={trophySchema}
        defaultProps={DEFAULT_TROPHY_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={TROPHY_FRAMES}
        calculateMetadata={byFormat}
      />
      <Composition
        id="BestiesCollage"
        component={BestiesCollage}
        schema={bestiesSchema}
        defaultProps={DEFAULT_BESTIES_PROPS}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={BESTIES_FRAMES}
        calculateMetadata={byFormat}
      />
    </Folder>

    <Folder name="Scene-Showcase">
      <Composition
        id="Scene-Space"
        component={SpacePreview}
        schema={spacePreviewSchema}
        defaultProps={{...DEFAULT_BASE_PROPS, headline: 'BLAST OFF!'}}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={60}
      />
      <Composition
        id="Scene-Polaroid"
        component={PolaroidPreview}
        schema={polaroidPreviewSchema}
        defaultProps={{...DEFAULT_BASE_PROPS, caption: 'GOOD VIBES!', badge: 'SNAP!'}}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={60}
      />
      <Composition
        id="Scene-Newspaper"
        component={NewsPreview}
        schema={newsPreviewSchema}
        defaultProps={{...DEFAULT_BASE_PROPS, paperName: 'THE PAPER DAILY', headline: 'BIG NEWS!', badge: 'EXTRA!'}}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={60}
      />
      <Composition
        id="Scene-Balloon"
        component={BalloonPreview}
        schema={balloonPreviewSchema}
        defaultProps={{...DEFAULT_BASE_PROPS, headline: 'UP & AWAY!'}}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={60}
      />
    </Folder>
  </>
);
