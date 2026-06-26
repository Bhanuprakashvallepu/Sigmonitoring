import { useState } from 'react';
import { Server, Clock, RefreshCw, ChevronRight, AlertTriangle, CheckCircle2, Activity, Monitor, FileText } from 'lucide-react';
import { PageHeader, Breadcrumb, SectionTitle, StatusBadge, EmptyState } from '../components';
import type { DriverInfo } from '../types';

export function DriverList({ drivers, title, subtitle, breadcrumbs, onBack, onOpenDriver }: {
  drivers: DriverInfo[];
  title: string;
  subtitle: string;
  breadcrumbs: { label: string; onClick?: () => void }[];
  onBack: () => void;
  onOpenDriver: (d: DriverInfo) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'failed' | 'success' | 'running'>('all');
  const list = drivers.filter(d => filter === 'all' || d.crontab.status === filter);
  const counts = {
    all:     drivers.length,
    success: drivers.filter(d => d.crontab.status === 'success').length,
    failed:  drivers.filter(d => d.crontab.status === 'failed').length,
    running: drivers.filter(d => d.crontab.status === 'running').length,
  };

  const filterCards = [
    { key: 'all'     as const, label: 'Total',   val: counts.all,     Icon: Activity,      color: 'var(--text-secondary)' },
    { key: 'success' as const, label: 'Healthy', val: counts.success, Icon: CheckCircle2,  color: 'var(--success-text)' },
    { key: 'failed'  as const, label: 'Failed',  val: counts.failed,  Icon: AlertTriangle, color: 'var(--err-text)' },
    { key: 'running' as const, label: 'Running', val: counts.running, Icon: RefreshCw,     color: 'var(--brand-text)' },
  ];

  return (
    <div className="page">
      <PageHeader onBack={onBack} />
      <div className="main-content">
        <Breadcrumb items={breadcrumbs} />
        <SectionTitle icon={Server} title={title} subtitle={subtitle} />

        <div className="filter-cards">
          {filterCards.map(({ key, label, val, Icon, color }) => (
            <button
              key={key}
              className={`card filter-card ${filter === key ? 'card-active' : ''}`}
              onClick={() => setFilter(key)}
            >
              <div className="filter-card-row">
                <span className="filter-card-label">{label}</span>
                <Icon size={15} color={color} />
              </div>
              <div className="filter-card-val">{val}</div>
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState icon={Server} title="No drivers match this filter" />
        ) : (
          <div>
            {list.map((d, i) => (
              <div key={d.id} className={`card driver-card anim-fade-in delay-${Math.min(i, 8)}`}>
                <div className="driver-card-body">
                  <div className="driver-card-icon">
                    <Server size={18} color="var(--text-secondary)" />
                  </div>
                  <div className="driver-card-info">
                    <div className="driver-card-name-row">
                      <span className="driver-card-name">{d.label}</span>
                      <StatusBadge status={d.crontab.status} />
                    </div>
                    <div className="driver-card-desc">{d.description}</div>
                    <div className="driver-card-meta">
                      <span className="driver-card-meta-item"><Clock size={13} /> {d.crontab.cron}</span>
                      <span className="driver-card-meta-item"><Server size={13} /> {d.host}</span>
                      <span className="driver-card-meta-item" style={{ fontFamily: 'inherit' }}>
                        <RefreshCw size={13} /> last {new Date(d.crontab.lastRun).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="driver-card-action">
                    <button className="btn btn-primary" style={{ fontSize: 13 }} onClick={() => onOpenDriver(d)}>
                      <Monitor size={15} /> Driver Monitoring <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="driver-card-runs">
                  <div className="run-bar-label">
                    <FileText size={13} /> Recent runs
                  </div>
                  <div className="run-bars">
                    {d.recentRuns.slice(0, 7).map((r, k) => {
                      const bg = r.status === 'success' ? 'var(--success-bg)' : r.status === 'failed' ? 'var(--err-bg)' : r.status === 'running' ? 'var(--brand-subtle)' : 'var(--warn-bg)';
                      const border = r.status === 'success' ? 'var(--success-border)' : r.status === 'failed' ? 'var(--err-border)' : r.status === 'running' ? 'var(--brand-border)' : 'var(--warn-border)';
                      return (
                        <div
                          key={k}
                          className="run-bar"
                          title={`${new Date(r.time).toLocaleString()} · ${r.status} · ${r.durationSec}s`}
                          style={{ background: bg, borderColor: border }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
