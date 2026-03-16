import type React from 'react';

export const HANDLE_STYLE: React.CSSProperties = {
  width: 8,
  height: 8,
  background: 'var(--bg-card)',
  border: '2px solid var(--text-tertiary)',
};

export const NODE_COLORS: Record<string, { accent: string; bg: string; border: string }> = {
  indigo: { accent: 'var(--accent-indigo)', bg: 'var(--accent-indigo-dim)', border: 'rgba(129, 140, 248, 0.25)' },
  amber: { accent: 'var(--accent-amber)', bg: 'var(--accent-amber-dim)', border: 'rgba(251, 191, 36, 0.25)' },
  emerald: { accent: 'var(--accent-emerald)', bg: 'var(--accent-emerald-dim)', border: 'rgba(52, 211, 153, 0.25)' },
  rose: { accent: 'var(--accent-rose)', bg: 'var(--accent-rose-dim)', border: 'rgba(251, 113, 133, 0.25)' },
  cyan: { accent: 'var(--accent-cyan)', bg: 'var(--accent-cyan-dim)', border: 'rgba(34, 211, 238, 0.25)' },
  violet: { accent: 'var(--accent-violet)', bg: 'var(--accent-violet-dim)', border: 'rgba(167, 139, 250, 0.25)' },
  orange: { accent: 'var(--accent-orange)', bg: 'var(--accent-orange-dim)', border: 'rgba(251, 146, 60, 0.25)' },
  pink: { accent: 'var(--accent-pink)', bg: 'var(--accent-pink-dim)', border: 'rgba(244, 114, 182, 0.25)' },
  blue: { accent: 'var(--accent-indigo)', bg: 'var(--accent-indigo-dim)', border: 'rgba(129, 140, 248, 0.25)' },
  green: { accent: 'var(--accent-emerald)', bg: 'var(--accent-emerald-dim)', border: 'rgba(52, 211, 153, 0.25)' },
  red: { accent: 'var(--accent-rose)', bg: 'var(--accent-rose-dim)', border: 'rgba(251, 113, 133, 0.25)' },
  purple: { accent: 'var(--accent-violet)', bg: 'var(--accent-violet-dim)', border: 'rgba(167, 139, 250, 0.25)' },
  gray: { accent: 'var(--text-secondary)', bg: 'rgba(139, 144, 163, 0.08)', border: 'rgba(139, 144, 163, 0.2)' },
  teal: { accent: 'var(--accent-cyan)', bg: 'var(--accent-cyan-dim)', border: 'rgba(34, 211, 238, 0.25)' },
} as const;

export const INPUT_STYLE: React.CSSProperties = {
  width: '100%',
  padding: '6px 10px',
  fontSize: 13,
  background: 'var(--bg-input)',
  border: '1px solid var(--border-default)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-sans)',
  outline: 'none',
  transition: 'border-color 150ms ease',
};

export const COLOR_PICKER_OPTIONS = [
  { name: 'indigo', css: 'var(--accent-indigo)' },
  { name: 'amber', css: 'var(--accent-amber)' },
  { name: 'emerald', css: 'var(--accent-emerald)' },
  { name: 'rose', css: 'var(--accent-rose)' },
  { name: 'cyan', css: 'var(--accent-cyan)' },
  { name: 'violet', css: 'var(--accent-violet)' },
  { name: 'orange', css: 'var(--accent-orange)' },
  { name: 'pink', css: 'var(--accent-pink)' },
] as const;
