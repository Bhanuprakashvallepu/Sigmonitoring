import { Boxes, Layers, Percent, ArrowRight, Server } from 'lucide-react';
import { PageHeader, Breadcrumb, SectionTitle } from '../components';

export type CategoryKey = 'common-drivers' | 'kayzen' | 'kayzen-percentile';

export function CategorySelect({ onBack, onSelect }: { onBack: () => void; onSelect: (c: CategoryKey) => void }) {
  const cats: { key: CategoryKey; title: string; desc: string; Icon: React.ElementType; count: string }[] = [
    { key: 'common-drivers',    title: 'Common Drivers',     Icon: Server,  count: '9 drivers',  desc: 'Jenkins, Dev Data Processing, EMR Master, Jumbo-qe, Report Bot, appserver2, appserver-gdpr, haproxy-ui and more.' },
    { key: 'kayzen',            title: 'Kayzen',             Icon: Boxes,   count: '2 sections', desc: 'Kayzen data processing drivers and raw S3 data inspection with hourly partitioned folders.' },
    { key: 'kayzen-percentile', title: 'Kayzen Percentile',  Icon: Percent, count: 'Soon',       desc: 'Percentile-based Kayzen analytics and reporting. (Coming soon.)' },
  ];

  return (
    <div className="page">
      <PageHeader onBack={onBack} backLabel="Switch product" />
      <div className="main-content">
        <Breadcrumb items={[{ label: 'Product', onClick: onBack }, { label: 'Select category' }]} />
        <SectionTitle icon={Layers} title="Select a category" subtitle="Choose a driver category under Product to begin monitoring." />

        <div className="cat-cards">
          {cats.map((c, i) => {
            const disabled = c.key === 'kayzen-percentile';
            return (
              <button
                key={c.key}
                className={`card cat-card anim-fade-in delay-${i} ${!disabled ? 'card-hover' : ''}`}
                style={{ opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
                onClick={() => !disabled && onSelect(c.key)}
                disabled={disabled}
              >
                <div className="cat-card-icon">
                  <c.Icon size={20} color="var(--brand-text)" />
                </div>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
                <div className="cat-card-footer">
                  <span className="cat-card-count">{c.count}</span>
                  {!disabled && <ArrowRight size={15} color="var(--text-tertiary)" />}
                </div>
                {disabled && (
                  <span className="chip" style={{ position: 'absolute', top: 12, right: 12, borderColor: 'var(--warn-border)', background: 'var(--warn-bg)', color: 'var(--warn-text)' }}>
                    Soon
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
