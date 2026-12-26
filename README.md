# PAPER CUT — Stop-Motion Paper Collage Studio

**Live Website:** https://tejapriyan.github.io/paper-cut-studio/

A 100% paper-themed web studio & Remotion video engine that turns any photo into handmade stop-motion paper-collage videos in seconds — complete with automatic AI background removal, 17 paper templates, 10 synthesized music tracks, custom audio trimming, browser voice notes, sticker shapes, clip-on paper props, and multi-format MP4 / GIF export.

## Features

- **100% Tactile Paper UI**: Seamless procedural cream, kraft, cardboard, notebook, and cutting-mat textures, cut-paper typography, washi tape strips, and subtle paper click sounds.
- **Automatic AI Background Removal & Smart Auto-Crop**: Works locally via Python `rembg` (`silueta`) + Pillow AND directly in the browser on GitHub Pages via `@imgly/background-removal` WebAssembly/ONNX — zero API keys required.
- **17 Paper-Craft Templates**:
  - *Adventure (12s)*, *Grand Tour (20s)*, *Besties (2-Photo)*, *Comic Hero*, *Arcade*, *Cozy Cup*, *Snowglobe*, *Wanted Poster*, *Trophy Win*, *Birthday*, *Love Note*, *Vinyl Spin*, *Magazine Cover*, *New Year*, *Travel Recap*, *Space Rocket*, *Scrapbook Reel*.
- **Personalize in One Tap**:
  - Multi-photo upload (up to 4 photos)
  - 5 sticker shapes (*AI Cutout, Heart, Star, Circle, Postage Stamp*)
  - 6 clip-on paper props (*Crown, Party Hat, Shades, Bow, Halo*)
  - 5 construction-paper color palettes (*Sunset, Kraft, Candy, Neon, Sage*)
- **Music, Voice & Foley Audio Deck**:
  - 10 built-in seamless stereo BGM tracks + 31 synthesized paper Foley SFX (`make_sfx.py`)
  - Upload your own MP3/WAV/M4A with a start-time cassette trimmer
  - Record a quick voice note directly in the browser (auto-ducks music)
  - SFX moods (*Paper, Cartoon, ASMR, Off*)
- **Multi-Format Export**: `9:16` Reels/TikTok, `1:1` Square, `16:9` Craft Desk, and looping `GIF` (full server-side H.264 MP4/GIF rendering when run locally, plus instant in-browser capture on GitHub Pages).

## Run Locally (Full H.264 MP4 & GIF Server)

```bash
npm install
npm run web:build
npm run web
```

Open **http://localhost:4000** in your browser.

> Optional: install Python `rembg` & `Pillow` for fast local cutouts (`pip install rembg pillow`).

## CLI Render Scripts

```bash
npm run render           # 12s Classic PaperCollage MP4
npm run render:extended  # 20s 11-scene Director's Cut MP4
npm run render:birthday  # 7s seamless Birthday loop MP4
npm run render:gif       # Looping GIF export
npm run sfx              # Regenerate all 41 WAV audio files via make_sfx.py
npm run ui-assets        # Regenerate all 6 seamless paper UI textures
npm run studio           # Open Remotion Studio
```
