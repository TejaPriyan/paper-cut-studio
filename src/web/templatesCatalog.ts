import React from 'react';
import {assetUrl} from './assetUrl';
import {
  type BgmTrack,
  type CutoutShape,
  type PaletteId,
  type PropAccessory,
  type SfxMode,
} from '../context';
import {
  ARCADE_FRAMES,
  ArcadePaper,
  BESTIES_FRAMES,
  BestiesCollage,
  COMIC_FRAMES,
  ComicPop,
  COZY_FRAMES,
  CozyCup,
  DEFAULT_ARCADE_PROPS,
  DEFAULT_BESTIES_PROPS,
  DEFAULT_COMIC_PROPS,
  DEFAULT_COZY_PROPS,
  DEFAULT_GLOBE_PROPS,
  DEFAULT_TROPHY_PROPS,
  DEFAULT_WANTED_PROPS,
  GLOBE_FRAMES,
  PaperGlobe,
  TROPHY_FRAMES,
  TrophyPop,
  WANTED_FRAMES,
  WantedPoster,
} from '../extraTemplates';
import {
  DEFAULT_LOVE_NOTE_PROPS,
  DEFAULT_MAGAZINE_PROPS,
  DEFAULT_SCRAPBOOK_PROPS,
  DEFAULT_VINYL_PROPS,
  LOVE_FRAMES,
  LoveNote,
  MAG_FRAMES,
  MagazineCover,
  SCRAP_FRAMES,
  ScrapbookReel,
  VINYL_FRAMES,
  VinylGroove,
} from '../moreTemplates';
import {DEFAULT_NEW_YEAR_PROPS, NewYearBurst, NY_FRAMES} from '../newyear';
import {
  BDAY_FRAMES,
  BirthdayBurst,
  DEFAULT_BIRTHDAY_PROPS,
  DEFAULT_SPACE_LAUNCH_PROPS,
  DEFAULT_TRAVEL_PROPS,
  SPACE_FRAMES,
  SpaceLaunch,
  TRAVEL_FRAMES,
  TravelRecap,
} from '../templates';
import {DEFAULT_PAPER_COLLAGE_PROPS, EXTENDED_PAPER_COLLAGE_PROPS, PaperCollage} from '../Video';

export type TemplateCategory = 'loops' | 'stories';

export interface TemplateEntry {
  id: string;
  title: string;
  category: TemplateCategory;
  durationSec: number;
  durationInFrames: number;
  thumbnail: string;
  tapeColor: string;
  defaultBgm: BgmTrack;
  defaultPalette: PaletteId;
  badge?: string;
  component: React.FC<any>;
  defaultProps: Record<string, any>;
  quickText?: {
    propKey: string;
    label: string;
    placeholder: string;
  };
}

export const TEMPLATES: TemplateEntry[] = [
  {
    id: 'PaperCollage',
    title: 'Adventure',
    category: 'stories',
    durationSec: 12,
    durationInFrames: 360,
    thumbnail: assetUrl('thumbnails/PaperCollage.png'),
    tapeColor: '#f7bd47',
    defaultBgm: 'bgm_playful',
    defaultPalette: 'sunset-craft',
    component: PaperCollage,
    defaultProps: DEFAULT_PAPER_COLLAGE_PROPS,
  },
  {
    id: 'PaperCollageExtended',
    title: 'Grand Tour',
    category: 'stories',
    durationSec: 20,
    durationInFrames: 600,
    thumbnail: assetUrl('thumbnails/PaperCollageExtended.png'),
    tapeColor: '#62b485',
    defaultBgm: 'bgm_playful',
    defaultPalette: 'sunset-craft',
    component: PaperCollage,
    defaultProps: EXTENDED_PAPER_COLLAGE_PROPS,
  },
  {
    id: 'BestiesCollage',
    title: 'Besties',
    category: 'stories',
    durationSec: 8,
    durationInFrames: BESTIES_FRAMES,
    thumbnail: assetUrl('thumbnails/BestiesCollage.png'),
    tapeColor: '#ff6b9d',
    defaultBgm: 'bgm_playful',
    defaultPalette: 'candy-pop',
    badge: '2 PHOTOS',
    component: BestiesCollage,
    defaultProps: DEFAULT_BESTIES_PROPS,
    quickText: {propKey: 'headline', label: 'Title', placeholder: 'BESTIES!'},
  },
  {
    id: 'ComicPop',
    title: 'Comic Hero',
    category: 'loops',
    durationSec: 6,
    durationInFrames: COMIC_FRAMES,
    thumbnail: assetUrl('thumbnails/ComicPop.png'),
    tapeColor: '#ec7058',
    defaultBgm: 'bgm_arcade',
    defaultPalette: 'candy-pop',
    component: ComicPop,
    defaultProps: DEFAULT_COMIC_PROPS,
    quickText: {propKey: 'headline', label: 'Hero', placeholder: 'SUPER!'},
  },
  {
    id: 'ArcadePaper',
    title: 'Arcade',
    category: 'loops',
    durationSec: 7,
    durationInFrames: ARCADE_FRAMES,
    thumbnail: assetUrl('thumbnails/ArcadePaper.png'),
    tapeColor: '#a293cc',
    defaultBgm: 'bgm_arcade',
    defaultPalette: 'sunset-craft',
    component: ArcadePaper,
    defaultProps: DEFAULT_ARCADE_PROPS,
    quickText: {propKey: 'headline', label: 'Title', placeholder: 'LEVEL UP!'},
  },
  {
    id: 'CozyCup',
    title: 'Cozy Cup',
    category: 'loops',
    durationSec: 7,
    durationInFrames: COZY_FRAMES,
    thumbnail: assetUrl('thumbnails/CozyCup.png'),
    tapeColor: '#c85a3a',
    defaultBgm: 'bgm_lofi',
    defaultPalette: 'vintage-kraft',
    component: CozyCup,
    defaultProps: DEFAULT_COZY_PROPS,
    quickText: {propKey: 'headline', label: 'Greeting', placeholder: 'GOOD MORNING!'},
  },
  {
    id: 'PaperGlobe',
    title: 'Snowglobe',
    category: 'loops',
    durationSec: 7,
    durationInFrames: GLOBE_FRAMES,
    thumbnail: assetUrl('thumbnails/PaperGlobe.png'),
    tapeColor: '#38d9c0',
    defaultBgm: 'bgm_chill',
    defaultPalette: 'midnight-neon',
    component: PaperGlobe,
    defaultProps: DEFAULT_GLOBE_PROPS,
    quickText: {propKey: 'headline', label: 'Word', placeholder: 'MAGIC!'},
  },
  {
    id: 'WantedPoster',
    title: 'Wanted',
    category: 'loops',
    durationSec: 6,
    durationInFrames: WANTED_FRAMES,
    thumbnail: assetUrl('thumbnails/WantedPoster.png'),
    tapeColor: '#d99b43',
    defaultBgm: 'bgm_acoustic',
    defaultPalette: 'vintage-kraft',
    component: WantedPoster,
    defaultProps: DEFAULT_WANTED_PROPS,
    quickText: {propKey: 'stampText', label: 'Stamp', placeholder: 'TOO CUTE!'},
  },
  {
    id: 'TrophyPop',
    title: 'Trophy Win',
    category: 'loops',
    durationSec: 7,
    durationInFrames: TROPHY_FRAMES,
    thumbnail: assetUrl('thumbnails/TrophyPop.png'),
    tapeColor: '#f7c548',
    defaultBgm: 'bgm_epic',
    defaultPalette: 'sunset-craft',
    component: TrophyPop,
    defaultProps: DEFAULT_TROPHY_PROPS,
    quickText: {propKey: 'headline', label: 'Banner', placeholder: 'YOU DID IT!'},
  },
  {
    id: 'BirthdayBurst',
    title: 'Birthday',
    category: 'loops',
    durationSec: 7,
    durationInFrames: BDAY_FRAMES,
    thumbnail: assetUrl('thumbnails/BirthdayBurst.png'),
    tapeColor: '#ff6b9d',
    defaultBgm: 'bgm_party',
    defaultPalette: 'candy-pop',
    component: BirthdayBurst,
    defaultProps: DEFAULT_BIRTHDAY_PROPS,
    quickText: {propKey: 'name', label: 'Name', placeholder: 'FRIEND'},
  },
  {
    id: 'LoveNote',
    title: 'Love Note',
    category: 'loops',
    durationSec: 7,
    durationInFrames: LOVE_FRAMES,
    thumbnail: assetUrl('thumbnails/LoveNote.png'),
    tapeColor: '#e85d75',
    defaultBgm: 'bgm_chill',
    defaultPalette: 'candy-pop',
    component: LoveNote,
    defaultProps: DEFAULT_LOVE_NOTE_PROPS,
    quickText: {propKey: 'headline', label: 'Note', placeholder: 'LOVE YOU!'},
  },
  {
    id: 'VinylGroove',
    title: 'Vinyl Spin',
    category: 'loops',
    durationSec: 7,
    durationInFrames: VINYL_FRAMES,
    thumbnail: assetUrl('thumbnails/VinylGroove.png'),
    tapeColor: '#ec7058',
    defaultBgm: 'bgm_retro',
    defaultPalette: 'sunset-craft',
    component: VinylGroove,
    defaultProps: DEFAULT_VINYL_PROPS,
    quickText: {propKey: 'headline', label: 'Title', placeholder: 'ON REPEAT!'},
  },
  {
    id: 'MagazineCover',
    title: 'Magazine',
    category: 'loops',
    durationSec: 6,
    durationInFrames: MAG_FRAMES,
    thumbnail: assetUrl('thumbnails/MagazineCover.png'),
    tapeColor: '#b388eb',
    defaultBgm: 'bgm_retro',
    defaultPalette: 'candy-pop',
    component: MagazineCover,
    defaultProps: DEFAULT_MAGAZINE_PROPS,
    quickText: {propKey: 'headline', label: 'Cover', placeholder: 'COVER ICON!'},
  },
  {
    id: 'NewYearBurst',
    title: 'New Year',
    category: 'loops',
    durationSec: 7,
    durationInFrames: NY_FRAMES,
    thumbnail: assetUrl('thumbnails/NewYearBurst.png'),
    tapeColor: '#f7c548',
    defaultBgm: 'bgm_party',
    defaultPalette: 'sunset-craft',
    component: NewYearBurst,
    defaultProps: DEFAULT_NEW_YEAR_PROPS,
    quickText: {propKey: 'newYear', label: 'Year', placeholder: '2027'},
  },
  {
    id: 'TravelRecap',
    title: 'Travel',
    category: 'stories',
    durationSec: 8,
    durationInFrames: TRAVEL_FRAMES,
    thumbnail: assetUrl('thumbnails/TravelRecap.png'),
    tapeColor: '#4ea8de',
    defaultBgm: 'bgm_acoustic',
    defaultPalette: 'vintage-kraft',
    component: TravelRecap,
    defaultProps: DEFAULT_TRAVEL_PROPS,
    quickText: {propKey: 'destination', label: 'Place', placeholder: 'TOKYO'},
  },
  {
    id: 'SpaceLaunch',
    title: 'Rocket',
    category: 'stories',
    durationSec: 6,
    durationInFrames: SPACE_FRAMES,
    thumbnail: assetUrl('thumbnails/SpaceLaunch.png'),
    tapeColor: '#5fd0c5',
    defaultBgm: 'bgm_epic',
    defaultPalette: 'midnight-neon',
    component: SpaceLaunch,
    defaultProps: DEFAULT_SPACE_LAUNCH_PROPS,
    quickText: {propKey: 'headline', label: 'Headline', placeholder: 'LAUNCH DAY!'},
  },
  {
    id: 'ScrapbookReel',
    title: 'Scrapbook',
    category: 'stories',
    durationSec: 8,
    durationInFrames: SCRAP_FRAMES,
    thumbnail: assetUrl('thumbnails/ScrapbookReel.png'),
    tapeColor: '#78a868',
    defaultBgm: 'bgm_lofi',
    defaultPalette: 'botanical-sage',
    component: ScrapbookReel,
    defaultProps: DEFAULT_SCRAPBOOK_PROPS,
    quickText: {propKey: 'caption', label: 'Caption', placeholder: 'BEST DAY!'},
  },
];

export interface MusicOption {
  id: BgmTrack;
  label: string;
  color: string;
}

export const MUSIC_OPTIONS: MusicOption[] = [
  {id: 'bgm_playful', label: 'Playful', color: '#f7bd47'},
  {id: 'bgm_party', label: 'Party', color: '#ec7058'},
  {id: 'bgm_lofi', label: 'Lo-Fi Rain', color: '#8ab8c9'},
  {id: 'bgm_arcade', label: '8-Bit', color: '#ff6b9d'},
  {id: 'bgm_acoustic', label: 'Acoustic', color: '#d99b43'},
  {id: 'bgm_jazz', label: 'Cafe Jazz', color: '#8c6b78'},
  {id: 'bgm_chill', label: 'Chill', color: '#62b485'},
  {id: 'bgm_retro', label: 'Retro', color: '#b388eb'},
  {id: 'bgm_cosmic', label: 'Cosmic', color: '#3b7fc4'},
  {id: 'bgm_epic', label: 'Epic', color: '#e3493f'},
  {id: 'none', label: 'Silent', color: '#a89f91'},
];

export const SHAPE_OPTIONS: {id: CutoutShape; label: string}[] = [
  {id: 'scissor', label: 'Cutout'},
  {id: 'heart', label: 'Heart'},
  {id: 'star', label: 'Star'},
  {id: 'circle', label: 'Circle'},
  {id: 'stamp', label: 'Stamp'},
];

export const PROP_OPTIONS: {id: PropAccessory; label: string}[] = [
  {id: 'none', label: 'None'},
  {id: 'crown', label: 'Crown'},
  {id: 'partyhat', label: 'Hat'},
  {id: 'glasses', label: 'Shades'},
  {id: 'bow', label: 'Bow'},
  {id: 'halo', label: 'Halo'},
];

export const PALETTE_SWATCHES: {id: PaletteId; label: string; colors: [string, string, string]}[] = [
  {id: 'sunset-craft', label: 'Sunset', colors: ['#7fcfdc', '#ec7058', '#f7bd47']},
  {id: 'vintage-kraft', label: 'Kraft', colors: ['#d9ccb4', '#c85a3a', '#6e8c68']},
  {id: 'candy-pop', label: 'Candy', colors: ['#9ce5f4', '#ff6b9d', '#ffd166']},
  {id: 'midnight-neon', label: 'Neon', colors: ['#23285e', '#ff5e78', '#38d9c0']},
  {id: 'botanical-sage', label: 'Sage', colors: ['#b8d9c8', '#d96b52', '#e8b44c']},
];

export const SFX_MODE_OPTIONS: {id: SfxMode; label: string}[] = [
  {id: 'classic', label: 'Paper'},
  {id: 'cartoon', label: 'Cartoon'},
  {id: 'asmr', label: 'ASMR'},
  {id: 'off', label: 'Off'},
];
