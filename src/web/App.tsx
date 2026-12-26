import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Player, type PlayerRef} from '@remotion/player';
import {
  type BgmTrack,
  type CutoutShape,
  formatDimensions,
  type PaletteId,
  type PropAccessory,
  type SfxMode,
  type VideoFormat,
} from '../context';
import {assetUrl} from './assetUrl';
import {checkHasLocalServer, cutoutInBrowser, exportPlayerInBrowser} from './clientStudio';
import {
  CheckStarburst,
  MicPaperIcon,
  MusicDiscIcon,
  PaperPlaneIcon,
  PolaroidIcon,
  PropMiniIcon,
  ScissorsIcon,
  ShapeMiniIcon,
  SpeakerIcon,
  TapeStrip,
  UploadAudioIcon,
} from './PaperIcons';
import {
  MUSIC_OPTIONS,
  PALETTE_SWATCHES,
  PROP_OPTIONS,
  SFX_MODE_OPTIONS,
  SHAPE_OPTIONS,
  TEMPLATES,
} from './templatesCatalog';

const LOGO_COLORS = ['#ec7058', '#f7bd47', '#3b7fc4', '#62b485', '#a293cc', '#ec7058', '#56b4d3', '#f7bd47'];

interface UploadedPhoto {
  url: string;
  rawFile: string | null;
  rawBlob?: File;
  armColor: string;
  handColor: string;
}

type ExportTarget = 'portrait' | 'square' | 'wide' | 'gif';

const formatTime = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
};

export const App: React.FC = () => {
  // ---- Local Server vs Static Deployment Mode ----
  const [hasLocalServer, setHasLocalServer] = useState<boolean>(false);
  useEffect(() => {
    checkHasLocalServer().then(setHasLocalServer);
  }, []);

  // ---- UI Paper Click Sound ----
  const [uiSoundOn, setUiSoundOn] = useState<boolean>(true);
  const playUiSfx = useCallback(
    (name: 'paper_click' | 'snip' | 'sparkle' = 'paper_click') => {
      if (!uiSoundOn) return;
      try {
        const a = new Audio(assetUrl(`sfx/${name}.wav`));
        a.volume = name === 'paper_click' ? 0.28 : 0.45;
        a.play().catch(() => {});
      } catch {}
    },
    [uiSoundOn],
  );

  // ---- Multi-Photo & AI Cutout State (1 to 4 photos!) ----
  const [photos, setPhotos] = useState<UploadedPhoto[]>([
    {url: assetUrl('me.png'), rawFile: null, armColor: '#e9ae72', handColor: '#f9ecd9'},
  ]);
  const [cutoutOn, setCutoutOn] = useState<boolean>(true);
  const [cutoutShape, setCutoutShape] = useState<CutoutShape>('scissor');
  const [propAccessory, setPropAccessory] = useState<PropAccessory>('none');
  const [uploadingPhoto, setUploadingPhoto] = useState<boolean>(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [dragging, setDragging] = useState<boolean>(false);

  // ---- Template, Category, Palette & Quick Word State ----
  const [selectedId, setSelectedId] = useState<string>(TEMPLATES[0].id);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'loops' | 'stories'>('all');
  const [palette, setPalette] = useState<PaletteId>(TEMPLATES[0].defaultPalette);
  const [quickOverrides, setQuickOverrides] = useState<Record<string, string>>({});

  // ---- Music, Audition, Trim, Voiceover & SFX Mood State ----
  const [bgmTrack, setBgmTrack] = useState<BgmTrack>(TEMPLATES[0].defaultBgm);
  const [customAudioUrl, setCustomAudioUrl] = useState<string>('');
  const [customAudioName, setCustomAudioName] = useState<string>('');
  const [customAudioDur, setCustomAudioDur] = useState<number>(0);
  const [audioStartSec, setAudioStartSec] = useState<number>(0);
  const [uploadingAudio, setUploadingAudio] = useState<boolean>(false);
  const [auditioningId, setAuditioningId] = useState<string | null>(null);
  const [bgmVolume, setBgmVolume] = useState<number>(0.36);
  const [sfxVolume, setSfxVolume] = useState<number>(0.95);
  const [sfxMode, setSfxMode] = useState<SfxMode>('classic');

  // ---- Browser Voice Recorder ("Paper Megaphone") ----
  const [recordingVoice, setRecordingVoice] = useState<boolean>(false);
  const [voiceUrl, setVoiceUrl] = useState<string>('');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recTimerRef = useRef<number | null>(null);

  // ---- Export Format, Quality, Render & Confetti State ----
  const [exportTarget, setExportTarget] = useState<ExportTarget>('portrait');
  const [quality, setQuality] = useState<'fast' | 'full'>('fast');
  const [renderStatus, setRenderStatus] = useState<'idle' | 'preparing' | 'rendering' | 'done' | 'error'>('idle');
  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState<string>('paper-cut.mp4');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);

  const primaryPhotoInputRef = useRef<HTMLInputElement>(null);
  const extraPhotoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const auditionAudioRef = useRef<HTMLAudioElement | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const playerRef = useRef<PlayerRef>(null);
  const playerWrapRef = useRef<HTMLDivElement>(null);

  const template = useMemo(() => TEMPLATES.find((t) => t.id === selectedId) ?? TEMPLATES[0], [selectedId]);
  const visibleTemplates = useMemo(
    () => (categoryFilter === 'all' ? TEMPLATES : TEMPLATES.filter((t) => t.category === categoryFilter)),
    [categoryFilter],
  );

  const primaryPhoto = photos[0];
  const hasCustomPhotos = photos.some((p) => p.rawFile !== null || Boolean(p.rawBlob));

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) window.clearInterval(pollTimerRef.current);
      if (recTimerRef.current) window.clearTimeout(recTimerRef.current);
      if (auditionAudioRef.current) auditionAudioRef.current.pause();
    };
  }, []);

  const clearDownload = useCallback(() => {
    if (renderStatus === 'done' || renderStatus === 'error') {
      setRenderStatus('idle');
      setDownloadUrl(null);
      setRenderError(null);
    }
  }, [renderStatus]);

  // ---- Upload Photo (replace primary OR append extra up to 4) ----
  const handlePhotoFile = useCallback(
    async (file: File, mode: 'replace' | 'add' = 'replace') => {
      if (!file.type.startsWith('image/')) {
        setPhotoError('Please choose an image file.');
        return;
      }
      setUploadingPhoto(true);
      setPhotoError(null);
      clearDownload();

      try {
        let entry: UploadedPhoto;
        if (hasLocalServer) {
          const fd = new FormData();
          fd.append('photo', file);
          fd.append('keepBg', String(!cutoutOn));
          const res = await fetch('/api/upload-photo', {method: 'POST', body: fd});
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data.error || 'Could not process photo');
          entry = {
            url: data.url,
            rawFile: data.rawFile,
            rawBlob: file,
            armColor: data.armColor || '#e9ae72',
            handColor: data.handColor || '#f9ecd9',
          };
        } else {
          // 100% Client-Side ONNX AI Background Removal on GitHub Pages!
          const res = await cutoutInBrowser(file, !cutoutOn);
          entry = {
            url: res.url,
            rawFile: null,
            rawBlob: file,
            armColor: res.armColor,
            handColor: res.handColor,
          };
        }

        setPhotos((prev) => {
          const isCustom = (p: UploadedPhoto) => p.rawFile !== null || Boolean(p.rawBlob);
          if (mode === 'add') {
            const cleaned = prev.filter(isCustom);
            return [...cleaned, entry].slice(0, 4);
          }
          const rest = prev.slice(1).filter(isCustom);
          return [entry, ...rest];
        });
        playUiSfx('snip');
      } catch (err: any) {
        setPhotoError(err?.message || 'Upload failed');
      } finally {
        setUploadingPhoto(false);
      }
    },
    [cutoutOn, hasLocalServer, clearDownload, playUiSfx],
  );

  // ---- Toggle AI Cutout ON / OFF across uploaded photos ----
  const handleToggleCutout = useCallback(async () => {
    const nextCutoutOn = !cutoutOn;
    setCutoutOn(nextCutoutOn);
    playUiSfx('paper_click');
    clearDownload();
    if (!photos.some((p) => p.rawFile || p.rawBlob)) return;

    setUploadingPhoto(true);
    setPhotoError(null);
    try {
      const updated = await Promise.all(
        photos.map(async (p) => {
          if (hasLocalServer && p.rawFile) {
            const res = await fetch('/api/toggle-cutout', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({rawFile: p.rawFile, keepBg: !nextCutoutOn}),
            });
            const data = await res.json();
            if (!res.ok || !data.ok) throw new Error(data.error || 'Failed to toggle cutout');
            return {
              ...p,
              url: data.url,
              armColor: data.armColor || p.armColor,
              handColor: data.handColor || p.handColor,
            };
          }
          if (p.rawBlob) {
            const res = await cutoutInBrowser(p.rawBlob, !nextCutoutOn);
            return {...p, url: res.url, armColor: res.armColor, handColor: res.handColor};
          }
          return p;
        }),
      );
      setPhotos(updated);
    } catch (err: any) {
      setPhotoError(err?.message || 'Could not update cutout');
    } finally {
      setUploadingPhoto(false);
    }
  }, [cutoutOn, photos, hasLocalServer, clearDownload, playUiSfx]);

  const handleRemovePhoto = (index: number) => {
    playUiSfx('paper_click');
    clearDownload();
    setPhotos((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [{url: assetUrl('me.png'), rawFile: null, armColor: '#e9ae72', handColor: '#f9ecd9'}];
    });
  };

  // ---- Select Template ----
  const handleSelectTemplate = (tId: string) => {
    const next = TEMPLATES.find((t) => t.id === tId);
    setSelectedId(tId);
    playUiSfx('paper_click');
    if (next) {
      setPalette(next.defaultPalette);
      if (!customAudioUrl) setBgmTrack(next.defaultBgm);
    }
    clearDownload();
  };

  // ---- Solo Music Audition Preview ----
  const handleAudition = (trackId: BgmTrack, e: React.MouseEvent) => {
    e.stopPropagation();
    if (trackId === 'none') return;
    if (auditionAudioRef.current) {
      auditionAudioRef.current.pause();
      auditionAudioRef.current = null;
    }
    if (auditioningId === trackId) {
      setAuditioningId(null);
      return;
    }
    const a = new Audio(assetUrl(`sfx/${trackId}.wav`));
    a.volume = 0.5;
    a.onended = () => setAuditioningId(null);
    a.play().catch(() => {});
    auditionAudioRef.current = a;
    setAuditioningId(trackId);
  };

  // ---- Upload Custom Audio + Measure Duration for Cassette Trimmer ----
  const handleAudioFile = async (file: File) => {
    setUploadingAudio(true);
    clearDownload();
    try {
      let audioUrl = '';
      let audioName = file.name;
      if (hasLocalServer) {
        const fd = new FormData();
        fd.append('audio', file);
        const res = await fetch('/api/upload-audio', {method: 'POST', body: fd});
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Audio upload failed');
        audioUrl = data.url;
        audioName = data.name || file.name;
      } else {
        audioUrl = URL.createObjectURL(file);
      }
      setCustomAudioUrl(audioUrl);
      setCustomAudioName(audioName);
      setAudioStartSec(0);
      const probe = new Audio(audioUrl);
      probe.onloadedmetadata = () => {
        if (Number.isFinite(probe.duration)) setCustomAudioDur(Math.floor(probe.duration));
      };
      playUiSfx('paper_click');
    } catch (err: any) {
      setRenderError(err?.message || 'Could not upload audio');
    } finally {
      setUploadingAudio(false);
    }
  };

  // ---- Browser Voiceover Recorder ("Paper Megaphone", up to 7s) ----
  const handleToggleVoiceRecord = async () => {
    if (recordingVoice && recorderRef.current) {
      recorderRef.current.stop();
      setRecordingVoice(false);
      if (recTimerRef.current) window.clearTimeout(recTimerRef.current);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio: true});
      const chunks: BlobPart[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, {type: rec.mimeType || 'audio/webm'});
        if (hasLocalServer) {
          const fd = new FormData();
          fd.append('audio', blob, 'voice-note.webm');
          try {
            const res = await fetch('/api/upload-audio', {method: 'POST', body: fd});
            const data = await res.json();
            if (res.ok && data.ok) {
              setVoiceUrl(data.url);
              clearDownload();
              playUiSfx('sparkle');
            }
          } catch {}
        } else {
          setVoiceUrl(URL.createObjectURL(blob));
          clearDownload();
          playUiSfx('sparkle');
        }
      };
      rec.start();
      recorderRef.current = rec;
      setRecordingVoice(true);
      // Auto-stop after 7 seconds so clips stay snappy
      recTimerRef.current = window.setTimeout(() => {
        if (rec.state === 'recording') {
          rec.stop();
          setRecordingVoice(false);
        }
      }, 7000);
    } catch {
      setRenderError('Microphone access denied.');
    }
  };

  // ---- Effective Video Format (GIF renders portrait 9:16) ----
  const videoFormat: VideoFormat = exportTarget === 'gif' ? 'portrait' : exportTarget;
  const dims = formatDimensions(videoFormat);

  // ---- Merged Live Props for both Remotion Player & Server Exporter ----
  const playerProps = useMemo(() => {
    const quick = template.quickText;
    const quickValue = quick ? quickOverrides[template.id] : undefined;
    const photoUrls = photos.map((p) => p.url);
    return {
      ...template.defaultProps,
      photo: primaryPhoto.url,
      photos: photoUrls,
      palette,
      armColor: primaryPhoto.armColor,
      handColor: primaryPhoto.handColor,
      cutoutShape,
      propAccessory,
      format: videoFormat,
      bgmTrack: customAudioUrl ? 'none' : bgmTrack,
      customAudio: customAudioUrl,
      audioStartSec,
      voiceAudio: voiceUrl,
      bgmVolume,
      sfxVolume,
      sfxMode,
      ...(quick && quickValue !== undefined ? {[quick.propKey]: quickValue} : {}),
    };
  }, [
    template,
    photos,
    primaryPhoto,
    palette,
    cutoutShape,
    propAccessory,
    videoFormat,
    customAudioUrl,
    bgmTrack,
    audioStartSec,
    voiceUrl,
    bgmVolume,
    sfxVolume,
    sfxMode,
    quickOverrides,
  ]);

  // ---- Render MP4 or Looping GIF & Auto-Download ----
  const handleRenderAndDownload = async () => {
    if (renderStatus === 'preparing' || renderStatus === 'rendering') return;
    playUiSfx('paper_click');
    if (downloadUrl && downloadUrl.startsWith('blob:')) {
      URL.revokeObjectURL(downloadUrl);
    }
    setRenderStatus('preparing');
    setRenderProgress(0);
    setDownloadUrl(null);
    setRenderError(null);

    try {
      // Static Mode (Vercel / GitHub Pages): render MP4/WebM or looping GIF directly in-browser on any device!
      if (!hasLocalServer) {
        if (!playerWrapRef.current || !playerRef.current) throw new Error('Preview not ready');
        setRenderStatus('rendering');
        const hasAudioExpected =
          exportTarget !== 'gif' &&
          (Boolean(customAudioUrl) ||
            Boolean(voiceUrl) ||
            (bgmTrack !== 'none' && bgmVolume > 0.001) ||
            (sfxMode !== 'off' && sfxVolume > 0.001));
        const {blobUrl, filenameExt} = await exportPlayerInBrowser({
          playerWrapEl: playerWrapRef.current,
          playerRef: playerRef.current,
          compositionWidth: dims.width,
          compositionHeight: dims.height,
          durationInFrames: template.durationInFrames,
          fps: 30,
          stopMotionStep: Number((playerProps as Record<string, unknown>).stopMotionStep) || 3,
          outputType: exportTarget === 'gif' ? 'gif' : 'mp4',
          quality,
          hasAudioExpected,
          onProgress: setRenderProgress,
        });
        const fmtTag = exportTarget !== 'gif' && videoFormat !== 'portrait' ? `-${videoFormat}` : '';
        const fname = `paper-cut-${template.id.toLowerCase()}${fmtTag}.${filenameExt}`;
        setRenderStatus('done');
        setRenderProgress(100);
        setDownloadUrl(blobUrl);
        setDownloadName(fname);
        playUiSfx('sparkle');
        setShowConfetti(true);
        window.setTimeout(() => setShowConfetti(false), 2600);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        return;
      }

      const res = await fetch('/api/render', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          templateId: template.id,
          props: playerProps,
          outputType: exportTarget === 'gif' ? 'gif' : 'mp4',
          quality,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Could not start export');
      const {jobId} = data;

      if (pollTimerRef.current) window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = window.setInterval(async () => {
        try {
          const pRes = await fetch(`/api/render/${jobId}`);
          const pData = await pRes.json();
          setRenderProgress(pData.progress ?? 0);
          if (pData.status === 'rendering') setRenderStatus('rendering');
          if (pData.status === 'done' && pData.downloadUrl) {
            if (pollTimerRef.current) window.clearInterval(pollTimerRef.current);
            setRenderStatus('done');
            setRenderProgress(100);
            setDownloadUrl(pData.downloadUrl);
            setDownloadName(pData.filename || `paper-cut.${exportTarget === 'gif' ? 'gif' : 'mp4'}`);
            playUiSfx('sparkle');
            setShowConfetti(true);
            window.setTimeout(() => setShowConfetti(false), 2600);
            const a = document.createElement('a');
            a.href = pData.downloadUrl;
            a.download = pData.filename || 'paper-cut.mp4';
            document.body.appendChild(a);
            a.click();
            a.remove();
          } else if (pData.status === 'error') {
            if (pollTimerRef.current) window.clearInterval(pollTimerRef.current);
            setRenderStatus('error');
            setRenderError(pData.error || 'Export failed');
          }
        } catch {}
      }, 850);
    } catch (err: any) {
      setRenderStatus('error');
      setRenderError(err?.message || 'Export error');
    }
  };

  return (
    <div className="paper-desk">
      {/* Celebratory cut-paper confetti burst on export finish! */}
      {showConfetti && (
        <div className="confetti-burst">
          {Array.from({length: 36}, (_, i) => (
            <span
              key={i}
              className="confetti-scrap"
              style={{
                left: `${(i * 29) % 100}%`,
                backgroundColor: ['#ec7058', '#f7bd47', '#62b485', '#56b4d3', '#ff6b9d', '#fffdf7'][i % 6],
                animationDelay: `${(i % 8) * 0.08}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Ambient decorative cut-paper scraps */}
      <svg className="desk-scraps" width="100%" height="100%" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <polygon points="45,80 78,62 66,98" fill="#f7bd47" />
        <polygon points="1365,95 1402,118 1358,134" fill="#ec7058" />
        <polygon points="92,760 128,742 118,786" fill="#62b485" />
        <polygon points="1340,780 1388,765 1372,812" fill="#56b4d3" />
        <polygon points="710,30 738,16 732,48" fill="#a293cc" />
        <polygon points="28,420 56,434 32,456" fill="#ec7058" />
        <polygon points="1408,450 1432,430 1424,468" fill="#f7bd47" />
      </svg>

      {/* Cut-Paper Header Logo + UI Sound Mute Pill */}
      <header className="paper-header">
        <div className="logo-ribbon">
          <TapeStrip color="#f7bd47" rot={-22} pattern="stripes" className="tape-tl" />
          <TapeStrip color="#62b485" rot={20} pattern="dots" className="tape-tr" />
          <ScissorsIcon size={34} />
          {'PAPER CUT'.split('').map((ch, idx) =>
            ch === ' ' ? (
              <span key={idx} className="cut-space" />
            ) : (
              <span
                key={idx}
                className="cut-letter"
                style={{
                  backgroundColor: LOGO_COLORS[idx % LOGO_COLORS.length],
                  transform: `rotate(${idx % 2 === 0 ? -4 : 3.5}deg)`,
                }}
              >
                {ch}
              </span>
            ),
          )}
        </div>
        <button
          type="button"
          className="ui-sound-toggle"
          title={uiSoundOn ? 'Mute UI paper clicks' : 'Enable UI paper clicks'}
          onClick={() => setUiSoundOn((v) => !v)}
        >
          <SpeakerIcon muted={!uiSoundOn} size={22} />
        </button>
      </header>

      <main className="desk-grid">
        {/* ==================== LEFT CRAFT BOARD (3 SIMPLE STEPS) ==================== */}
        <div className="craft-column">
          {/* STEP 1: PHOTO UPLOAD + MULTI-PHOTO + SHAPES + PROPS */}
          <section className="paper-sheet sheet-kraft">
            <TapeStrip color="#ec7058" rot={-18} pattern="dots" className="tape-tl" />
            <div className="step-badge-row">
              <div className="step-title-group">
                <span className="step-num" style={{backgroundColor: '#ec7058'}}>
                  1
                </span>
                <h2 className="step-title">YOUR PHOTO</h2>
              </div>
              <button
                type="button"
                className={`paper-pill ${cutoutOn ? 'active' : ''}`}
                disabled={uploadingPhoto}
                onClick={handleToggleCutout}
              >
                <ScissorsIcon size={17} />
                {cutoutOn ? 'AI Cutout: ON' : 'AI Cutout: OFF'}
              </button>
            </div>

            <div className="photo-row">
              <div
                className={`polaroid-drop ${dragging ? 'dragging' : ''}`}
                onClick={() => primaryPhotoInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) handlePhotoFile(f, 'replace');
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') primaryPhotoInputRef.current?.click();
                }}
              >
                <div className="polaroid-window">
                  {primaryPhoto?.url ? (
                    <img src={primaryPhoto.url} alt="Your cutout" className="polaroid-preview-img" />
                  ) : (
                    <PolaroidIcon size={50} />
                  )}
                  {uploadingPhoto && (
                    <div className="cutting-overlay">
                      <ScissorsIcon size={40} className="snip-anim" />
                      <span>Cutting BG...</span>
                    </div>
                  )}
                </div>
                <span className="polaroid-caption">{hasCustomPhotos ? 'YOUR STICKER' : 'DROP PHOTO'}</span>
              </div>

              <div className="photo-actions">
                <div className="photo-top-controls">
                  <button
                    type="button"
                    className="paper-btn btn-coral"
                    disabled={uploadingPhoto}
                    onClick={() => primaryPhotoInputRef.current?.click()}
                  >
                    <PolaroidIcon size={24} />
                    {uploadingPhoto ? 'CUTTING...' : hasCustomPhotos ? 'CHANGE PHOTO' : 'UPLOAD PHOTO'}
                  </button>

                  {/* Multi-Photo Tray (1 to 4 photos for multi-scene & Besties!) */}
                  <div className="multi-photo-tray">
                    {photos.map((p, idx) => (
                      <div key={`${p.url}-${idx}`} className="mini-photo-tile" title={`Photo ${idx + 1}`}>
                        <img src={p.url} alt={`Photo ${idx + 1}`} />
                        {photos.length > 1 && (
                          <button
                            type="button"
                            className="mini-photo-del"
                            onClick={() => handleRemovePhoto(idx)}
                            title="Remove photo"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    {photos.length < 4 && (
                      <button
                        type="button"
                        className="mini-photo-add"
                        disabled={uploadingPhoto}
                        title="Add another photo (up to 4)"
                        onClick={() => extraPhotoInputRef.current?.click()}
                      >
                        +
                      </button>
                    )}
                  </div>
                </div>

                {/* One-Tap Sticker Shapes */}
                <div className="craft-mini-row">
                  <span className="mini-row-label">Shape</span>
                  {SHAPE_OPTIONS.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      className={`mini-chip ${cutoutShape === sh.id ? 'active' : ''}`}
                      onClick={() => {
                        setCutoutShape(sh.id);
                        playUiSfx('paper_click');
                        clearDownload();
                      }}
                    >
                      <ShapeMiniIcon shape={sh.id} size={16} />
                      {sh.label}
                    </button>
                  ))}
                </div>

                {/* One-Tap Clip-On Paper Props */}
                <div className="craft-mini-row">
                  <span className="mini-row-label">Prop</span>
                  {PROP_OPTIONS.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      className={`mini-chip ${propAccessory === pr.id ? 'active' : ''}`}
                      onClick={() => {
                        setPropAccessory(pr.id);
                        playUiSfx('paper_click');
                        clearDownload();
                      }}
                    >
                      <PropMiniIcon prop={pr.id} size={16} />
                      {pr.label}
                    </button>
                  ))}
                </div>

                {photoError && <div className="error-slip">{photoError}</div>}
              </div>

              <input
                ref={primaryPhotoInputRef}
                type="file"
                accept="image/*"
                style={{display: 'none'}}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handlePhotoFile(f, 'replace');
                  e.target.value = '';
                }}
              />
              <input
                ref={extraPhotoInputRef}
                type="file"
                accept="image/*"
                style={{display: 'none'}}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handlePhotoFile(f, 'add');
                  e.target.value = '';
                }}
              />
            </div>
          </section>

          {/* STEP 2: 17 PAPER TEMPLATES + 5 COLOR MOOD SWATCHES */}
          <section className="paper-sheet sheet-notebook">
            <TapeStrip color="#56b4d3" rot={14} pattern="stripes" className="tape-tr" />
            <div className="step-badge-row">
              <div className="step-title-group">
                <span className="step-num" style={{backgroundColor: '#3b7fc4'}}>
                  2
                </span>
                <h2 className="step-title">PICK TEMPLATE</h2>
              </div>
              <div className="cat-tabs">
                {(['all', 'loops', 'stories'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`mini-chip ${categoryFilter === cat ? 'active' : ''}`}
                    onClick={() => {
                      setCategoryFilter(cat);
                      playUiSfx('paper_click');
                    }}
                  >
                    {cat === 'all' ? `All (${TEMPLATES.length})` : cat === 'loops' ? 'Loops' : 'Stories'}
                  </button>
                ))}
              </div>
            </div>

            <div className="templates-grid">
              {visibleTemplates.map((t) => {
                const isSelected = t.id === selectedId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`template-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectTemplate(t.id)}
                  >
                    <span className="mini-tape" style={{backgroundColor: t.tapeColor}} />
                    {isSelected && (
                      <span className="template-check">
                        <CheckStarburst size={36} />
                      </span>
                    )}
                    <div className="template-thumb-wrap">
                      <img src={t.thumbnail} alt={t.title} className="template-thumb" loading="lazy" />
                      {t.badge && <span className="template-tag">{t.badge}</span>}
                      <span className="template-dur">{t.durationSec}s</span>
                    </div>
                    <span className="template-name">{t.title}</span>
                  </button>
                );
              })}
            </div>

            {/* 5 Construction-Paper Color Mood Swatches + Optional Quick Sticky Note */}
            <div className="template-footer-bar">
              <div className="palette-row">
                {PALETTE_SWATCHES.map((sw) => (
                  <button
                    key={sw.id}
                    type="button"
                    className={`swatch-chip ${palette === sw.id ? 'active' : ''}`}
                    onClick={() => {
                      setPalette(sw.id);
                      playUiSfx('paper_click');
                      clearDownload();
                    }}
                  >
                    <span className="swatch-dots">
                      {sw.colors.map((c) => (
                        <span key={c} className="swatch-dot" style={{backgroundColor: c}} />
                      ))}
                    </span>
                    {sw.label}
                  </button>
                ))}
              </div>

              {template.quickText && (
                <div className="sticky-note-row">
                  <span className="sticky-note-label">{template.quickText.label}:</span>
                  <input
                    type="text"
                    maxLength={18}
                    className="sticky-note-input"
                    placeholder={template.quickText.placeholder}
                    value={quickOverrides[template.id] ?? template.defaultProps[template.quickText.propKey] ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuickOverrides((prev) => ({...prev, [template.id]: val}));
                      clearDownload();
                    }}
                  />
                </div>
              )}
            </div>
          </section>

          {/* STEP 3: 10 MUSIC TRACKS + CUSTOM AUDIO TRIM + VOICE RECORDER + SFX MOOD */}
          <section className="paper-sheet sheet-cardboard">
            <TapeStrip color="#f7bd47" rot={-14} pattern="dots" className="tape-tl" />
            <div className="step-badge-row">
              <div className="step-title-group">
                <span className="step-num" style={{backgroundColor: '#62b485'}}>
                  3
                </span>
                <h2 className="step-title">MUSIC & SOUND</h2>
              </div>
              <div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}>
                <button
                  type="button"
                  className="paper-btn btn-sky"
                  style={{padding: '7px 13px', fontSize: 14}}
                  disabled={uploadingAudio}
                  onClick={() => audioInputRef.current?.click()}
                >
                  <UploadAudioIcon size={16} />
                  {uploadingAudio ? 'ADDING...' : 'ADD AUDIO'}
                </button>
                <button
                  type="button"
                  className={`paper-btn btn-plum ${recordingVoice ? 'rec-pulse' : ''}`}
                  style={{padding: '7px 13px', fontSize: 14}}
                  onClick={handleToggleVoiceRecord}
                >
                  <MicPaperIcon size={16} />
                  {recordingVoice ? 'STOP REC' : voiceUrl ? 'RE-RECORD' : 'VOICE NOTE'}
                </button>
              </div>
            </div>

            <div className="music-grid">
              {MUSIC_OPTIONS.map((m) => {
                const active = !customAudioUrl && bgmTrack === m.id;
                const isAud = auditioningId === m.id;
                return (
                  <div
                    key={m.id}
                    role="button"
                    tabIndex={0}
                    className={`music-chip ${active ? 'selected' : ''}`}
                    onClick={() => {
                      setCustomAudioUrl('');
                      setCustomAudioName('');
                      setBgmTrack(m.id);
                      playUiSfx('paper_click');
                      clearDownload();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setCustomAudioUrl('');
                        setCustomAudioName('');
                        setBgmTrack(m.id);
                      }
                    }}
                  >
                    <MusicDiscIcon size={18} color={m.color} />
                    <span>{m.label}</span>
                    {m.id !== 'none' && (
                      <button
                        type="button"
                        className="audition-btn"
                        title={isAud ? 'Stop preview' : 'Preview track'}
                        onClick={(e) => handleAudition(m.id, e)}
                      >
                        {isAud ? '■' : '▶'}
                      </button>
                    )}
                  </div>
                );
              })}

              {customAudioUrl && (
                <div className="music-chip custom-audio-chip">
                  <MusicDiscIcon size={18} color="#f7bd47" />
                  <span>{customAudioName.length > 16 ? `${customAudioName.slice(0, 14)}…` : customAudioName}</span>
                  <button
                    type="button"
                    className="chip-clear"
                    title="Remove custom audio"
                    onClick={() => {
                      setCustomAudioUrl('');
                      setCustomAudioName('');
                      setAudioStartSec(0);
                      clearDownload();
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              {voiceUrl && (
                <div className="music-chip voice-ready-chip">
                  <MicPaperIcon size={15} />
                  <span>Voice Added</span>
                  <button
                    type="button"
                    className="chip-clear"
                    title="Remove voice note"
                    onClick={() => {
                      setVoiceUrl('');
                      clearDownload();
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*"
                style={{display: 'none'}}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleAudioFile(f);
                  e.target.value = '';
                }}
              />
            </div>

            {/* Paper Cassette Start-Time Trimmer when user uploads a custom song */}
            {customAudioUrl && customAudioDur > 3 && (
              <div className="cassette-trim-bar">
                <span className="cassette-label">Song Start: {formatTime(audioStartSec)}</span>
                <input
                  type="range"
                  className="paper-range"
                  min={0}
                  max={Math.max(1, customAudioDur - 3)}
                  step={1}
                  value={audioStartSec}
                  onChange={(e) => {
                    setAudioStartSec(Number(e.target.value));
                    clearDownload();
                  }}
                />
                <span className="cassette-label">{formatTime(customAudioDur)}</span>
              </div>
            )}

            {/* SFX Mood + Simple Music/SFX Volume Sliders */}
            <div className="audio-controls-footer">
              <div className="craft-mini-row">
                <span className="mini-row-label">SFX</span>
                {SFX_MODE_OPTIONS.map((sm) => (
                  <button
                    key={sm.id}
                    type="button"
                    className={`mini-chip ${sfxMode === sm.id ? 'active' : ''}`}
                    onClick={() => {
                      setSfxMode(sm.id);
                      playUiSfx('paper_click');
                      clearDownload();
                    }}
                  >
                    {sm.label}
                  </button>
                ))}
              </div>

              <div className="vol-sliders">
                <label className="vol-item">
                  Music
                  <input
                    type="range"
                    min={0}
                    max={0.8}
                    step={0.05}
                    value={bgmVolume}
                    onChange={(e) => {
                      setBgmVolume(Number(e.target.value));
                      clearDownload();
                    }}
                  />
                </label>
                <label className="vol-item">
                  SFX
                  <input
                    type="range"
                    min={0}
                    max={1.4}
                    step={0.05}
                    value={sfxVolume}
                    onChange={(e) => {
                      setSfxVolume(Number(e.target.value));
                      clearDownload();
                    }}
                  />
                </label>
              </div>
            </div>
          </section>
        </div>

        {/* ==================== RIGHT LIVE PREVIEW & MULTI-FORMAT DOWNLOAD ==================== */}
        <aside className="preview-board">
          <div className={`player-paper-frame frame-${videoFormat}`}>
            <TapeStrip color="#f7bd47" rot={-28} pattern="stripes" className="tape-top-l" />
            <TapeStrip color="#ec7058" rot={26} pattern="dots" className="tape-top-r" />
            <div ref={playerWrapRef} className="player-inner" style={{aspectRatio: `${dims.width} / ${dims.height}`}}>
              <Player
                ref={playerRef}
                key={`${template.id}-${videoFormat}-${customAudioUrl}-${audioStartSec}-${voiceUrl}`}
                component={template.component}
                inputProps={playerProps}
                durationInFrames={template.durationInFrames}
                compositionWidth={dims.width}
                compositionHeight={dims.height}
                fps={30}
                style={{width: '100%', height: '100%'}}
                numberOfSharedAudioTags={24}
                controls
                loop
                autoPlay
                clickToPlay
                acknowledgeRemotionLicense
              />
            </div>
          </div>

          {/* Compact Format + Quality Chips */}
          <div className="export-bar">
            <div className="format-chips">
              {(
                [
                  ['portrait', '9:16'],
                  ['square', '1:1'],
                  ['wide', '16:9'],
                  ['gif', 'GIF'],
                ] as [ExportTarget, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`fmt-chip ${exportTarget === id ? 'active' : ''}`}
                  onClick={() => {
                    setExportTarget(id);
                    playUiSfx('paper_click');
                    clearDownload();
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {exportTarget !== 'gif' && (
              <button
                type="button"
                className="fmt-chip"
                title="Switch between Fast 720p and Full 1080p HD"
                onClick={() => {
                  setQuality((q) => (q === 'fast' ? 'full' : 'fast'));
                  playUiSfx('paper_click');
                  clearDownload();
                }}
              >
                {quality === 'fast' ? 'Fast HD' : '1080p'}
              </button>
            )}
          </div>

          {renderStatus === 'preparing' || renderStatus === 'rendering' ? (
            <div className="render-progress-wrap">
              <div className="render-progress-head">
                <span style={{display: 'inline-flex', alignItems: 'center', gap: 8}}>
                  <ScissorsIcon size={22} className="snip-anim" />
                  {renderStatus === 'preparing' ? 'Warming up...' : exportTarget === 'gif' ? 'Making GIF...' : 'Cutting video...'}
                </span>
                <span>{renderProgress}%</span>
              </div>
              <div className="render-bar-track">
                <div className="render-bar-fill" style={{width: `${Math.max(4, renderProgress)}%`}} />
              </div>
            </div>
          ) : renderStatus === 'done' && downloadUrl ? (
            <div style={{width: '100%', display: 'flex', flexDirection: 'column', gap: 8}}>
              <a
                href={downloadUrl}
                download={downloadName}
                className="paper-btn btn-sage download-btn-full"
                style={{textDecoration: 'none'}}
              >
                <PaperPlaneIcon size={22} />
                DOWNLOAD {exportTarget === 'gif' ? 'GIF' : 'VIDEO'} ✓
              </a>
              <button
                type="button"
                className="paper-btn btn-cream"
                style={{width: '100%', padding: '8px 14px', fontSize: 14}}
                onClick={handleRenderAndDownload}
              >
                MAKE AGAIN
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="paper-btn btn-coral download-btn-full"
              disabled={uploadingPhoto || uploadingAudio || recordingVoice}
              onClick={handleRenderAndDownload}
            >
              <PaperPlaneIcon size={22} />
              DOWNLOAD {exportTarget === 'gif' ? 'GIF' : 'VIDEO'}
            </button>
          )}

          {renderError && <div className="error-slip">{renderError}</div>}
        </aside>
      </main>
    </div>
  );
};
