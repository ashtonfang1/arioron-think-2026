import type { ReactNode } from 'react';
import type { ActionId, MeterKey, TraitKey } from '../game/types';

export type GlyphName =
  | 'coin' | 'sword' | 'flame' | 'crown' | 'seal' | 'scroll' | 'handshake'
  | 'flag' | 'goblet' | 'tower' | 'eye' | 'rings' | 'war' | 'speech'
  | 'dagger' | 'olive' | 'vote' | 'quill';

/** Printer's marks. One weight, open line, no fills. */
const PATHS: Record<GlyphName, ReactNode> = {
  coin: (
    <>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="3.8" strokeDasharray="1 2" />
    </>
  ),
  sword: (
    <>
      <path d="M12 3v12" />
      <path d="M8 15h8" />
      <path d="M10 15v5h4v-5" />
      <path d="M12 20v2" />
    </>
  ),
  flame: (
    <path d="M12 3c3 3.2 5 5.9 5 9a5 5 0 0 1-10 0c0-2.2.9-4 2.4-5.8.3 1.9 1.2 2.8 2.1 3.2C12.8 7.4 13 5 12 3Z" />
  ),
  crown: (
    <>
      <path d="M4 18h16" />
      <path d="M4.5 17 3.5 7.5 8.5 11 12 5l3.5 6 5-3.5-1 9.5" />
      <circle cx="12" cy="3.3" r=".9" />
    </>
  ),
  seal: (
    <>
      <circle cx="12" cy="9.5" r="5.5" />
      <path d="M9.3 14.1 8 21l4-2 4 2-1.3-6.9" />
      <circle cx="12" cy="9.5" r="2.4" strokeDasharray="1 1.6" />
    </>
  ),
  scroll: (
    <>
      <path d="M7 3.5h10a2 2 0 0 1 2 2V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 7 20V4a.5.5 0 0 1 .5-.5Z" />
      <path d="M10 8h5M10 11.5h5M10 15h3" />
    </>
  ),
  handshake: (
    <>
      <rect x="3.4" y="8" width="9" height="8" rx="4" />
      <rect x="11.6" y="8" width="9" height="8" rx="4" />
    </>
  ),
  flag: (
    <>
      <path d="M6 21V4" />
      <path d="M6 5h11l-2.5 4L17 13H6" />
      <path d="M3.5 21h5" />
    </>
  ),
  goblet: (
    <>
      <path d="M7 3.5h10l-1 6.5a4 4 0 0 1-8 0L7 3.5Z" />
      <path d="M12 14v6M8 20.5h8" />
    </>
  ),
  tower: (
    <>
      <path d="M6 21V8h2.5V5h2v3h3V5h2v3H18v13" />
      <path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4" />
      <path d="M4 21h16" />
    </>
  ),
  eye: (
    <>
      <path d="M2.8 12S6.2 6.8 12 6.8 21.2 12 21.2 12 17.8 17.2 12 17.2 2.8 12 2.8 12Z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  rings: (
    <>
      <circle cx="12" cy="14" r="5" />
      <path d="M12 3.5 9.5 6.5 12 9l2.5-2.5L12 3.5Z" />
    </>
  ),
  war: (
    <>
      <path d="M4 4l12 12M20 4 8 16" />
      <path d="M14.8 17.2 18 14M9.2 17.2 6 14" />
      <path d="M4.5 19.5 6 18M19.5 19.5 18 18" />
    </>
  ),
  speech: (
    <>
      <path d="M4 5.5h16v10.5H9.5L4.5 20V5.5Z" />
      <path d="M8 9h8M8 12.5h5" />
    </>
  ),
  dagger: (
    <>
      <path d="M12 2.5 9 14h6L12 2.5Z" />
      <path d="M6.5 14h11M10 14v4h4v-4M12 18v2.5" />
    </>
  ),
  olive: (
    <>
      <path d="M4.5 20C9 15.5 14 10.5 19.5 5.5" />
      <path d="M9.5 15c-2.5.2-4-1-4.5-3.5 2.7-.2 4.3 1 4.5 3.5Z" />
      <path d="M13.5 11c-.4-2.6.5-4.3 3-5 .5 2.7-.4 4.4-3 5Z" />
      <path d="M14.5 12.8c2.4-.8 4.2-.2 5.2 2.1-2.5.9-4.3.3-5.2-2.1Z" />
    </>
  ),
  vote: (
    <>
      <rect x="4" y="11" width="16" height="9" />
      <path d="M8 11V5h8v6" />
      <path d="m9.5 8 1.8 1.8L15 6" />
    </>
  ),
  quill: (
    <>
      <path d="M20 4C10.5 6.2 6.4 10.2 5 17.5L4 20l2.5-1c7.3-1.4 11.3-5.5 13.5-15Z" />
      <path d="M4.5 19.5C8 15 12 11 17 8" />
    </>
  ),
};

export const ACTION_GLYPH: Record<ActionId, GlyphName> = {
  forgeAlliance: 'handshake',
  seizeBorders: 'flag',
  raiseTaxes: 'coin',
  holdFeast: 'goblet',
  fortify: 'tower',
  spies: 'eye',
  marriagePact: 'rings',
  declareWar: 'war',
  negotiate: 'speech',
  betray: 'dagger',
  honorPact: 'seal',
  showMercy: 'olive',
};

export const METER_GLYPH: Record<MeterKey, GlyphName> = {
  treasury: 'coin',
  legions: 'sword',
  faith: 'flame',
  renown: 'crown',
};

export const TRAIT_GLYPH: Record<TraitKey, GlyphName> = {
  charming: 'rings',
  warmonger: 'war',
  greedy: 'coin',
  pious: 'flame',
  schemer: 'eye',
  honorable: 'seal',
};

interface Props {
  name: GlyphName;
  size?: number;
  className?: string;
}

export default function Glyph({ name, size = 20, className = '' }: Props) {
  return (
    <svg
      className={`glyph ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
