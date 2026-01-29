import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Risk level color helpers
export function getRiskColor(risk: 'low' | 'medium' | 'high' | 'critical'): string {
  const colors = {
    low: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    medium: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    high: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
    critical: 'text-red-500 bg-red-500/10 border-red-500/20',
  };
  return colors[risk];
}

export function getRiskIcon(risk: 'low' | 'medium' | 'high' | 'critical'): string {
  const icons = {
    low: 'ShieldCheck',
    medium: 'AlertTriangle',
    high: 'AlertOctagon',
    critical: 'XOctagon',
  };
  return icons[risk];
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 50) return 'text-amber-400';
  return 'text-rose-400';
}

export function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-emerald-400';
  if (score >= 50) return 'bg-amber-400';
  return 'bg-rose-400';
}

export function getScoreGradient(score: number): string {
  if (score >= 80) return 'from-emerald-500/20 to-emerald-500/5';
  if (score >= 50) return 'from-amber-500/20 to-amber-500/5';
  return 'from-rose-500/20 to-rose-500/5';
}
