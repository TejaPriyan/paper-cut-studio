/**
 * 100% Client-Side Studio helpers for static deployments (Vercel / GitHub Pages):
 * - Automatic detection of local Node/Remotion server vs static mode
 * - Browser-native AI background removal (@imgly/background-removal) + tight canvas smart crop + arm-color matching
 * - Universal in-browser MP4 / WebM / GIF exporter with synced BGM, voiceover & Foley SFX
 *   (works on desktop & mobile Chrome, Safari, Edge, Firefox without screen-sharing permissions)
 */

import {ArrayBufferTarget, Muxer} from 'mp4-muxer';
import {applyPalette, GIFEncoder, quantize} from 'gifenc';
import {type AudioExportCollector, setAudioExportCollector} from '../paper';
import {assetUrl} from './assetUrl';

export async function checkHasLocalServer(): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 1400);
    const res = await fetch('/api/health', {signal: ctrl.signal});
    window.clearTimeout(timer);
    if (!res.ok) return false;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return false;
    const data = await res.json();
    return Boolean(data?.ok);
  } catch {
    return false;
  }
}

function loadBitmap(src: Blob | File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(src);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

function hasExistingTransparency(img: HTMLImageElement): boolean {
  const c = document.createElement('canvas');
  c.width = 120;
  c.height = 120;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, 120, 120);
  const {data} = ctx.getImageData(0, 0, 120, 120);
  let transparent = 0;
  let opaque = 0;
  const total = 120 * 120;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 210) transparent++;
    if (data[i] > 235) opaque++;
  }
  return transparent / total > 0.04 && opaque / total > 0.04;
}

function detectArmColorsFromCanvas(canvas: HTMLCanvasElement): {armColor: string; handColor: string} {
  const small = document.createElement('canvas');
  small.width = 80;
  small.height = 80;
  const ctx = small.getContext('2d')!;
  ctx.drawImage(canvas, 0, 0, 80, 80);
  const {data} = ctx.getImageData(0, 0, 80, 80);
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;
  for (let y = 44; y < 74; y++) {
    for (let x = 18; x < 62; x++) {
      const idx = (y * 80 + x) * 4;
      if (data[idx + 3] > 200) {
        rSum += data[idx];
        gSum += data[idx + 1];
        bSum += data[idx + 2];
        count++;
      }
    }
  }
  if (count === 0) return {armColor: '#e9ae72', handColor: '#f9ecd9'};
  let ar = Math.round(rSum / count);
  let ag = Math.round(gSum / count);
  let ab = Math.round(bSum / count);
  const lum = 0.299 * ar + 0.587 * ag + 0.114 * ab;
  if (lum < 75) {
    ar = Math.min(255, ar + 55);
    ag = Math.min(255, ag + 55);
    ab = Math.min(255, ab + 55);
  }
  const hr = Math.min(255, Math.round(ar * 0.45 + 250 * 0.55));
  const hg = Math.min(255, Math.round(ag * 0.45 + 238 * 0.55));
  const hb = Math.min(255, Math.round(ab * 0.45 + 220 * 0.55));
  const hex = (n: number) => n.toString(16).padStart(2, '0');
  return {
    armColor: `#${hex(ar)}${hex(ag)}${hex(ab)}`,
    handColor: `#${hex(hr)}${hex(hg)}${hex(hb)}`,
  };
}

function smartCropToSquareDataUrl(img: HTMLImageElement, keepBg: boolean): {url: string; armColor: string; handColor: string} {
  const S = 900;
  const PAD = 44;
  const INNER = S - PAD * 2;
  const out = document.createElement('canvas');
  out.width = S;
  out.height = S;
  const outCtx = out.getContext('2d')!;

  if (keepBg) {
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = Math.floor((img.naturalWidth - side) / 2);
    const sy = Math.max(0, Math.floor((img.naturalHeight - side) / 3));
    outCtx.drawImage(img, sx, sy, side, side, PAD, PAD, INNER, INNER);
  } else {
    // Draw to working canvas, clean faint alpha noise & find tight subject bounding box
    const maxW = 1200;
    const scaleIn = Math.min(1, maxW / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scaleIn));
    const h = Math.max(1, Math.round(img.naturalHeight * scaleIn));
    const work = document.createElement('canvas');
    work.width = w;
    work.height = h;
    const wCtx = work.getContext('2d')!;
    wCtx.drawImage(img, 0, 0, w, h);
    const imgData = wCtx.getImageData(0, 0, w, h);
    const d = imgData.data;

    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ai = (y * w + x) * 4 + 3;
        let a = d[ai];
        if (a < 28) {
          d[ai] = 0;
          a = 0;
        } else if (a > 230) {
          d[ai] = 255;
          a = 255;
        }
        if (a >= 32) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    wCtx.putImageData(imgData, 0, 0);

    const bw = maxX >= minX ? maxX - minX + 1 : w;
    const bh = maxY >= minY ? maxY - minY + 1 : h;
    const bx = maxX >= minX ? minX : 0;
    const by = maxY >= minY ? minY : 0;

    const fitScale = Math.min(INNER / bw, INNER / bh);
    const nw = Math.max(1, Math.round(bw * fitScale));
    const nh = Math.max(1, Math.round(bh * fitScale));
    const ox = Math.round((S - nw) / 2);
    const oy = Math.round((S - nh) / 2);
    outCtx.drawImage(work, bx, by, bw, bh, ox, oy, nw, nh);
  }

  const colors = detectArmColorsFromCanvas(out);
  return {url: out.toDataURL('image/png'), ...colors};
}

/** Runs real ONNX AI background removal directly in the visitor's browser (for static GitHub Pages!). */
export async function cutoutInBrowser(
  file: File,
  keepBg: boolean,
): Promise<{url: string; bgRemoved: boolean; armColor: string; handColor: string}> {
  const original = await loadBitmap(file);
  if (keepBg) {
    const framed = smartCropToSquareDataUrl(original, true);
    return {...framed, bgRemoved: false};
  }
  if (hasExistingTransparency(original)) {
    const framed = smartCropToSquareDataUrl(original, false);
    return {...framed, bgRemoved: true};
  }
  const {removeBackground} = await import('@imgly/background-removal');
  const cutoutBlob = await removeBackground(file, {
    model: 'isnet_quint8',
    output: {format: 'image/png'},
  });
  const cutImg = await loadBitmap(cutoutBlob);
  const framed = smartCropToSquareDataUrl(cutImg, false);
  return {...framed, bgRemoved: true};
}

// ============================================================================
// Universal Client-Side Video (MP4 / WebM) & GIF Exporter
// Works on desktop & mobile browsers without getDisplayMedia screen sharing!
// ============================================================================

export interface ExportablePlayerHandle {
  pause: () => void;
  play: () => void;
  seekTo: (frame: number) => void;
  mute: () => void;
  unmute: () => void;
  isMuted: () => boolean;
  isPlaying: () => boolean;
}

export interface ClientExportOptions {
  playerWrapEl: HTMLElement;
  playerRef: ExportablePlayerHandle;
  compositionWidth: number;
  compositionHeight: number;
  durationInFrames: number;
  fps?: number;
  stopMotionStep?: number;
  outputType: 'mp4' | 'gif';
  quality: 'fast' | 'full';
  hasAudioExpected: boolean;
  onProgress: (pct: number) => void;
}

const dataUriCache = new Map<string, string>();
const xmlSerializer = new XMLSerializer();

async function fetchAsDataUri(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) return url;
  const cached = dataUriCache.get(url);
  if (cached) return cached;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load asset: ${url}`);
  const blob = await res.blob();
  const dataUri = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('FileReader failed'));
    reader.readAsDataURL(blob);
  });
  dataUriCache.set(url, dataUri);
  return dataUri;
}

function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function loadSvgImage(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'sync';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve(img), () => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = () => reject(new Error('Could not rasterize animation frame'));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
  });
}

/**
 * Serializes the live `[data-craft-stage="true"]` composition DOM into a self-contained SVG
 * `<foreignObject>` with inlined assets & hoisted SVG filters, then draws it cleanly onto `ctx`.
 */
async function renderStageToCanvas(
  playerWrapEl: HTMLElement,
  compW: number,
  compH: number,
  ctx: CanvasRenderingContext2D,
  outW: number,
  outH: number,
  grainDataUri: string,
): Promise<void> {
  const stageEl = playerWrapEl.querySelector('[data-craft-stage="true"]') as HTMLElement | null;
  if (!stageEl) throw new Error('Animation preview is not ready yet');

  // Ensure any live <img> tags in the stage have their sources cached as data URIs
  const liveImgs = Array.from(stageEl.querySelectorAll('img'));
  await Promise.all(
    liveImgs.map(async (img) => {
      const src = img.getAttribute('src') || img.currentSrc || '';
      if (src && !src.startsWith('data:')) {
        try {
          await fetchAsDataUri(src);
        } catch {}
      }
    }),
  );

  const clone = stageEl.cloneNode(true) as HTMLElement;

  // Strip <audio> tags (visual capture only)
  clone.querySelectorAll('audio').forEach((node) => node.remove());

  // Hoist root CraftFilters <defs> to outer SVG so url(#craft-sticker-scissor) resolves in all engines
  let hoistedDefs = '';
  clone.querySelectorAll('svg').forEach((svgNode) => {
    const wAttr = svgNode.getAttribute('width');
    const hAttr = svgNode.getAttribute('height');
    if (wAttr === '0' && hAttr === '0') {
      const defs = svgNode.querySelector('defs');
      if (defs) {
        hoistedDefs += xmlSerializer.serializeToString(defs);
      }
      svgNode.remove();
    }
  });

  // Inline <img> sources
  clone.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || '';
    if (src && !src.startsWith('data:')) {
      const cached = dataUriCache.get(src);
      if (cached) img.setAttribute('src', cached);
    }
  });

  // Inline SVG <image href="..."> (e.g. whaleGrain & knitGrain patterns)
  clone.querySelectorAll('image').forEach((imgNode) => {
    const href = imgNode.getAttribute('href') || imgNode.getAttribute('xlink:href') || '';
    if (href && !href.startsWith('data:')) {
      const replacement = href.includes('grain.png') ? grainDataUri : dataUriCache.get(href) || '';
      if (replacement) {
        imgNode.setAttribute('href', replacement);
        imgNode.removeAttribute('xlink:href');
      }
    }
  });

  // Normalize root clone layout to exact composition dimensions
  clone.style.position = 'relative';
  clone.style.inset = 'auto';
  clone.style.left = '0';
  clone.style.top = '0';
  clone.style.width = `${compW}px`;
  clone.style.height = `${compH}px`;
  clone.style.margin = '0';
  clone.style.transform = 'none';
  clone.style.overflow = 'hidden';

  let serialized = xmlSerializer.serializeToString(clone);

  // Swap repeated paper grain URLs with a single shared CSS variable for fast serialization
  if (grainDataUri) {
    serialized = serialized.replace(/url\((?:&quot;|['"])?[^)'"]*ui\/grain\.png[^)'"]*(?:&quot;|['"])?\)/g, 'var(--export-grain)');
  }

  const styleBlock = grainDataUri
    ? `<style xmlns="http://www.w3.org/1999/xhtml">:root, * { --export-grain: url("${grainDataUri}"); }</style>`
    : '';

  const svgMarkup =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${compW}" height="${compH}" viewBox="0 0 ${compW} ${compH}">` +
    hoistedDefs +
    `<foreignObject x="0" y="0" width="${compW}" height="${compH}">` +
    `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${compW}px;height:${compH}px;position:relative;overflow:hidden;margin:0;padding:0;">` +
    styleBlock +
    serialized +
    `</div>` +
    `</foreignObject>` +
    `</svg>`;

  const frameImg = await loadSvgImage(svgMarkup);
  ctx.clearRect(0, 0, outW, outH);
  ctx.drawImage(frameImg, 0, 0, outW, outH);
}

/**
 * Mixes BGM (with fades & trim), recorded voiceover, and all collected Foley SFX cues
 * into a sample-accurate stereo AudioBuffer using OfflineAudioContext.
 */
async function mixAudioOffline(
  collector: AudioExportCollector,
  durationInFrames: number,
  fps: number,
  sampleRate = 48000,
): Promise<AudioBuffer | null> {
  const hasAny = Boolean(collector.bgm || collector.voice || collector.sfx.size > 0);
  if (!hasAny) return null;

  const OfflineCtx = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
  if (!OfflineCtx) return null;

  const durationSec = durationInFrames / fps;
  const totalSamples = Math.max(1, Math.ceil(durationSec * sampleRate));
  const offlineCtx: OfflineAudioContext = new OfflineCtx(2, totalSamples, sampleRate);

  const uniqueUrls = new Set<string>();
  if (collector.bgm?.url) uniqueUrls.add(collector.bgm.url);
  if (collector.voice?.url) uniqueUrls.add(collector.voice.url);
  for (const cue of collector.sfx.values()) {
    uniqueUrls.add(cue.url);
  }

  const decodedBuffers = new Map<string, AudioBuffer>();
  await Promise.all(
    Array.from(uniqueUrls).map(async (url) => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const arr = await res.arrayBuffer();
        const buf = await offlineCtx.decodeAudioData(arr.slice(0));
        decodedBuffers.set(url, buf);
      } catch {
        // Skip unreadable audio clip without breaking export
      }
    }),
  );

  if (decodedBuffers.size === 0) return null;

  // 1. Background music track with smooth fade-in / fade-out
  if (collector.bgm) {
    const buf = decodedBuffers.get(collector.bgm.url);
    if (buf) {
      const src = offlineCtx.createBufferSource();
      src.buffer = buf;
      src.loop = collector.bgm.loop;
      const gain = offlineCtx.createGain();
      const baseVol = Math.max(0, collector.bgm.volume);

      if (collector.bgm.seamless) {
        gain.gain.setValueAtTime(baseVol, 0);
      } else {
        const fadeInSec = Math.min(12 / fps, durationSec * 0.25);
        const fadeOutSec = Math.min(18 / fps, durationSec * 0.3);
        const fadeOutStart = Math.max(fadeInSec, durationSec - fadeOutSec);
        gain.gain.setValueAtTime(0.0001, 0);
        gain.gain.linearRampToValueAtTime(baseVol, fadeInSec);
        gain.gain.setValueAtTime(baseVol, fadeOutStart);
        gain.gain.linearRampToValueAtTime(0.0001, durationSec);
      }

      src.connect(gain);
      gain.connect(offlineCtx.destination);
      const offset = Math.min(Math.max(0, collector.bgm.startFromSec), Math.max(0, buf.duration - 0.05));
      src.start(0, offset, durationSec);
    }
  }

  // 2. Voiceover recording
  if (collector.voice) {
    const buf = decodedBuffers.get(collector.voice.url);
    if (buf) {
      const src = offlineCtx.createBufferSource();
      src.buffer = buf;
      const gain = offlineCtx.createGain();
      gain.gain.setValueAtTime(collector.voice.volume, 0);
      src.connect(gain);
      gain.connect(offlineCtx.destination);
      src.start(0);
    }
  }

  // 3. Timed Foley SFX cues
  for (const cue of collector.sfx.values()) {
    const buf = decodedBuffers.get(cue.url);
    if (!buf) continue;
    const startSec = cue.startFrame / fps;
    if (startSec >= durationSec) continue;
    const src = offlineCtx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = cue.rate;
    const gain = offlineCtx.createGain();
    gain.gain.setValueAtTime(cue.volume, startSec);
    src.connect(gain);
    gain.connect(offlineCtx.destination);
    const maxDur = Math.min(cue.durationInFrames / fps, durationSec - startSec);
    src.start(startSec, 0, Math.max(0.02, maxDur));
  }

  return offlineCtx.startRendering();
}

interface SupportedVideoCodec {
  config: VideoEncoderConfig;
  muxerCodec: 'avc' | 'vp9';
  width: number;
  height: number;
}

async function pickWebCodecsVideoConfig(
  targetW: number,
  targetH: number,
  fps: number,
): Promise<SupportedVideoCodec | null> {
  if (typeof VideoEncoder !== 'function' || typeof VideoFrame !== 'function') return null;

  const resolutions: [number, number][] = [[targetW, targetH]];
  if (Math.max(targetW, targetH) > 1280) {
    const scale = 1280 / Math.max(targetW, targetH);
    const fw = Math.max(2, Math.round((targetW * scale) / 2) * 2);
    const fh = Math.max(2, Math.round((targetH * scale) / 2) * 2);
    resolutions.push([fw, fh]);
  }

  const avcCodecs = ['avc1.640028', 'avc1.4d0028', 'avc1.420028', 'avc1.42001f'];
  const hwModes: HardwareAcceleration[] = ['prefer-hardware', 'no-preference'];

  for (const [w, h] of resolutions) {
    const bitrate = Math.max(2_500_000, Math.min(8_000_000, Math.round(w * h * 3.8)));
    for (const codec of avcCodecs) {
      for (const hardwareAcceleration of hwModes) {
        const config: VideoEncoderConfig = {
          codec,
          width: w,
          height: h,
          bitrate,
          framerate: fps,
          hardwareAcceleration,
        };
        try {
          const check = await VideoEncoder.isConfigSupported(config);
          if (check.supported) {
            return {config: check.config || config, muxerCodec: 'avc', width: w, height: h};
          }
        } catch {}
      }
    }
  }

  return null;
}

interface SupportedAudioCodec {
  config: AudioEncoderConfig;
  muxerCodec: 'aac' | 'opus';
}

async function pickWebCodecsAudioConfig(sampleRate = 48000): Promise<SupportedAudioCodec | null> {
  if (typeof AudioEncoder !== 'function' || typeof AudioData !== 'function') return null;

  const candidates: Array<{codec: string; muxerCodec: 'aac' | 'opus'}> = [
    {codec: 'mp4a.40.2', muxerCodec: 'aac'},
    {codec: 'opus', muxerCodec: 'opus'},
  ];

  for (const cand of candidates) {
    const config: AudioEncoderConfig = {
      codec: cand.codec,
      sampleRate,
      numberOfChannels: 2,
      bitrate: 128_000,
    };
    try {
      const check = await AudioEncoder.isConfigSupported(config);
      if (check.supported) {
        return {config: check.config || config, muxerCodec: cand.muxerCodec};
      }
    } catch {}
  }

  return null;
}

async function encodeAudioBufferWithWebCodecs(
  audioBuffer: AudioBuffer,
  audioEncoder: AudioEncoder,
  onProgress: (fraction: number) => void,
): Promise<void> {
  const sampleRate = audioBuffer.sampleRate;
  const totalFrames = audioBuffer.length;
  const ch0 = audioBuffer.getChannelData(0);
  const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
  const chunkSize = 4096;

  for (let offset = 0; offset < totalFrames; offset += chunkSize) {
    const count = Math.min(chunkSize, totalFrames - offset);
    const planar = new Float32Array(count * 2);
    planar.set(ch0.subarray(offset, offset + count), 0);
    planar.set(ch1.subarray(offset, offset + count), count);

    const audioData = new AudioData({
      format: 'f32-planar',
      sampleRate,
      numberOfFrames: count,
      numberOfChannels: 2,
      timestamp: Math.round((offset / sampleRate) * 1_000_000),
      data: planar,
    });

    while (audioEncoder.encodeQueueSize > 16) {
      await new Promise((r) => window.setTimeout(r, 10));
    }
    audioEncoder.encode(audioData);
    audioData.close();
    onProgress(Math.min(1, (offset + count) / totalFrames));
  }
}

/**
 * Tier 1: Pure-JS looping GIF export (works on every browser & mobile device).
 */
async function exportGifInBrowser(
  opts: ClientExportOptions,
  grainDataUri: string,
): Promise<{blobUrl: string; filenameExt: 'gif'}> {
  const fps = opts.fps ?? 30;
  const step = Math.max(1, opts.stopMotionStep ?? 3);
  const outW = Math.max(2, Math.round((opts.compositionWidth * 0.4) / 2) * 2);
  const outH = Math.max(2, Math.round((opts.compositionHeight * 0.4) / 2) * 2);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d', {willReadFrequently: true})!;

  const gif = GIFEncoder();
  const totalSteps = Math.ceil(opts.durationInFrames / step);

  for (let idx = 0; idx < totalSteps; idx++) {
    const f = idx * step;
    const spanFrames = Math.min(step, opts.durationInFrames - f);
    const delayMs = Math.max(20, Math.round((spanFrames / fps) * 1000));

    opts.playerRef.seekTo(f);
    await waitForPaint();
    await renderStageToCanvas(
      opts.playerWrapEl,
      opts.compositionWidth,
      opts.compositionHeight,
      ctx,
      outW,
      outH,
      grainDataUri,
    );

    const {data} = ctx.getImageData(0, 0, outW, outH);
    const palette = quantize(data, 256);
    const index = applyPalette(data, palette);
    gif.writeFrame(index, outW, outH, {palette, delay: delayMs, repeat: 0});

    opts.onProgress(Math.min(98, Math.round(((idx + 1) / totalSteps) * 96)));
  }

  gif.finish();
  opts.onProgress(100);
  const bytes = gif.bytes();
  const safeCopy = new Uint8Array(bytes.byteLength);
  safeCopy.set(bytes);
  const blob = new Blob([safeCopy], {type: 'image/gif'});
  return {blobUrl: URL.createObjectURL(blob), filenameExt: 'gif'};
}

/**
 * Tier 2: Offline WebCodecs H.264 MP4 + AAC/Opus audio export via mp4-muxer.
 * Faster than real-time, zero dropped frames, works on Chrome, Edge, Safari 16.4+, iOS & Android.
 */
async function exportMp4WithWebCodecs(
  opts: ClientExportOptions,
  grainDataUri: string,
  collector: AudioExportCollector,
): Promise<{blobUrl: string; filenameExt: 'mp4'} | null> {
  const fps = opts.fps ?? 30;
  const step = Math.max(1, opts.stopMotionStep ?? 3);
  const scale = opts.quality === 'full' ? 1 : 2 / 3;
  const targetW = Math.max(2, Math.round((opts.compositionWidth * scale) / 2) * 2);
  const targetH = Math.max(2, Math.round((opts.compositionHeight * scale) / 2) * 2);

  const videoSupport = await pickWebCodecsVideoConfig(targetW, targetH, fps);
  if (!videoSupport) return null;

  const sampleRate = 48000;
  const audioSupport = opts.hasAudioExpected ? await pickWebCodecsAudioConfig(sampleRate) : null;
  // If audio is expected but browser lacks WebCodecs AudioEncoder (e.g. missing AAC/Opus encoder),
  // let Tier 3 MediaRecorder handle muxing so audio is never silently dropped.
  if (opts.hasAudioExpected && !audioSupport) return null;

  const outW = videoSupport.width;
  const outH = videoSupport.height;
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: videoSupport.muxerCodec,
      width: outW,
      height: outH,
      frameRate: fps,
    },
    audio: audioSupport
      ? {
          codec: audioSupport.muxerCodec,
          numberOfChannels: 2,
          sampleRate,
        }
      : undefined,
    fastStart: 'in-memory',
  });

  let encoderError: Error | null = null;
  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure(videoSupport.config);

  const audioEncoder = audioSupport
    ? new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (err) => {
          encoderError = err instanceof Error ? err : new Error(String(err));
        },
      })
    : null;
  if (audioEncoder && audioSupport) {
    audioEncoder.configure(audioSupport.config);
  }

  try {
    const totalSteps = Math.ceil(opts.durationInFrames / step);
    const frameDurUs = Math.round(1_000_000 / fps);

    for (let idx = 0; idx < totalSteps; idx++) {
      if (encoderError) throw encoderError;
      const startF = idx * step;
      collector.currentGlobalFrame = startF;
      opts.playerRef.seekTo(startF);
      await waitForPaint();
      await renderStageToCanvas(
        opts.playerWrapEl,
        opts.compositionWidth,
        opts.compositionHeight,
        ctx,
        outW,
        outH,
        grainDataUri,
      );

      const repeatCount = Math.min(step, opts.durationInFrames - startF);
      for (let k = 0; k < repeatCount; k++) {
        if (encoderError) throw encoderError;
        const frameIndex = startF + k;
        const vf = new VideoFrame(canvas, {
          timestamp: Math.round((frameIndex / fps) * 1_000_000),
          duration: frameDurUs,
        });
        while (videoEncoder.encodeQueueSize > 8) {
          await new Promise((r) => window.setTimeout(r, 12));
        }
        videoEncoder.encode(vf, {keyFrame: frameIndex % fps === 0});
        vf.close();
      }

      const visualCeiling = audioEncoder ? 80 : 94;
      opts.onProgress(Math.min(visualCeiling, Math.round(((idx + 1) / totalSteps) * visualCeiling)));
    }

    if (audioEncoder) {
      opts.onProgress(82);
      const mixed = await mixAudioOffline(collector, opts.durationInFrames, fps, sampleRate);
      if (mixed) {
        await encodeAudioBufferWithWebCodecs(mixed, audioEncoder, (frac) => {
          opts.onProgress(Math.min(95, 82 + Math.round(frac * 13)));
        });
      } else {
        // Feed brief silence matching duration so declared MP4 audio track stays valid
        const silentLen = Math.max(1024, Math.ceil((opts.durationInFrames / fps) * sampleRate));
        const OfflineCtx = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
        if (OfflineCtx) {
          const silentBuf = new OfflineCtx(2, silentLen, sampleRate).createBuffer(2, silentLen, sampleRate);
          await encodeAudioBufferWithWebCodecs(silentBuf, audioEncoder, (frac) => {
            opts.onProgress(Math.min(95, 82 + Math.round(frac * 13)));
          });
        }
      }
      await audioEncoder.flush();
    }

    await videoEncoder.flush();
    if (encoderError) throw encoderError;

    muxer.finalize();
    opts.onProgress(100);
    const blob = new Blob([target.buffer], {type: 'video/mp4'});
    return {blobUrl: URL.createObjectURL(blob), filenameExt: 'mp4'};
  } finally {
    try {
      if (videoEncoder.state !== 'closed') videoEncoder.close();
    } catch {}
    try {
      if (audioEncoder && audioEncoder.state !== 'closed') audioEncoder.close();
    } catch {}
  }
}

/**
 * Tier 3: Universal Canvas CaptureStream + WebAudio + MediaRecorder fallback
 * (for browsers where WebCodecs H.264/AAC encoding is unavailable, e.g. Linux Chromium or older Firefox/Safari).
 * Still requires ZERO screen sharing permissions!
 */
async function exportVideoWithCanvasRecorder(
  opts: ClientExportOptions,
  grainDataUri: string,
  collector: AudioExportCollector,
): Promise<{blobUrl: string; filenameExt: 'mp4' | 'webm'}> {
  if (typeof MediaRecorder !== 'function' || typeof HTMLCanvasElement.prototype.captureStream !== 'function') {
    throw new Error('This browser does not support video export. Try switching to GIF export or updating your browser.');
  }

  const fps = opts.fps ?? 30;
  const step = Math.max(1, opts.stopMotionStep ?? 3);
  const scale = opts.quality === 'full' ? 2 / 3 : 0.55;
  const outW = Math.max(2, Math.round((opts.compositionWidth * scale) / 2) * 2);
  const outH = Math.max(2, Math.round((opts.compositionHeight * scale) / 2) * 2);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;

  // Step A: Pre-render all unique stop-motion frames as compact offscreen frames so playback never stutters
  const totalSteps = Math.ceil(opts.durationInFrames / step);
  const capturedFrames: HTMLCanvasElement[] = [];

  for (let idx = 0; idx < totalSteps; idx++) {
    const startF = idx * step;
    collector.currentGlobalFrame = startF;
    opts.playerRef.seekTo(startF);
    await waitForPaint();
    await renderStageToCanvas(
      opts.playerWrapEl,
      opts.compositionWidth,
      opts.compositionHeight,
      ctx,
      outW,
      outH,
      grainDataUri,
    );
    const snap = document.createElement('canvas');
    snap.width = outW;
    snap.height = outH;
    snap.getContext('2d')!.drawImage(canvas, 0, 0);
    capturedFrames.push(snap);
    opts.onProgress(Math.min(55, Math.round(((idx + 1) / totalSteps) * 55)));
  }

  // Step B: Mix synced audio offline
  const mixedAudio = opts.hasAudioExpected ? await mixAudioOffline(collector, opts.durationInFrames, fps, 48000) : null;
  opts.onProgress(60);

  // Step C: Stream pre-rendered frames + mixed audio into MediaRecorder
  const canvasStream = canvas.captureStream(fps);
  const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

  let liveAudioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  if (mixedAudio) {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        liveAudioCtx = new AudioCtx({sampleRate: mixedAudio.sampleRate});
        if (liveAudioCtx.state === 'suspended') {
          await liveAudioCtx.resume().catch(() => {});
        }
        const dest = liveAudioCtx.createMediaStreamDestination();
        audioSource = liveAudioCtx.createBufferSource();
        audioSource.buffer = mixedAudio;
        audioSource.connect(dest);
        tracks.push(...dest.stream.getAudioTracks());
      }
    } catch {
      liveAudioCtx = null;
      audioSource = null;
    }
  }

  const combinedStream = new MediaStream(tracks);
  const mimeCandidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
  const recorder = new MediaRecorder(
    combinedStream,
    mimeType ? {mimeType, videoBitsPerSecond: 5_000_000} : {videoBitsPerSecond: 5_000_000},
  );
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const durationMs = (opts.durationInFrames / fps) * 1000;

  return new Promise((resolve, reject) => {
    let rafId = 0;
    let stopped = false;

    const cleanup = () => {
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      try {
        audioSource?.stop();
      } catch {}
      try {
        liveAudioCtx?.close();
      } catch {}
      combinedStream.getTracks().forEach((t) => t.stop());
    };

    recorder.onerror = () => {
      cleanup();
      reject(new Error('Video recording interrupted'));
    };

    recorder.onstop = () => {
      cleanup();
      opts.onProgress(100);
      const ext: 'mp4' | 'webm' = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, {type: mimeType || (ext === 'mp4' ? 'video/mp4' : 'video/webm')});
      resolve({blobUrl: URL.createObjectURL(blob), filenameExt: ext});
    };

    // Draw first frame before starting recorder so frame 0 is never black
    if (capturedFrames[0]) ctx.drawImage(capturedFrames[0], 0, 0);

    recorder.start(250);
    const startTs = performance.now();
    try {
      audioSource?.start(0);
    } catch {}

    let lastStepDrawn = 0;
    const pump = () => {
      if (stopped) return;
      const elapsed = performance.now() - startTs;
      const curFrame = Math.floor((elapsed / 1000) * fps);
      const stepIdx = Math.min(capturedFrames.length - 1, Math.max(0, Math.floor(curFrame / step)));
      if (stepIdx !== lastStepDrawn && capturedFrames[stepIdx]) {
        ctx.drawImage(capturedFrames[stepIdx], 0, 0);
        lastStepDrawn = stepIdx;
      }
      opts.onProgress(Math.min(98, 60 + Math.round((elapsed / durationMs) * 38)));

      if (elapsed >= durationMs + 120) {
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(pump);
    };
    rafId = requestAnimationFrame(pump);
  });
}

/**
 * Exports the active Remotion Player template directly in the user's browser
 * as MP4 (WebCodecs / MediaRecorder), WebM fallback, or looping GIF — on both desktop & mobile.
 */
export async function exportPlayerInBrowser(
  opts: ClientExportOptions,
): Promise<{blobUrl: string; filenameExt: 'mp4' | 'webm' | 'gif'}> {
  const wasPlaying = opts.playerRef.isPlaying();
  const wasMuted = opts.playerRef.isMuted();

  // Pause & mute live preview while stepping through frames
  opts.playerRef.pause();
  opts.playerRef.mute();

  const collector: AudioExportCollector = {
    currentGlobalFrame: 0,
    sfx: new Map(),
    bgm: null,
    voice: null,
  };
  setAudioExportCollector(collector);

  try {
    opts.onProgress(2);
    let grainDataUri = '';
    try {
      grainDataUri = await fetchAsDataUri(assetUrl('ui/grain.png'));
    } catch {}

    if (opts.outputType === 'gif') {
      return await exportGifInBrowser(opts, grainDataUri);
    }

    // Try fast offline WebCodecs MP4 first
    try {
      const mp4Result = await exportMp4WithWebCodecs(opts, grainDataUri, collector);
      if (mp4Result) return mp4Result;
    } catch {
      // Fall through to universal MediaRecorder fallback if WebCodecs fails at runtime
    }

    // Reset audio collector for clean capture if WebCodecs threw partway
    collector.sfx.clear();
    collector.bgm = null;
    collector.voice = null;

    return await exportVideoWithCanvasRecorder(opts, grainDataUri, collector);
  } finally {
    setAudioExportCollector(null);
    if (!wasMuted) opts.playerRef.unmute();
    opts.playerRef.seekTo(0);
    if (wasPlaying) opts.playerRef.play();
  }
}
