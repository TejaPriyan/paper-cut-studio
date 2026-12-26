import React, {createContext, useContext} from 'react';
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';

export type PaletteId = 'sunset-craft' | 'vintage-kraft' | 'candy-pop' | 'midnight-neon' | 'botanical-sage';
export type StickerStyle = 'scissor' | 'clean' | 'none';
export type CutoutShape = 'scissor' | 'heart' | 'star' | 'circle' | 'stamp';
export type PropAccessory = 'none' | 'crown' | 'partyhat' | 'glasses' | 'bow' | 'halo';
export type SfxMode = 'classic' | 'cartoon' | 'asmr' | 'off';
export type VideoFormat = 'portrait' | 'square' | 'wide';
export type BgmTrack =
  | 'bgm_playful'
  | 'bgm_party'
  | 'bgm_chill'
  | 'bgm_retro'
  | 'bgm_cosmic'
  | 'bgm_lofi'
  | 'bgm_arcade'
  | 'bgm_acoustic'
  | 'bgm_jazz'
  | 'bgm_epic'
  | 'none';
export type PoseName = 'idle' | 'jump' | 'surf' | 'happy' | 'surprised';

export interface Palette {
  name: string;
  sky: string;
  skySoft: string;
  sun: string;
  accent1: string;
  accent2: string;
  accent3: string;
  accent4: string;
  accent5: string;
  night: string;
  hill: string;
  sea1: string;
  sea2: string;
  sea3: string;
  sea4: string;
  sea5: string;
  sea6: string;
  denimDark: string;
  denimMid: string;
  denimLight: string;
  knitBase: string;
  knitLight: string;
  knitMid: string;
  cream: string;
  desk: string;
}

export const PALETTES: Record<PaletteId, Palette> = {
  'sunset-craft': {
    name: 'Sunset Craft',
    sky: '#7fcfdc',
    skySoft: '#93d8e8',
    sun: '#f9d56e',
    accent1: '#ec7058',
    accent2: '#f7bd47',
    accent3: '#3b7fc4',
    accent4: '#62b485',
    accent5: '#a293cc',
    night: '#232a66',
    hill: '#343b85',
    sea1: '#8dd3e2',
    sea2: '#44aacd',
    sea3: '#2189bd',
    sea4: '#1a6fae',
    sea5: '#175796',
    sea6: '#0f3a6e',
    denimDark: '#3c6aa0',
    denimMid: '#4a7db3',
    denimLight: '#5a8ec4',
    knitBase: '#8e191d',
    knitLight: '#d63d36',
    knitMid: '#c02c2a',
    cream: '#fbf5e8',
    desk: '#2e6b5e',
  },
  'vintage-kraft': {
    name: 'Vintage Kraft',
    sky: '#d9ccb4',
    skySoft: '#e5dbc7',
    sun: '#e8a848',
    accent1: '#c85a3a',
    accent2: '#d99b43',
    accent3: '#4a6b7c',
    accent4: '#6e8c68',
    accent5: '#8c6b78',
    night: '#282634',
    hill: '#3e3a4d',
    sea1: '#a8bfb8',
    sea2: '#739894',
    sea3: '#4d7778',
    sea4: '#3b5f66',
    sea5: '#2d4b52',
    sea6: '#1f363d',
    denimDark: '#3a4f66',
    denimMid: '#49627d',
    denimLight: '#5e7994',
    knitBase: '#6b221e',
    knitLight: '#ad3d32',
    knitMid: '#8f2e26',
    cream: '#f7eedb',
    desk: '#7a5c43',
  },
  'candy-pop': {
    name: 'Candy Pop',
    sky: '#9ce5f4',
    skySoft: '#b6ecfa',
    sun: '#ffe066',
    accent1: '#ff6b9d',
    accent2: '#ffd166',
    accent3: '#4ea8de',
    accent4: '#56cfe1',
    accent5: '#b388eb',
    night: '#2d1e5f',
    hill: '#482e8a',
    sea1: '#a8e6ff',
    sea2: '#6ecbf5',
    sea3: '#40a8e8',
    sea4: '#2d82d4',
    sea5: '#2364b8',
    sea6: '#19468f',
    denimDark: '#4d5cb8',
    denimMid: '#6273cf',
    denimLight: '#7b8ce0',
    knitBase: '#a81c57',
    knitLight: '#eb4b8b',
    knitMid: '#d12e6e',
    cream: '#fff9f2',
    desk: '#3a5d7c',
  },
  'midnight-neon': {
    name: 'Midnight Neon',
    sky: '#2c366b',
    skySoft: '#374482',
    sun: '#ffd452',
    accent1: '#ff5e78',
    accent2: '#ffbe3d',
    accent3: '#38d9c0',
    accent4: '#8b7dff',
    accent5: '#ff85c0',
    night: '#131636',
    hill: '#23285e',
    sea1: '#4b68b8',
    sea2: '#38529e',
    sea3: '#2a3f82',
    sea4: '#1e2f69',
    sea5: '#152252',
    sea6: '#0d173d',
    denimDark: '#26386b',
    denimMid: '#314985',
    denimLight: '#415da1',
    knitBase: '#631347',
    knitLight: '#bd2b7b',
    knitMid: '#961e62',
    cream: '#f5f0e6',
    desk: '#1b2238',
  },
  'botanical-sage': {
    name: 'Botanical Sage',
    sky: '#b8d9c8',
    skySoft: '#cde6d9',
    sun: '#f5cf6e',
    accent1: '#d96b52',
    accent2: '#e8b44c',
    accent3: '#4c8c7c',
    accent4: '#78a868',
    accent5: '#b88ca8',
    night: '#1f3330',
    hill: '#2e4a44',
    sea1: '#9ed1c2',
    sea2: '#68b0a1',
    sea3: '#438f82',
    sea4: '#31736a',
    sea5: '#245954',
    sea6: '#19403e',
    denimDark: '#365e6b',
    denimMid: '#467380',
    denimLight: '#5a8a96',
    knitBase: '#7a2c24',
    knitLight: '#c45241',
    knitMid: '#a33e31',
    cream: '#faf4e6',
    desk: '#345446',
  },
};

export const paletteSchema = z.enum([
  'sunset-craft',
  'vintage-kraft',
  'candy-pop',
  'midnight-neon',
  'botanical-sage',
]);

export const stickerStyleSchema = z.enum(['scissor', 'clean', 'none']);
export const cutoutShapeSchema = z.enum(['scissor', 'heart', 'star', 'circle', 'stamp']);
export const propAccessorySchema = z.enum(['none', 'crown', 'partyhat', 'glasses', 'bow', 'halo']);
export const sfxModeSchema = z.enum(['classic', 'cartoon', 'asmr', 'off']);
export const videoFormatSchema = z.enum(['portrait', 'square', 'wide']);
export const bgmTrackSchema = z.enum([
  'bgm_playful',
  'bgm_party',
  'bgm_chill',
  'bgm_retro',
  'bgm_cosmic',
  'bgm_lofi',
  'bgm_arcade',
  'bgm_acoustic',
  'bgm_jazz',
  'bgm_epic',
  'none',
]);

export const posesSchema = z.object({
  idle: z.string().default(''),
  jump: z.string().default(''),
  surf: z.string().default(''),
  happy: z.string().default(''),
  surprised: z.string().default(''),
});

export const baseCollageSchema = z.object({
  photo: z.string().default('me.png'),
  photos: z.array(z.string()).default([]),
  poses: posesSchema.default({idle: '', jump: '', surf: '', happy: '', surprised: ''}),
  palette: paletteSchema.default('sunset-craft'),
  armColor: zColor().default('#e9ae72'),
  handColor: zColor().default('#f9ecd9'),
  stickerStyle: stickerStyleSchema.default('scissor'),
  cutoutShape: cutoutShapeSchema.default('scissor'),
  propAccessory: propAccessorySchema.default('none'),
  stopMotionStep: z.number().int().min(1).max(6).default(3),
  craftLighting: z.boolean().default(true),
  cameraShake: z.boolean().default(true),
  format: videoFormatSchema.default('portrait'),
  bgmTrack: bgmTrackSchema.default('bgm_playful'),
  customAudio: z.string().default(''),
  audioStartSec: z.number().min(0).max(600).default(0),
  voiceAudio: z.string().default(''),
  bgmVolume: z.number().min(0).max(1).default(0.32),
  sfxVolume: z.number().min(0).max(1.5).default(0.95),
  sfxMode: sfxModeSchema.default('classic'),
  deskTitle: z.string().default('PAPER COLLAGE'),
  deskSubtitle: z.string().default('HANDCRAFTED EDITION'),
});

export type BaseCollageProps = z.infer<typeof baseCollageSchema>;

export const DEFAULT_BASE_PROPS: BaseCollageProps = {
  photo: 'me.png',
  photos: [],
  poses: {idle: '', jump: '', surf: '', happy: '', surprised: ''},
  palette: 'sunset-craft',
  armColor: '#e9ae72',
  handColor: '#f9ecd9',
  stickerStyle: 'scissor',
  cutoutShape: 'scissor',
  propAccessory: 'none',
  stopMotionStep: 3,
  craftLighting: true,
  cameraShake: true,
  format: 'portrait',
  bgmTrack: 'bgm_playful',
  customAudio: '',
  audioStartSec: 0,
  voiceAudio: '',
  bgmVolume: 0.32,
  sfxVolume: 0.95,
  sfxMode: 'classic',
  deskTitle: 'PAPER COLLAGE',
  deskSubtitle: 'HANDCRAFTED EDITION',
};

const CollageContext = createContext<BaseCollageProps>(DEFAULT_BASE_PROPS);
const PhotoSlotContext = createContext<number>(0);

export const CollageProvider: React.FC<{value: Partial<BaseCollageProps>; children: React.ReactNode}> = ({
  value,
  children,
}) => {
  const merged: BaseCollageProps = {
    ...DEFAULT_BASE_PROPS,
    ...value,
    photos: value.photos ?? DEFAULT_BASE_PROPS.photos,
    poses: {...DEFAULT_BASE_PROPS.poses, ...(value.poses ?? {})},
  };
  return <CollageContext.Provider value={merged}>{children}</CollageContext.Provider>;
};

/** Wrap any scene in <PhotoSlot index={i}> to automatically cycle uploaded multi-photos! */
export const PhotoSlot: React.FC<{index: number; children: React.ReactNode}> = ({index, children}) => (
  <PhotoSlotContext.Provider value={index}>{children}</PhotoSlotContext.Provider>
);

export const useCollage = (): BaseCollageProps => useContext(CollageContext);
export const usePalette = (): Palette => PALETTES[useCollage().palette] ?? PALETTES['sunset-craft'];
export const usePhotoSlot = (): number => useContext(PhotoSlotContext);

export const resolvePoseFile = (cfg: BaseCollageProps, pose?: PoseName, slotIndex = 0): string => {
  const cleanPhotos = (cfg.photos ?? []).filter((p) => typeof p === 'string' && p.trim().length > 0);
  if (cleanPhotos.length > 0) {
    return cleanPhotos[((slotIndex % cleanPhotos.length) + cleanPhotos.length) % cleanPhotos.length];
  }
  if (pose && cfg.poses[pose] && cfg.poses[pose].trim().length > 0) {
    return cfg.poses[pose].trim();
  }
  return cfg.photo || 'me.png';
};

export const formatDimensions = (format?: VideoFormat): {width: number; height: number} => {
  if (format === 'square') return {width: 1080, height: 1080};
  if (format === 'wide') return {width: 1920, height: 1080};
  return {width: 1080, height: 1920};
};
