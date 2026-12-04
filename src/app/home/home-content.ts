export interface HeroModeContent {
  title: string;
  subtitle: string;
  techStack: string;
}

export interface HeroAction {
  label: string;
  icon: string;
  /** Router path. Use '' for the home route. */
  path: string;
  type: 'primary' | 'accent';
}

export interface Feature {
  title: string;
  icon: string;
  description: string;
}

export const HERO_CONTENT = {
  desktop: {
    title: 'RClone Manager',
    subtitle: 'A powerful, cross-platform GUI for managing Rclone remotes with style and ease.',
    techStack: 'Built with Angular 22 + Tauri · Linux • Windows • macOS • ARM Support',
  } as HeroModeContent,
  server: {
    title: 'RClone Manager Server',
    subtitle: 'Run it as a web server on your NAS, VPS or desktop, and manage it from the browser.',
    techStack:
      'Perfect for NAS, VPS, and remote systems. Official Docker support with security profiles.',
  } as HeroModeContent,
  actions: [
    {
      label: 'Download Now',
      icon: 'download',
      path: 'downloads',
      type: 'primary',
    },
    {
      label: 'View Documentation',
      icon: 'description',
      path: 'docs',
      type: 'accent',
    },
  ] as HeroAction[],
  scrollText: 'More Info',
};

export const DESKTOP_FEATURES: Feature[] = [
  {
    title: 'Mount Control',
    icon: 'folder_open',
    description: 'Mount remote storages as local drives. Seamlessly access your cloud files directly from your file explorer.',
  },
  {
    title: 'Job Watcher',
    icon: 'visibility',
    description: 'Monitor ongoing operations in real-time. Track upload/download progress, speeds, and errors instantly.',
  },
  {
    title: 'Serve Control',
    icon: 'share',
    description: 'Easily serve your remotes over HTTP, FTP, WebDAV, or DLNA. Share content on your local network with one click.',
  },
  {
    title: 'Task Scheduler',
    icon: 'schedule',
    description: 'Automate your backups and sync jobs. Create recurring tasks with cron expressions or simple intervals.',
  },
  {
    title: 'Remote Explorer',
    icon: 'cloud',
    description: 'Browse and manage files on your cloud storage without mounting. Upload, download, and organize files directly.',
  },
  {
    title: 'Cross Platform',
    icon: 'devices',
    description: 'Native experience on Windows, macOS, and Linux. Consistent interface and performance across all systems.',
  },
];

export const SERVER_FEATURES: Feature[] = [
  {
    title: 'Web Dashboard',
    icon: 'dashboard',
    description: 'Full-featured web interface to manage rclone from any browser. Control your server remotely with ease.',
  },
  {
    title: 'Server Monitoring',
    icon: 'analytics',
    description: 'Keep track of your server status, bandwidth usage, and active connections through detailed charts.',
  },
  {
    title: 'Remote Access',
    icon: 'dns',
    description: 'Access your storage securely from anywhere. Configure remote control with authentication and SSL support.',
  },
  {
    title: 'Background Jobs',
    icon: 'work_history',
    description: 'Run long-running sync and copy operations in the background. Close the browser and let the server do the work.',
  },
  {
    title: 'Docker Ready',
    icon: 'layers',
    description: 'Deploy instantly with our official Docker image. Supports flexible security profiles including Basic Auth and TLS/HTTPS out of the box.',
  },
  {
    title: 'API Integration',
    icon: 'api',
    description: 'Extensible REST API for custom integrations. Build your own tools or scripts on top of RClone Manager.',
  },
];
