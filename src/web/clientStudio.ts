/**
 * 100% Client-Side Studio helpers for static GitHub Pages deployments:
 * - Automatic detection of local Node/Remotion server vs static GitHub Pages mode
 * - Browser-native AI background removal (@imgly/background-removal) + tight canvas smart crop + arm-color matching
 * - In-browser live video recording via MediaRecorder + Region Capture (CropTarget)
 */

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

/**
 * Captures the live @remotion/player element with synced audio directly in Chrome/Edge
 * on static GitHub Pages (using Region Capture CropTarget when available + MediaRecorder).
 */
export async function recordPlayerInBrowser(
  targetEl: HTMLElement,
  durationMs: number,
  onProgress: (pct: number) => void,
  onStartPlayback: () => void,
): Promise<{blobUrl: string; filenameExt: string}> {
  if (!navigator.mediaDevices?.getDisplayMedia) {
    throw new Error('Browser recording requires Chrome or Edge desktop (or run `npm run web` locally for full MP4 export).');
  }

  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: {displaySurface: 'browser', frameRate: 30} as MediaTrackConstraints,
    audio: true,
    // @ts-expect-error Chrome current-tab hint
    preferCurrentTab: true,
    selfBrowserSurface: 'include',
  });

  const videoTrack = stream.getVideoTracks()[0];
  try {
    // Crop recording tightly to ONLY the live video player box in supported Chromium browsers
    const winAny = window as any;
    if (winAny.CropTarget?.fromElement && typeof (videoTrack as any)?.cropTo === 'function') {
      const cropTarget = await winAny.CropTarget.fromElement(targetEl);
      await (videoTrack as any).cropTo(cropTarget);
    }
  } catch {
    // Continue recording full tab if Region Capture isn't supported
  }

  const mimeCandidates = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
  const recorder = new MediaRecorder(stream, mimeType ? {mimeType, videoBitsPerSecond: 6_000_000} : undefined);
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  return new Promise((resolve, reject) => {
    const startTs = performance.now();
    const tick = window.setInterval(() => {
      const pct = Math.min(99, Math.round(((performance.now() - startTs) / durationMs) * 100));
      onProgress(pct);
    }, 150);

    const cleanup = () => {
      window.clearInterval(tick);
      stream.getTracks().forEach((t) => t.stop());
    };

    recorder.onerror = () => {
      cleanup();
      reject(new Error('Recording interrupted'));
    };

    recorder.onstop = () => {
      cleanup();
      onProgress(100);
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, {type: mimeType || 'video/webm'});
      resolve({blobUrl: URL.createObjectURL(blob), filenameExt: ext});
    };

    onStartPlayback();
    recorder.start(250);

    window.setTimeout(() => {
      if (recorder.state !== 'inactive') recorder.stop();
    }, durationMs + 250);
  });
}
