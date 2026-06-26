import { useState } from 'react';
import {
  ShieldCheck, ChevronRight, CheckCircle2, XCircle, Loader2, Clock,
  ArrowLeft, Sun, Moon,
} from 'lucide-react';
import type { RunStatus } from './types';
import { useTheme } from './context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button className="btn-icon" onClick={toggle} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

export function StatusBadge({ status }: { status: RunStatus }) {
  const cfg: Record<RunStatus, { border: string; bg: string; text: string; label: string; spin?: boolean }> = {
    success: { border: 'var(--success-border)', bg: 'var(--success-bg)', text: 'var(--success-text)', label: 'Success' },
    failed:  { border: 'var(--err-border)',     bg: 'var(--err-bg)',     text: 'var(--err-text)',     label: 'Failed' },
    running: { border: 'var(--brand-border)',   bg: 'var(--brand-subtle)', text: 'var(--brand-text)', label: 'Running', spin: true },
    pending: { border: 'var(--warn-border)',    bg: 'var(--warn-bg)',    text: 'var(--warn-text)',    label: 'Pending' },
  };
  const s = cfg[status];
  const Icon = status === 'success' ? CheckCircle2 : status === 'failed' ? XCircle : status === 'running' ? Loader2 : Clock;
  return (
    <span className="chip" style={{ borderColor: s.border, background: s.bg, color: s.text }}>
      <Icon size={13} style={s.spin ? { animation: 'spin 1s linear infinite' } : undefined} />
      {s.label}
    </span>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <div className="logo">
      <div className="logo-icon" style={{ width: size, height: size }}>
        <ShieldCheck color="white" size={size * 0.56} />
      </div>
      <div className="logo-text">
        <div className="logo-name">SigGuardian</div>
        <div className="logo-sub">Driver Monitoring</div>
      </div>
    </div>
  );
}

export function Breadcrumb({ items }: { items: { label: string; onClick?: () => void }[] }) {
  return (
    <nav className="breadcrumb">
      {items.map((it, i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {i > 0 && <span className="breadcrumb-sep"><ChevronRight size={13} /></span>}
          <button
            className={`breadcrumb-item${i === items.length - 1 ? ' current' : ''}`}
            onClick={it.onClick}
            disabled={!it.onClick}
          >
            {it.label}
          </button>
        </span>
      ))}
    </nav>
  );
}

export function SectionTitle({ icon: Icon, title, subtitle, action }: {
  icon: React.ElementType; title: string; subtitle?: string; action?: React.ReactNode;
}) {
  return (
    <div className="section-title">
      <div className="section-title-left">
        <div className="section-title-icon">
          <Icon size={18} color="var(--brand-text)" />
        </div>
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function MetricCard({ label, value, sub, icon: Icon, tone = 'default' }: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; tone?: 'default' | 'brand' | 'ok' | 'warn' | 'err';
}) {
  const iconColors: Record<string, { bg: string; color: string }> = {
    default: { bg: 'var(--bg-hover)',    color: 'var(--text-secondary)' },
    brand:   { bg: 'var(--brand-subtle)',color: 'var(--brand-text)' },
    ok:      { bg: 'var(--success-bg)',  color: 'var(--success-text)' },
    warn:    { bg: 'var(--warn-bg)',     color: 'var(--warn-text)' },
    err:     { bg: 'var(--err-bg)',      color: 'var(--err-text)' },
  };
  const ic = iconColors[tone];
  return (
    <div className="card metric-card">
      <div className="metric-card-header">
        <span className="metric-card-label">{label}</span>
        <div className="metric-card-icon" style={{ background: ic.bg }}>
          <Icon size={15} color={ic.color} />
        </div>
      </div>
      <div className="metric-card-value">{value}</div>
      {sub && <div className="metric-card-sub">{sub}</div>}
    </div>
  );
}

export function UsageBar({ percent, tone = 'auto' }: { percent: number; tone?: 'auto' | 'warn' | 'err' | 'brand' }) {
  const resolved = tone === 'auto'
    ? percent > 85 ? 'err' : percent > 65 ? 'warn' : 'brand'
    : tone;
  const fill = { brand: 'var(--brand-default)', warn: 'var(--warn-text)', err: 'var(--err-text)' }[resolved];
  return (
    <div className="usage-bar">
      <div className="usage-bar-fill" style={{ width: `${Math.min(100, percent)}%`, background: fill }} />
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="spinner-wrap">
      <Loader2 size={28} color="var(--brand-text)" style={{ animation: 'spin 1s linear infinite' }} />
      {label && <p>{label}</p>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle?: string }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon"><Icon size={28} color="var(--text-tertiary)" /></div>
      <h3>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

export function PageHeader({ onBack, backLabel, right }: {
  onBack?: () => void; backLabel?: string; right?: React.ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="page-header-inner">
        <Logo />
        <div className="header-right">
          {right}
          <ThemeToggle />
          {onBack && (
            <button className="btn btn-ghost" onClick={onBack} style={{ fontSize: 13 }}>
              <ArrowLeft size={15} /> {backLabel ?? 'Back'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
