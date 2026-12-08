export interface DownloadPlatform {
  name: string;
  icon: string;
  description: string;
  guide: string;
  requirements: readonly string[];
  downloads: DownloadOption[];
  packageManagers?: PackageManagerOption[];
}

export interface DownloadOption {
  name: string;
  displayName?: string;
  architecture: string;
  sizeBytes?: number;
  url: string;
  type?: string;
  platformIndex?: number;
  releasePage?: boolean;
  releaseTag?: string;
}

export type PackageManagerOption = { name: string } & ({ command: string } | { route: string });

export interface ChangelogSection {
  title: string;
  entries: string[];
}

export interface ChangelogVersion {
  version: string;
  date: string;
  sections: ChangelogSection[];
}
