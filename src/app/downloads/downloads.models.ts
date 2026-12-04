export interface DownloadPlatform {
  name: string;
  icon: string;
  description: string;
  downloads: DownloadOption[];
  packageManagers?: PackageManagerOption[];
}

export interface DownloadOption {
  name: string;
  displayName?: string;
  architecture: string;
  size: string;
  url: string;
  type?: string;
  platformIndex?: number;
}

export interface PackageManagerOption {
  name: string;
  command: string;
  icon?: string;
  url?: string;
  actionLabel?: string;
}

export interface ChangelogVersion {
  version: string;
  date: string;
  changes: Record<string, string[]>;
  isLatest?: boolean;
}
