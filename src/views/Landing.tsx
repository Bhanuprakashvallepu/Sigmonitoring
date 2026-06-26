import { useState } from 'react';
import { Logo, ThemeToggle } from '../components';
import { Database, Boxes, ArrowRight, Activity, ShieldCheck, Server } from 'lucide-react';

export type ProductKey = 'product' | 'openx';

export function Landing({ onSelect }: { onSelect: (p: ProductKey) => void }) {
  const [hover, setHover] = useState<ProductKey | null>(null);

  const products = [
    {
      key: 'product' as ProductKey,
      title: 'Product',
      desc: 'Driver monitoring, crontab tracking, RCA and S3 raw data inspection across common and Kayzen drivers.',
      Icon: Boxes,
      stats: [{ label: 'Drivers', value: '10+' }, { label: 'Categories', value: '3' }, { label: 'S3 Buckets', value: 'Live' }],
      disabled: false,
    },
    {
      key: 'openx' as ProductKey,
      title: 'OpenX',
      desc: 'OpenX platform monitoring. (Coming soon — currently focused on Product.)',
      Icon: Database,
      stats: [{ label: 'Status', value: 'Soon' }, { label: 'Drivers', value: '—' }, { label: 'S3', value: '—' }],
      disabled: true,
    },
  ];

  return (
    <div className="landing">
      <div className="landing-glow">
        <div className="landing-glow-a" />
        <div className="landing-glow-b" />
      </div>

      <header className="landing-header">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="landing-main">
        <div className="landing-hero">
          <span className="chip" style={{ borderColor: 'var(--brand-border)', background: 'var(--brand-subtle)', color: 'var(--brand-text)', display: 'inline-flex', marginBottom: 20 }}>
            <Activity size={13} /> Observability Platform
          </span>
          <h1>Choose a product to monitor</h1>
          <p>Select a product to access driver health, crontab schedules, failure RCA, and S3 raw data inspection.</p>
        </div>

        <div className="landing-cards">
          {products.map((p, i) => {
            const active = hover === p.key && !p.disabled;
            return (
              <button
                key={p.key}
                className={`card landing-card anim-fade-in delay-${i} ${!p.disabled ? 'card-hover' : ''}`}
                style={{ opacity: p.disabled ? 0.5 : 1, cursor: p.disabled ? 'not-allowed' : 'pointer', position: 'relative' }}
                onClick={() => !p.disabled && onSelect(p.key)}
                onMouseEnter={() => setHover(p.key)}
                onMouseLeave={() => setHover(null)}
                disabled={p.disabled}
              >
                <div className="landing-card-top">
                  <div className="landing-card-icon">
                    <p.Icon size={22} color="var(--brand-text)" />
                  </div>
                  {!p.disabled && (
                    <ArrowRight size={18} color={active ? 'var(--brand-text)' : 'var(--text-tertiary)'}
                      style={{ transition: 'transform 0.15s', transform: active ? 'translateX(3px)' : 'none' }} />
                  )}
                </div>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
                <div className="landing-card-stats">
                  {p.stats.map(s => (
                    <div key={s.label}>
                      <div className="landing-card-stat-val">{s.value}</div>
                      <div className="landing-card-stat-label">{s.label}</div>
                    </div>
                  ))}
                </div>
                {p.disabled && (
                  <span className="chip" style={{ position: 'absolute', top: 16, right: 16, borderColor: 'var(--warn-border)', background: 'var(--warn-bg)', color: 'var(--warn-text)' }}>
                    Soon
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="landing-footer">
          <span><ShieldCheck size={13} /> RLS-secured</span>
          <span><Server size={13} /> FastAPI backed</span>
          <span><Activity size={13} /> Real-time health</span>
        </div>
      </main>
    </div>
  );
}
