import {spawn} from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import multer from 'multer';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');
const OUT_WEB_DIR = path.join(ROOT, 'out', 'web');
const DIST_WEB_DIR = path.join(ROOT, 'dist-web');
const PORT = Number(process.env.PORT || 4000);

fs.mkdirSync(UPLOADS_DIR, {recursive: true});
fs.mkdirSync(OUT_WEB_DIR, {recursive: true});

const app = express();
app.use(express.json({limit: '4mb'}));

// CORS for local Vite dev mode (if running dev server on 5173)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const upload = multer({
  dest: UPLOADS_DIR,
  limits: {fileSize: 30 * 1024 * 1024}, // 30MB
});

// ---- Cached Remotion Webpack Bundle (pre-warmed once for fast MP4 renders!) ----
let bundlePromise = null;
let bundleReady = false;

function getBundle() {
  if (!bundlePromise) {
    console.log('[paper-cut] Pre-warming Remotion render bundle...');
    bundlePromise = bundle({
      entryPoint: path.join(ROOT, 'src', 'index.ts'),
      publicDir: PUBLIC_DIR,
    })
      .then((loc) => {
        bundleReady = true;
        console.log('[paper-cut] Remotion bundle ready:', loc);
        return loc;
      })
      .catch((err) => {
        bundlePromise = null;
        console.error('[paper-cut] Bundle error:', err);
        throw err;
      });
  }
  return bundlePromise;
}

// ---- Python AI cutout helper (rembg + Pillow smart crop) ----
function runCutoutPython(inputPath, outputPath, keepBg = false) {
  return new Promise((resolve, reject) => {
    const args = [path.join(__dirname, 'cutout.py'), inputPath, outputPath];
    if (keepBg) args.push('--keep-bg');
    const py = spawn('python', args, {cwd: ROOT});
    let stdout = '';
    let stderr = '';
    py.stdout.on('data', (d) => (stdout += d.toString()));
    py.stderr.on('data', (d) => (stderr += d.toString()));
    py.on('error', reject);
    py.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(stderr.trim() || `cutout.py exited with code ${code}`));
      }
      try {
        // Parse last JSON line (rembg may emit download progress on stdout/stderr first time)
        const lines = stdout
          .trim()
          .split(/\r?\n/)
          .filter((l) => l.trim().startsWith('{'));
        const parsed = JSON.parse(lines[lines.length - 1] || '{}');
        resolve(parsed);
      } catch (e) {
        reject(new Error(`Invalid cutout output: ${stdout}`));
      }
    });
  });
}

// ---- Render Jobs State ----
const jobs = new Map();

function toLocalServerUrl(val) {
  if (typeof val !== 'string' || !val.trim()) return val;
  if (val.startsWith('/uploads/') || val.startsWith('/sfx/')) {
    return `http://127.0.0.1:${PORT}${val}`;
  }
  return val;
}

// ---- API Routes ----
app.get('/api/health', (_req, res) => {
  res.json({ok: true, bundleReady, port: PORT});
});

app.post('/api/upload-photo', upload.single('photo'), async (req, res) => {
  if (!req.file) return res.status(400).json({error: 'No photo uploaded'});
  const keepBg = req.body?.keepBg === 'true';
  const id = crypto.randomBytes(6).toString('hex');
  const ext = path.extname(req.file.originalname || '.png').toLowerCase() || '.png';
  const rawName = `raw_${id}${ext}`;
  const rawPath = path.join(UPLOADS_DIR, rawName);
  const outName = `${keepBg ? 'keep' : 'cut'}_${id}.png`;
  const outPath = path.join(UPLOADS_DIR, outName);

  try {
    fs.renameSync(req.file.path, rawPath);
    const info = await runCutoutPython(rawPath, outPath, keepBg);
    res.json({
      ok: true,
      id,
      rawFile: rawName,
      url: `/uploads/${outName}`,
      bgRemoved: Boolean(info.bgRemoved),
      armColor: info.armColor || '#e9ae72',
      handColor: info.handColor || '#f9ecd9',
    });
  } catch (err) {
    console.error('[upload-photo] error:', err);
    try {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    } catch {}
    res.status(500).json({error: err.message || 'Background removal failed'});
  }
});

app.post('/api/toggle-cutout', async (req, res) => {
  const {rawFile, keepBg} = req.body || {};
  if (!rawFile || typeof rawFile !== 'string' || rawFile.includes('..') || rawFile.includes('/') || rawFile.includes('\\')) {
    return res.status(400).json({error: 'Invalid rawFile'});
  }
  const rawPath = path.join(UPLOADS_DIR, rawFile);
  if (!fs.existsSync(rawPath)) {
    return res.status(404).json({error: 'Original upload not found'});
  }
  const id = rawFile.replace(/^raw_/, '').replace(/\.[^.]+$/, '');
  const outName = `${keepBg ? 'keep' : 'cut'}_${id}.png`;
  const outPath = path.join(UPLOADS_DIR, outName);
  try {
    let info = {bgRemoved: !keepBg, armColor: '#e9ae72', handColor: '#f9ecd9'};
    if (!fs.existsSync(outPath)) {
      info = await runCutoutPython(rawPath, outPath, Boolean(keepBg));
    }
    res.json({
      ok: true,
      url: `/uploads/${outName}`,
      bgRemoved: !keepBg,
      armColor: info.armColor,
      handColor: info.handColor,
    });
  } catch (err) {
    console.error('[toggle-cutout] error:', err);
    res.status(500).json({error: err.message || 'Could not process cutout'});
  }
});

app.post('/api/upload-audio', upload.single('audio'), (req, res) => {
  if (!req.file) return res.status(400).json({error: 'No audio uploaded'});
  const id = crypto.randomBytes(6).toString('hex');
  const origName = req.file.originalname || 'custom-audio.mp3';
  const ext = (path.extname(origName).toLowerCase() || '.mp3').replace(/[^.a-z0-9]/g, '');
  const safeName = `audio_${id}${ext}`;
  const finalPath = path.join(UPLOADS_DIR, safeName);
  fs.renameSync(req.file.path, finalPath);
  res.json({
    ok: true,
    url: `/uploads/${safeName}`,
    name: origName,
  });
});

app.post('/api/render', async (req, res) => {
  const {templateId, props = {}, outputType = 'mp4', quality = 'fast'} = req.body || {};
  if (!templateId || typeof templateId !== 'string') {
    return res.status(400).json({error: 'Missing templateId'});
  }
  const isGif = outputType === 'gif';
  const ext = isGif ? 'gif' : 'mp4';
  const jobId = crypto.randomBytes(6).toString('hex');
  const outFile = path.join(OUT_WEB_DIR, `${jobId}.${ext}`);
  const fmtTag = props.format && props.format !== 'portrait' ? `-${props.format}` : '';
  const downloadName = `paper-cut-${templateId.toLowerCase()}${fmtTag}.${ext}`;

  const job = {
    id: jobId,
    templateId,
    status: 'preparing',
    progress: 0,
    downloadName,
    outFile,
    error: null,
  };
  jobs.set(jobId, job);
  res.json({ok: true, jobId});

  // Run render asynchronously in the background
  (async () => {
    try {
      const serveUrl = await getBundle();
      const rawPhotos = Array.isArray(props.photos) ? props.photos.map(toLocalServerUrl) : [];
      const inputProps = {
        ...props,
        photo: toLocalServerUrl(props.photo || 'me.png'),
        photos: rawPhotos,
        customAudio: toLocalServerUrl(props.customAudio || ''),
        voiceAudio: toLocalServerUrl(props.voiceAudio || ''),
      };

      const composition = await selectComposition({
        serveUrl,
        id: templateId,
        inputProps,
      });

      job.status = 'rendering';
      const concurrency = Math.max(2, Math.min(6, Math.floor(os.cpus().length / 2) || 4));
      const scale = isGif ? 0.45 : quality === 'full' ? 1 : 0.67;

      await renderMedia({
        composition,
        serveUrl,
        codec: isGif ? 'gif' : 'h264',
        outputLocation: outFile,
        inputProps,
        imageFormat: isGif ? 'png' : 'jpeg',
        jpegQuality: isGif ? undefined : 92,
        scale,
        everyNthFrame: isGif ? 2 : 1,
        concurrency,
        onProgress: ({progress}) => {
          job.progress = Math.round(progress * 100);
        },
      });

      job.status = 'done';
      job.progress = 100;
      console.log(`[paper-cut] Render complete: ${outFile}`);
    } catch (err) {
      console.error(`[paper-cut] Render failed (${jobId}):`, err);
      job.status = 'error';
      job.error = err.message || 'Render failed';
    }
  })();
});

app.get('/api/render/:jobId', (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job) return res.status(404).json({error: 'Render job not found'});
  res.json({
    id: job.id,
    status: job.status,
    progress: job.progress,
    downloadUrl: job.status === 'done' ? `/api/download/${job.id}` : null,
    filename: job.downloadName,
    error: job.error,
  });
});

app.get('/api/download/:jobId', (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job || job.status !== 'done' || !fs.existsSync(job.outFile)) {
    return res.status(404).json({error: 'Video not ready'});
  }
  res.download(job.outFile, job.downloadName);
});

// Serve public assets (sfx, thumbnails, ui textures, uploaded photos/audio)
app.use(express.static(PUBLIC_DIR));

// Serve built Vite Paper Website
if (fs.existsSync(DIST_WEB_DIR)) {
  app.use(express.static(DIST_WEB_DIR));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST_WEB_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`\n✂️  PAPER CUT Website ready at: http://localhost:${PORT}\n`);
  // Pre-warm Remotion bundle in background so first Download click starts fast!
  setTimeout(() => {
    getBundle().catch(() => {});
  }, 1500);
});
