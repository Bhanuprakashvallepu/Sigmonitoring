import type { DriverInfo, DriverMonitor, S3Folder, S3File } from './types';

export const DRIVER_API_BASE =
  'http://fastapi-alb-1399932013.eu-north-1.elb.amazonaws.com/driver';

const DRIVER_IDS = [
  'jenkins',
  'dev-data-processing',
  'emr-master',
  'jumbo-qe-driver',
  'emr-master-2',
  'report-bot',
  'appserver2',
  'appserver-gdpr',
  'haproxy-ui',
] as const;

export const COMMON_DRIVERS: DriverInfo[] = DRIVER_IDS.map((id, i) => {
  const labels: Record<string, string> = {
    'jenkins': 'Jenkins Driver',
    'dev-data-processing': 'Dev Data Processing Driver',
    'emr-master': 'EMR Master',
    'jumbo-qe-driver': 'Jumbo-qe-driver',
    'emr-master-2': 'EMR Master (Secondary)',
    'report-bot': 'Report Bot',
    'appserver2': 'appserver2',
    'appserver-gdpr': 'appserver-gdpr',
    'haproxy-ui': 'haproxy-ui',
  };
  const hosts = [
    'ip-172-31-42-209', 'ip-172-30-0-43', 'ip-172-31-12-88', 'ip-172-31-9-201',
    'ip-172-31-55-12', 'ip-172-31-77-30', 'ip-172-31-3-145', 'ip-172-31-88-9',
    'ip-172-31-20-66',
  ];
  const statuses = ['success', 'success', 'failed', 'success', 'running', 'success', 'failed', 'success', 'pending'] as const;
  const status = statuses[i];
  const crons = [
    '*/15 * * * *', '0 */2 * * *', '0 2 * * *', '30 1 * * *', '0 4 * * *',
    '0 6 * * *', '*/30 * * * *', '0 8 * * *', '0 0 * * *',
  ];
  const durations = [42, 318, 1240, 88, 1520, 612, 19, 240, 0];
  const now = Date.now();
  return {
    id,
    name: id,
    label: labels[id] ?? id,
    description: `Scheduled driver running on ${hosts[i]}.`,
    host: hosts[i],
    crontab: {
      schedule: crons[i],
      cron: crons[i],
      nextRun: new Date(now + (15 + i * 7) * 60 * 1000).toISOString(),
      lastRun: new Date(now - (60 + i * 23) * 60 * 1000).toISOString(),
      status,
      durationSec: durations[i],
    },
    rca:
      status === 'failed'
        ? {
            summary: `Driver ${id} failed during execution phase.`,
            rootCause:
              i === 2
                ? 'EMR cluster step terminated with error: Bootstrap action returned non-zero exit code (OOM in yarn nodemanager).'
                : 'Connection timeout to upstream RDBMS while fetching partition metadata.',
            action:
              i === 2
                ? 'Restarted nodemanager, increased yarn.nodemanager.resource.memory-mb to 16GB. Re-triggered step.'
                : 'Re-ran with retry; upstream DB failover completed. Monitoring next run.',
            logExcerpt: `[ERROR] ${new Date(now - 60 * 60000).toISOString()} step-${1000 + i} failed: ExitCode 137\n[INFO] stderr: Container killed by YARN for exceeding memory limits.\n[ERROR] bootstrap action 1/2 failed`,
          }
        : undefined,
    recentRuns: Array.from({ length: 7 }).map((_, k) => ({
      time: new Date(now - (k + 1) * (60 + i) * 60 * 1000).toISOString(),
      status: k === 0 ? status : (k % 4 === 0 ? 'failed' : 'success'),
      durationSec: durations[i] + ((k * 13) % 90),
    })),
  };
});

export const KAYZEN_DRIVERS: DriverInfo[] = [
  {
    id: 'kayzen-data-processing',
    name: 'kayzen-data-processing',
    label: 'Kayzen Data Processing Driver',
    description: 'Processes Kayzen inventory discovery data from S3.',
    host: 'ip-172-30-0-43',
    crontab: {
      schedule: '0 * * * *',
      cron: '0 * * * *',
      nextRun: new Date(Date.now() + 40 * 60 * 1000).toISOString(),
      lastRun: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      status: 'success',
      durationSec: 540,
    },
    recentRuns: Array.from({ length: 7 }).map((_, k) => ({
      time: new Date(Date.now() - (k + 1) * 60 * 60 * 1000).toISOString(),
      status: k === 3 ? 'failed' : 'success',
      durationSec: 540 + ((k * 17) % 120),
    })),
  },
];

// ---- Dummy driver monitor payload (matches FastAPI schema) ----
function buildDummyMonitor(driverName: string, host: string): DriverMonitor {
  const r = (min: number, max: number) => +(min + Math.random() * (max - min)).toFixed(2);
  return {
    driver_name: driverName,
    hostname: host,
    memory: {
      total: r(0.8, 16),
      used: r(0.3, 8),
      free: r(0.1, 4),
      available: r(0.4, 10),
      usage_percent: r(20, 75),
      swap: { total: 0, used: 0, free: 0, usage_percent: 0 },
    },
    cpu: {
      architecture: 'x86_64',
      physical_cores: 1,
      logical_cores: 2,
      usage_percent: r(0, 40),
      load_average: { '1_min': r(0, 1.5), '5_min': r(0, 1.2), '15_min': r(0, 1) },
    },
    disk: [
      { filesystem: '/dev/nvme0n1p1', mounted_on: '/', filesystem_type: 'ext4', total: '6.61 GB', used: '2.64 GB', available: '3.95 GB', used_percent: 40.1 },
      { filesystem: '/dev/loop1', mounted_on: '/snap/core22/2411', filesystem_type: 'squashfs', total: '0.07 GB', used: '0.07 GB', available: '0.0 GB', used_percent: 100 },
      { filesystem: '/dev/loop0', mounted_on: '/snap/snapd/26865', filesystem_type: 'squashfs', total: '0.05 GB', used: '0.05 GB', available: '0.0 GB', used_percent: 100 },
      { filesystem: '/dev/loop2', mounted_on: '/snap/amazon-ssm-agent/13009', filesystem_type: 'squashfs', total: '0.03 GB', used: '0.03 GB', available: '0.0 GB', used_percent: 100 },
      { filesystem: '/dev/nvme0n1p13', mounted_on: '/boot', filesystem_type: 'ext4', total: '0.97 GB', used: '0.09 GB', available: '0.81 GB', used_percent: 10.3 },
      { filesystem: '/dev/nvme0n1p15', mounted_on: '/boot/efi', filesystem_type: 'vfat', total: '0.1 GB', used: '0.01 GB', available: '0.1 GB', used_percent: 6 },
    ],
  };
}

const HOST_BY_DRIVER: Record<string, string> = Object.fromEntries(
  [...COMMON_DRIVERS, ...KAYZEN_DRIVERS].map((d) => [d.name, d.host]),
);

export async function fetchDriverMonitor(driverName: string): Promise<{
  data: DriverMonitor;
  source: 'live' | 'dummy';
  error?: string;
}> {
  const url = `${DRIVER_API_BASE}/${driverName}`;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as DriverMonitor;
    return { data, source: 'live' };
  } catch (e) {
    return {
      data: buildDummyMonitor(driverName, HOST_BY_DRIVER[driverName] ?? 'ip-172-31-42-209'),
      source: 'dummy',
      error: e instanceof Error ? e.message : 'Unknown error',
    };
  }
}

// ---- S3 raw data (dummy) ----
export function getS3FoldersForDate(dateISO: string): S3Folder[] {
  // deterministic-ish pseudo data per date
  const seed = dateISO.split('T')[0].split('-').reduce((a, b) => a + parseInt(b, 10), 0);
  const hours: S3Folder[] = [];
  for (let h = 0; h < 24; h++) {
    const hour = String(h).padStart(2, '0');
    const base = 15_000_000 + ((seed * (h + 3)) % 25_000_000);
    const parts = 2 + ((seed + h) % 3);
    const files: S3File[] = Array.from({ length: parts }).map((_, p) => {
      const size = base + p * 7_500_000 + ((h * 131) % 4_000_000);
      return {
        name: `${dateISO.split('T')[0]}-${hour}.csv.${String(p).padStart(2, '0')}.gz`,
        sizeBytes: size,
        lastModified: `${dateISO.split('T')[0]} ${String(h + 1).padStart(2, '0')}:20:13`,
      };
    });
    hours.push({ hour, files });
  }
  return hours;
}

export function getLast7Days(): string[] {
  const out: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(d.toISOString().split('T')[0]);
  }
  return out;
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}
