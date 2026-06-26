import { useState } from 'react';
import { Boxes, Server, Database, ArrowRight, FolderOpen, FileArchive, Calendar, ExternalLink, HardDrive } from 'lucide-react';
import { PageHeader, Breadcrumb, SectionTitle, EmptyState } from '../components';
import { KAYZEN_DRIVERS, getS3FoldersForDate, getLast7Days, formatBytes } from '../data';
import type { DriverInfo, S3Folder } from '../types';
import { DriverList } from './DriverList';
import { DriverDetail } from './DriverDetail';

type KayzenView = 'menu' | 'drivers' | 's3' | 'driver-detail';

export function Kayzen({ onBack, breadcrumbs }: {
  onBack: () => void;
  breadcrumbs: () => { label: string; onClick?: () => void }[];
}) {
  const [view, setView] = useState<KayzenView>('menu');
  const [selectedDriver, setSelectedDriver] = useState<DriverInfo | null>(null);

  if (view === 'drivers') {
    return (
      <DriverList
        drivers={KAYZEN_DRIVERS}
        title="Kayzen Drivers"
        subtitle="Scheduled Kayzen data processing drivers."
        breadcrumbs={[...breadcrumbs(), { label: 'Drivers' }]}
        onBack={() => setView('menu')}
        onOpenDriver={(d) => { setSelectedDriver(d); setView('driver-detail'); }}
      />
    );
  }
  if (view === 'driver-detail' && selectedDriver) {
    return (
      <DriverDetail
        driver={selectedDriver}
        breadcrumbs={[...breadcrumbs(), { label: 'Drivers', onClick: () => setView('drivers') }, { label: selectedDriver.label }]}
        onBack={() => setView('drivers')}
      />
    );
  }
  if (view === 's3') {
    return <S3Explorer onBack={() => setView('menu')} breadcrumbs={breadcrumbs} />;
  }

  const options = [
    { key: 'drivers' as const, Icon: Server,   title: 'Drivers',         desc: 'Kayzen data processing driver — view crontab, status, monitoring, logs and RCA.', count: `${KAYZEN_DRIVERS.length} driver` },
    { key: 's3'      as const, Icon: Database, title: 'Raw Data in S3',   desc: 'Browse last 7 days of Kayzen inventory discovery data. Drill into hourly folders and files.', count: '7-day window' },
  ];

  return (
    <div className="page">
      <PageHeader onBack={onBack} />
      <div className="main-content">
        <Breadcrumb items={[...breadcrumbs()]} />
        <SectionTitle icon={Boxes} title="Kayzen" subtitle="Select a section to inspect Kayzen drivers or raw S3 data." />
        <div className="grid-2">
          {options.map((o, i) => (
            <button
              key={o.key}
              className={`card cat-card anim-fade-in delay-${i} card-hover`}
              onClick={() => setView(o.key)}
            >
              <div className="cat-card-icon"><o.Icon size={20} color="var(--brand-text)" /></div>
              <h3>{o.title}</h3>
              <p>{o.desc}</p>
              <div className="cat-card-footer">
                <span className="cat-card-count">{o.count}</span>
                <ArrowRight size={15} color="var(--text-tertiary)" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function S3Explorer({ onBack, breadcrumbs }: {
  onBack: () => void;
  breadcrumbs: () => { label: string; onClick?: () => void }[];
}) {
  const days = getLast7Days();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedHour, setSelectedHour] = useState<string | null>(null);
  const folders: S3Folder[] = selectedDay ? getS3FoldersForDate(selectedDay + 'T00:00:00Z') : [];
  const activeFolder = folders.find(f => f.hour === selectedHour);
  const bucketPath = selectedDay && selectedHour
    ? `kayzen-inventorydiscovery/live-data/${selectedDay.replace(/-/g, '/')}/${selectedHour}/`
    : `kayzen-inventorydiscovery/live-data/`;

  return (
    <div className="page">
      <PageHeader onBack={onBack} />
      <div className="main-content">
        <Breadcrumb items={[...breadcrumbs(), { label: 'Raw Data in S3' }]} />
        <SectionTitle icon={Database} title="Raw Data in S3" subtitle="Last 7 days of Kayzen inventory discovery data. Select a date, then an hourly folder." />

        <div className="card bucket-bar">
          <HardDrive size={15} color="var(--brand-text)" style={{ flexShrink: 0 }} />
          <span style={{ color: 'var(--text-tertiary)' }}>s3://</span>
          <span className="bucket-bar-path">{bucketPath}</span>
          <ExternalLink size={13} color="var(--text-tertiary)" style={{ flexShrink: 0 }} />
        </div>

        <div className="section-label"><Calendar size={13} /> Select date (last 7 days)</div>
        <div className="date-strip">
          {days.map(d => {
            const active = selectedDay === d;
            const date = new Date(d + 'T00:00:00Z');
            return (
              <button
                key={d}
                className={`card date-card ${active ? 'card-active' : 'card-hover'}`}
                onClick={() => { setSelectedDay(d); setSelectedHour(null); }}
              >
                <div className="date-card-day">{date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })}</div>
                <div className="date-card-num">{date.getUTCDate()}</div>
                <div className="date-card-month">{date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}</div>
              </button>
            );
          })}
        </div>

        {!selectedDay ? (
          <EmptyState icon={Calendar} title="Select a date" subtitle="Choose a day to view hourly partitioned folders." />
        ) : (
          <div className="s3-layout">
            <div>
              <div className="section-label"><FolderOpen size={13} /> Hour folders (00–23)</div>
              <div className="card">
                <div className="hour-grid">
                  {folders.map(f => (
                    <button
                      key={f.hour}
                      className={`hour-btn${selectedHour === f.hour ? ' active' : ''}`}
                      onClick={() => setSelectedHour(f.hour)}
                    >
                      <span className="hour-btn-icon"><FolderOpen size={13} /> {f.hour}</span>
                      <span className="hour-btn-count">{f.files.length}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="section-label"><FileArchive size={13} /> Files</div>
              {!activeFolder ? (
                <EmptyState icon={FileArchive} title="Select an hour folder" subtitle="Pick an hourly partition to list its files." />
              ) : (
                <div className="card" style={{ overflow: 'hidden' }}>
                  <div className="files-header">{bucketPath}</div>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th style={{ paddingLeft: 16 }}>Last modified</th><th>Size</th><th>File name</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeFolder.files.map((f, i) => (
                          <tr key={i}>
                            <td className="td-mono" style={{ paddingLeft: 16, color: 'var(--text-tertiary)' }}>{f.lastModified}</td>
                            <td className="td-mono" style={{ color: 'var(--text-secondary)' }}>{formatBytes(f.sizeBytes)}</td>
                            <td>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--brand-text)' }}>
                                <FileArchive size={13} color="var(--text-tertiary)" /> {f.name}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
