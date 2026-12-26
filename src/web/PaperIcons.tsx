import React from 'react';
import {type CutoutShape, type PropAccessory} from '../context';

export const ScissorsIcon: React.FC<{className?: string; size?: number}> = ({className, size = 34}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
    <g stroke="#fffdf7" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="17" cy="19" r="9" />
      <circle cx="17" cy="45" r="9" />
      <path d="M24 24L56 44" />
      <path d="M24 40L56 20" />
    </g>
    <circle cx="17" cy="19" r="9" stroke="#ec7058" strokeWidth="4.5" fill="#fffaf0" />
    <circle cx="17" cy="45" r="9" stroke="#ec7058" strokeWidth="4.5" fill="#fffaf0" />
    <path d="M24 24L56 44" stroke="#4a5568" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M24 40L56 20" stroke="#718096" strokeWidth="4.5" strokeLinecap="round" />
    <circle cx="35" cy="32" r="3.5" fill="#f7bd47" />
  </svg>
);

export const PolaroidIcon: React.FC<{size?: number}> = ({size = 44}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <rect x="10" y="7" width="44" height="50" rx="3" fill="#fffdf7" stroke="#2d2638" strokeWidth="2.5" />
    <rect x="16" y="13" width="32" height="28" fill="#8fd3e0" />
    <circle cx="25" cy="22" r="5" fill="#f9d56e" />
    <path d="M16 41L27 29L36 37L42 32L48 41H16Z" fill="#62b485" />
    <path d="M21 48H43" stroke="#ec7058" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const MusicDiscIcon: React.FC<{size?: number; color?: string}> = ({size = 20, color = '#ec7058'}) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <circle cx="18" cy="18" r="15" fill="#262532" stroke="#fffdf7" strokeWidth="3" />
    <circle cx="18" cy="18" r="6" fill={color} />
    <circle cx="18" cy="18" r="2" fill="#fffdf7" />
  </svg>
);

export const PaperPlaneIcon: React.FC<{size?: number}> = ({size = 26}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path d="M6 22L42 8L30 40L21 28L6 22Z" fill="#fffdf7" stroke="#fffdf7" strokeWidth="3" strokeLinejoin="round" />
    <path d="M21 28L42 8L25 31L21 28Z" fill="#f0d9b5" />
  </svg>
);

export const CheckStarburst: React.FC<{size?: number}> = ({size = 44}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <polygon
      points="32,3 38,14 50,10 48,22 60,26 52,36 58,47 45,48 43,60 32,53 21,60 19,48 6,47 12,36 4,26 16,22 14,10 26,14"
      fill="#ec7058"
      stroke="#fffdf7"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <path d="M21 33L29 40L44 24" stroke="#fffdf7" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const UploadAudioIcon: React.FC<{size?: number}> = ({size = 18}) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <path d="M18 24V9M18 9L11 16M18 9L25 16" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 27H28" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const MicPaperIcon: React.FC<{size?: number}> = ({size = 18}) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <rect x="13" y="5" width="10" height="16" rx="5" fill="currentColor" />
    <path d="M9 17C9 22 13 25 18 25C23 25 27 22 27 17" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <path d="M18 25V31M13 31H23" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const SpeakerIcon: React.FC<{muted?: boolean; size?: number}> = ({muted = false, size = 20}) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <path d="M6 14H12L20 8V28L12 22H6V14Z" fill="currentColor" />
    {muted ? (
      <path d="M24 13L31 23M31 13L24 23" stroke="#ec7058" strokeWidth="3.5" strokeLinecap="round" />
    ) : (
      <path d="M24 13C26.5 15.5 26.5 20.5 24 23M28 10C32 14.5 32 21.5 28 26" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    )}
  </svg>
);

export const ShapeMiniIcon: React.FC<{shape: CutoutShape; size?: number}> = ({shape, size = 17}) => {
  if (shape === 'heart') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M16 27C8 20 3 14 7 8C10 4 14 7 16 10C18 7 22 4 25 8C29 14 24 20 16 27Z" fill="#ec7058" />
      </svg>
    );
  }
  if (shape === 'star') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <polygon points="16,3 20,12 29,12 22,18 25,28 16,22 7,28 10,18 3,12 12,12" fill="#f7bd47" />
      </svg>
    );
  }
  if (shape === 'circle') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" fill="#56b4d3" />
      </svg>
    );
  }
  if (shape === 'stamp') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <rect x="4" y="4" width="24" height="24" rx="2" fill="#62b485" stroke="#2b2434" strokeWidth="2.5" strokeDasharray="4 3" />
      </svg>
    );
  }
  return <ScissorsIcon size={size} />;
};

export const PropMiniIcon: React.FC<{prop: PropAccessory; size?: number}> = ({prop, size = 18}) => {
  if (prop === 'crown') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <polygon points="4,25 3,10 11,16 16,6 21,16 29,10 28,25" fill="#f7bd47" stroke="#2b2434" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (prop === 'partyhat') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <polygon points="16,5 26,27 6,27" fill="#ec7058" stroke="#2b2434" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="16" cy="5" r="3" fill="#f7bd47" />
      </svg>
    );
  }
  if (prop === 'glasses') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <rect x="3" y="11" width="11" height="9" rx="3" fill="#2b2434" />
        <rect x="18" y="11" width="11" height="9" rx="3" fill="#2b2434" />
        <line x1="14" y1="15" x2="18" y2="15" stroke="#ec7058" strokeWidth="3" />
      </svg>
    );
  }
  if (prop === 'bow') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <polygon points="16,16 4,8 4,24" fill="#ff6b9d" />
        <polygon points="16,16 28,8 28,24" fill="#ff6b9d" />
        <circle cx="16" cy="16" r="4" fill="#f7bd47" />
      </svg>
    );
  }
  if (prop === 'halo') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <ellipse cx="16" cy="16" rx="12" ry="5" stroke="#f7bd47" strokeWidth="4" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="10" stroke="#998d7d" strokeWidth="2.5" strokeDasharray="4 3" />
    </svg>
  );
};

export const TapeStrip: React.FC<{
  color?: string;
  rot?: number;
  pattern?: 'stripes' | 'dots';
  className?: string;
}> = ({color = '#f7bd47', rot = -8, pattern = 'stripes', className}) => {
  const bg =
    pattern === 'stripes'
      ? `repeating-linear-gradient(45deg, rgba(255,255,255,0.38) 0 6px, transparent 6px 13px), ${color}`
      : `radial-gradient(rgba(255,255,255,0.55) 2.5px, transparent 3px), ${color}`;
  return (
    <span
      className={`tape-strip ${className ?? ''}`}
      style={{
        background: bg,
        backgroundSize: pattern === 'dots' ? '12px 12px' : 'auto',
        transform: `rotate(${rot}deg)`,
      }}
    />
  );
};
