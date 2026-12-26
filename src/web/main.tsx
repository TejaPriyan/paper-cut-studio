import React from 'react';
import {createRoot} from 'react-dom/client';
import {assetUrl} from './assetUrl';
import './paper.css';
import {App} from './App';

// Wire Remotion's staticFile() base path and CSS paper texture URLs so GitHub Pages subpaths work seamlessly!
const baseClean = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
if (baseClean) {
  (window as any).remotion_staticBase = baseClean;
}

const rootStyle = document.documentElement.style;
rootStyle.setProperty('--tex-cream', `url("${assetUrl('ui/cream-paper.png')}")`);
rootStyle.setProperty('--tex-kraft', `url("${assetUrl('ui/kraft-paper.png')}")`);
rootStyle.setProperty('--tex-cardboard', `url("${assetUrl('ui/cardboard.png')}")`);
rootStyle.setProperty('--tex-notebook', `url("${assetUrl('ui/notebook-paper.png')}")`);
rootStyle.setProperty('--tex-mat', `url("${assetUrl('ui/cutting-mat.png')}")`);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
