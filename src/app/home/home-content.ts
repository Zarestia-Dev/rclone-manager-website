import type { AppMode } from '../core/mode.service';

interface HeroPreview {
  src: string;
  alt: string;
  label: string;
  fragment: string;
}

interface HeroModeContent {
  title: string;
  description: string;
  downloadLabel: string;
  guideLabel: string;
  guideSlug: string;
  previews: readonly [HeroPreview, ...HeroPreview[]];
}

interface Feature {
  title: string;
  icon: string;
  description: string;
  guide: string;
  slug: string;
}

export const HERO_CONTENT: Record<AppMode, HeroModeContent> = {
  desktop: {
    title: 'RClone Manager',
    description: 'Browse cloud files, mount remotes as drives, and schedule transfers with Rclone.',
    downloadLabel: 'Download Desktop',
    guideLabel: 'Getting started',
    guideSlug: 'getting-started',
    previews: [
      {
        src: 'docs/assets/nautilus.png',
        alt: 'Nautilus file manager showing folders and files on the Projects remote',
        label: 'Nautilus file manager',
        fragment: 'nautilus-file-explorer',
      },
      {
        src: 'docs/assets/desktop-ui.png',
        alt: 'Desktop dashboard with remote cards for Dropbox, Google Drive, and OneDrive',
        label: 'Desktop dashboard',
        fragment: 'desktop-dashboard',
      },
      {
        src: 'docs/assets/mount-control.png',
        alt: 'Mount Control showing mounted drives and saved mount profiles',
        label: 'Mount Control',
        fragment: 'mount-control',
      },
    ],
  },
  server: {
    title: 'RClone Manager Server',
    description: 'Run Rclone jobs from your browser. Transfers continue after you close it.',
    downloadLabel: 'Download Server',
    guideLabel: 'Server installation',
    guideSlug: 'installation-server',
    previews: [
      {
        src: 'docs/assets/server-dashboard.webp',
        alt: 'Server dashboard showing three cloud remotes, bandwidth controls, and job status',
        label: 'Server dashboard',
        fragment: 'server-dashboard',
      },
      {
        src: 'docs/assets/general-remote.png',
        alt: 'Remote overview with actions for browsing, mounting, and transferring files',
        label: 'Remote Overview',
        fragment: 'remote-overview',
      },
      {
        src: 'docs/assets/job-watcher.png',
        alt: 'Job Monitor showing transfer progress, speeds, and file results',
        label: 'Job Monitor',
        fragment: 'job-monitor-amp-file-report',
      },
    ],
  },
};

export function pickHeroPreview(mode: AppMode): HeroPreview {
  const { previews } = HERO_CONTENT[mode];
  return previews[Math.floor(Math.random() * previews.length)] ?? previews[0];
}

export const HOME_FEATURES: Record<AppMode, readonly Feature[]> = {
  desktop: [
    {
      title: 'Browse and mount your storage',
      icon: 'folder_open',
      description:
        'Open local folders and cloud remotes in Nautilus, or mount a remote so other apps can access it.',
      guide: 'Mounting guide',
      slug: 'mounting',
    },
    {
      title: 'Track copies and syncs',
      icon: 'sync',
      description:
        'Save transfer profiles and follow progress, transfer speed, and errors in the Job Watcher.',
      guide: 'Transfer guide',
      slug: 'sync-and-transfer',
    },
    {
      title: 'Build visual workflows',
      icon: 'account_tree',
      description:
        'Connect a folder watcher or a schedule to a transfer, then send a notification.',
      guide: 'Workflow guide',
      slug: 'workflows',
    },
  ],
  server: [
    {
      title: 'Manage remotes from a browser',
      icon: 'folder_open',
      description:
        'Browse files and manage mounts on a NAS or VPS through the same interface you use on Desktop.',
      guide: 'Remote management',
      slug: 'remote-management',
    },
    {
      title: 'Run transfers in the background',
      icon: 'sync',
      description:
        'Start a copy or sync, close the browser, and return to check progress in the Job Watcher.',
      guide: 'Transfer guide',
      slug: 'sync-and-transfer',
    },
    {
      title: 'Schedule jobs on the server',
      icon: 'schedule',
      description:
        'Run a profile on a schedule, when the service starts, or when files in a local folder change.',
      guide: 'Scheduler guide',
      slug: 'scheduler',
    },
  ],
};
