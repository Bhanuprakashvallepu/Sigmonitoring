export type RunStatus = 'success' | 'failed' | 'running' | 'pending';

export interface CrontabEntry {
  schedule: string; // human readable
  cron: string; // raw cron expr
  nextRun: string; // ISO
  lastRun: string; // ISO
  status: RunStatus;
  durationSec: number;
}

export interface DriverInfo {
  id: string;
  name: string;
  label: string;
  description: string;
  host: string;
  crontab: CrontabEntry;
  rca?: { summary: string; rootCause: string; action: string; logExcerpt: string };
  recentRuns: { time: string; status: RunStatus; durationSec: number }[];
}

export interface DriverMonitor {
  driver_name: string;
  hostname: string;
  memory: {
    total: number; used: number; free: number; available: number; usage_percent: number;
    swap: { total: number; used: number; free: number; usage_percent: number };
  };
  cpu: {
    architecture: string; physical_cores: number; logical_cores: number; usage_percent: number;
    load_average: { '1_min': number; '5_min': number; '15_min': number };
  };
  disk: {
    filesystem: string; mounted_on: string; filesystem_type: string;
    total: string; used: string; available: string; used_percent: number;
  }[];
}

export interface S3File {
  name: string;
  sizeBytes: number;
  lastModified: string;
}
export interface S3Folder {
  hour: string; // "00".."23"
  files: S3File[];
}
