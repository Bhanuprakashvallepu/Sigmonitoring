import { useEffect, useState } from 'react';
import {
  Clock, Server, RefreshCw, AlertTriangle, FileText, Terminal,
  Cpu, HardDrive, Activity, ExternalLink, CheckCircle2, XCircle, Loader2, Monitor,
} from 'lucide-react';
import { PageHeader, Breadcrumb, SectionTitle, StatusBadge, MetricCard, UsageBar, Spinner, EmptyState } from '../components';
import type { DriverInfo, DriverMonitor } from '../types';
import { fetchDriverMonitor, DRIVER_API_BASE } from '../data';

type Tab = 'overview' | 'monitoring' | 'logs' | 'rca';

export function DriverDetail({ driver, breadcrumbs, onBack }: {
  driver: DriverInfo;
  breadcrumbs: { label: string; onClick?: () => void }[];
  onBack: () => void;
}) {
  const [tab, setTab] = useState<Tab>('overview');
  const [mon, setMon] = useState<{ data: DriverMonitor; source: 'live' | 'dummy'; error?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const loadMonitor = async () => {
    setLoading(true);
    setMon(await fetchDriverMonitor(driver.name));
    setLoading(false);
  };

  useEffect(() => {
    if (tab === 'monitoring' && !mon) loadMonitor();
  }, [tab]);

  const tabs: { key: Tab; label: string; Icon: React.ElementType }[] = [
    { key: 'overview',   label: 'Overview',         Icon: Activity },
    { key: 'monitoring', label: 'Driver Monitoring', Icon: Monitor },
    { key: 'logs',       label: 'Logs',              Icon: Terminal },
    { key: 'rca',        label: 'RCA',               Icon: AlertTriangle },
  ];

  return (
    <div className="page">
      <PageHeader onBack={onBack} />
      <div className="main-content">
        <Breadcrumb items={breadcrumbs} />

        <div className="driver-hero">
          <div className="driver-hero-icon">
            <Server size={24} color="var(--brand-text)" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 className="driver-hero">{driver.label}</h1>
              <StatusBadge status={driver.crontab.status} />
            </div>
            <div className="driver-hero-meta">{driver.host} · {driver.name}</div>
          </div>
        </div>

        <div className="tabs">
          {tabs.map(t => (
            <button key={t.key} className={`tab-item${tab === t.key ? ' active' : ''}`} onClick={() => setTab(t.key)}>
              <t.Icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview'   && <OverviewTab driver={driver} />}
        {tab === 'monitoring' && <MonitoringTab driver={driver} mon={mon} loading={loading} onRefresh={loadMonitor} />}
        {tab === 'logs'       && <LogsTab driver={driver} />}
        {tab === 'rca'        && <RcaTab driver={driver} />}
      </div>
    </div>
  );
}

function OverviewTab({ driver }: { driver: DriverInfo }) {
  const c = driver.crontab;
  return (
    <div className="anim-fade-in">
      <div className="grid-3" style={{ marginBottom: 20 }}>
        <MetricCard label="Cron schedule" value={c.cron} sub={humanCron(c.cron)} icon={Clock} tone="brand" />
        <MetricCard label="Last run" value={new Date(c.lastRun).toLocaleTimeString()} sub={new Date(c.lastRun).toLocaleDateString()} icon={RefreshCw} tone={c.status === 'failed' ? 'err' : 'ok'} />
        <MetricCard label="Next run" value={new Date(c.nextRun).toLocaleTimeString()} sub={new Date(c.nextRun).toLocaleDateString()} icon={Clock} />
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
          <Activity size={15} color="var(--brand-text)" /> Recent runs (last 7)
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Time</th><th>Status</th><th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {driver.recentRuns.map((r, i) => (
                <tr key={i}>
                  <td className="td-mono" style={{ color: 'var(--text-secondary)' }}>{new Date(r.time).toLocaleString()}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="td-mono" style={{ color: 'var(--text-secondary)' }}>{r.durationSec}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MonitoringTab({ driver, mon, loading, onRefresh }: {
  driver: DriverInfo;
  mon: { data: DriverMonitor; source: 'live' | 'dummy'; error?: string } | null;
  loading: boolean;
  onRefresh: () => void;
}) {
  const url = `${DRIVER_API_BASE}/${driver.name}`;
  return (
    <div className="anim-fade-in">
      <div className="monitor-toolbar">
        <div className="monitor-endpoint">
          <span style={{ color: 'var(--text-secondary)' }}>Endpoint:</span>
          <a href={url} target="_blank" rel="noreferrer">
            {url} <ExternalLink size={12} />
          </a>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {mon && (
            <span className="chip" style={
              mon.source === 'live'
                ? { borderColor: 'var(--success-border)', background: 'var(--success-bg)', color: 'var(--success-text)' }
                : { borderColor: 'var(--warn-border)',    background: 'var(--warn-bg)',    color: 'var(--warn-text)' }
            }>
              {mon.source === 'live' ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
              {mon.source === 'live' ? 'Live data' : 'Dummy data'}
            </span>
          )}
          <button className="btn btn-ghost" onClick={onRefresh} disabled={loading} style={{ fontSize: 13 }}>
            <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : undefined} /> Refresh
          </button>
        </div>
      </div>

      {mon?.error && (
        <div className="warn-banner">
          <AlertTriangle size={15} style={{ flexShrink: 0 }} />
          Live fetch failed ({mon.error}). Showing dummy data.
        </div>
      )}

      {loading && !mon ? (
        <Spinner label="Fetching driver metrics…" />
      ) : mon ? (
        <MonitorBody data={mon.data} />
      ) : (
        <EmptyState icon={Monitor} title="No data yet" subtitle="Click refresh to load." />
      )}
    </div>
  );
}

function MonitorBody({ data }: { data: DriverMonitor }) {
  const m = data.memory;
  const cpu = data.cpu;
  return (
    <div>
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <MetricCard label="Hostname"     value={data.hostname}             icon={Server}  tone="brand" />
        <MetricCard label="CPU usage"    value={`${cpu.usage_percent}%`}   icon={Cpu}     tone={cpu.usage_percent > 80 ? 'err' : 'default'} sub={`${cpu.logical_cores} logical / ${cpu.physical_cores} physical`} />
        <MetricCard label="Memory usage" value={`${m.usage_percent}%`}     icon={HardDrive} tone={m.usage_percent > 80 ? 'err' : m.usage_percent > 65 ? 'warn' : 'ok'} sub={`${m.used} / ${m.total} GB`} />
        <MetricCard label="Load (1m)"    value={cpu.load_average['1_min']} icon={Activity} sub={`5m: ${cpu.load_average['5_min']} · 15m: ${cpu.load_average['15_min']}`} />
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card stat-card">
          <div className="stat-card-header">
            <div className="stat-card-title"><HardDrive size={15} color="var(--brand-text)" /> Memory</div>
            <span className="stat-card-pct">{m.usage_percent}%</span>
          </div>
          <UsageBar percent={m.usage_percent} tone="auto" />
          <div className="stat-grid">
            {[['Total', `${m.total} GB`], ['Used', `${m.used} GB`], ['Free', `${m.free} GB`], ['Available', `${m.available} GB`]].map(([l, v]) => (
              <div key={l}><div className="stat-row-label">{l}</div><div className="stat-row-value">{v}</div></div>
            ))}
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header">
            <div className="stat-card-title"><Cpu size={15} color="var(--brand-text)" /> CPU</div>
            <span className="stat-card-pct">{cpu.usage_percent}%</span>
          </div>
          <UsageBar percent={cpu.usage_percent} tone="auto" />
          <div className="stat-grid">
            {[['Architecture', cpu.architecture], ['Logical cores', String(cpu.logical_cores)], ['Physical cores', String(cpu.physical_cores)], ['Load 1/5/15m', `${cpu.load_average['1_min']} / ${cpu.load_average['5_min']} / ${cpu.load_average['15_min']}`]].map(([l, v]) => (
              <div key={l}><div className="stat-row-label">{l}</div><div className="stat-row-value">{v}</div></div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
          <HardDrive size={15} color="var(--brand-text)" /> Disk partitions
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ minWidth: 720 }}>
            <thead>
              <tr>
                <th style={{ paddingLeft: 20 }}>Filesystem</th><th>Mounted</th><th>Type</th><th>Total</th><th>Used</th><th>Avail</th><th style={{ width: 140 }}>Use%</th>
              </tr>
            </thead>
            <tbody>
              {data.disk.map((d, i) => (
                <tr key={i}>
                  <td className="td-mono" style={{ paddingLeft: 20, color: 'var(--text-secondary)' }}>{d.filesystem}</td>
                  <td className="td-mono" style={{ color: 'var(--text-secondary)' }}>{d.mounted_on}</td>
                  <td style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>{d.filesystem_type}</td>
                  <td className="td-mono" style={{ color: 'var(--text-secondary)' }}>{d.total}</td>
                  <td className="td-mono" style={{ color: 'var(--text-secondary)' }}>{d.used}</td>
                  <td className="td-mono" style={{ color: 'var(--text-secondary)' }}>{d.available}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1 }}><UsageBar percent={d.used_percent} tone="auto" /></div>
                      <span className="td-mono" style={{ color: 'var(--text-tertiary)', width: 38, textAlign: 'right' }}>{d.used_percent}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function LogsTab({ driver }: { driver: DriverInfo }) {
  const lines = driver.crontab.status === 'failed' && driver.rca
    ? driver.rca.logExcerpt.split('\n')
    : [
        `[INFO] ${new Date(driver.crontab.lastRun).toISOString()} starting driver ${driver.name}`,
        `[INFO] connecting to host ${driver.host}`,
        `[INFO] loading configuration`,
        `[INFO] processing batch`,
        `[INFO] completed in ${driver.crontab.durationSec}s`,
        `[INFO] exit code 0`,
      ];
  return (
    <div className="anim-fade-in">
      <div className="card overflow-hidden">
        <div className="log-viewer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
            <Terminal size={15} color="var(--brand-text)" />
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{driver.name}.log</span>
          </div>
          <StatusBadge status={driver.crontab.status} />
        </div>
        <div className="log-viewer log-viewer-body">
          {lines.map((l, i) => (
            <div key={i} className="log-line">
              <span className="log-line-num">{String(i + 1).padStart(3, '0')}</span>
              <span style={{ color: /error|fail|exception/i.test(l) ? 'var(--err-text)' : /warn/i.test(l) ? 'var(--warn-text)' : /^\[INFO\]/.test(l) ? 'var(--text-secondary)' : 'var(--text-tertiary)' }}>
                {l}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RcaTab({ driver }: { driver: DriverInfo }) {
  if (!driver.rca) {
    return (
      <div className="anim-fade-in">
        <EmptyState icon={CheckCircle2} title="No RCA — last run succeeded" subtitle="Root cause analysis is generated automatically when a run fails." />
      </div>
    );
  }
  const r = driver.rca;
  return (
    <div className="anim-fade-in">
      <div className="card rca-summary" style={{ borderColor: 'var(--err-border)', background: 'var(--err-bg)', marginBottom: 16 }}>
        <div className="rca-summary-inner">
          <div className="rca-summary-icon"><XCircle size={20} color="var(--err-text)" /></div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Failure summary</div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{r.summary}</p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card rca-card">
          <h3><AlertTriangle size={14} color="var(--warn-text)" /> Root cause</h3>
          <p>{r.rootCause}</p>
        </div>
        <div className="card rca-card">
          <h3><CheckCircle2 size={14} color="var(--success-text)" /> Corrective action</h3>
          <p>{r.action}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)', background: 'var(--bg-raised)' }}>
          <FileText size={14} color="var(--brand-text)" /> Log excerpt
        </div>
        <div className="log-viewer log-viewer-body">
          {r.logExcerpt.split('\n').map((l, i) => (
            <div key={i} style={{ color: /error|fail/i.test(l) ? 'var(--err-text)' : 'var(--text-tertiary)' }}>{l}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function humanCron(c: string): string {
  if (c.startsWith('*/15')) return 'Every 15 minutes';
  if (c.startsWith('*/30')) return 'Every 30 minutes';
  if (c.startsWith('0 */')) return `Every ${c.split(' ')[1].split('/')[1]} hours`;
  if (c === '0 * * * *') return 'Every hour';
  if (c.startsWith('0 ')) return `Daily at ${c.split(' ')[1]}:00`;
  return c;
}
