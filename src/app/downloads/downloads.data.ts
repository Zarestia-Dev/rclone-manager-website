import { DownloadPlatform } from './downloads.models';

export const DESKTOP_PLATFORMS_CONFIG: DownloadPlatform[] = [
  {
    name: 'Windows',
    guide: '/docs/installation-windows',
    icon: 'computer',
    description: 'For Windows 10/11 (x64 and ARM64)',
    requirements: [
      'The desktop interface uses Microsoft Edge WebView2 Runtime.',
      'Mounting remotes requires WinFsp.',
    ],
    downloads: [],
    packageManagers: [
      {
        name: 'Winget',
        command: 'winget install RClone-Manager.rclone-manager',
      },
      {
        name: 'Chocolatey',
        command: 'choco install rclone-manager',
      },
      {
        name: 'Scoop',
        command: 'scoop bucket add extras && scoop install rclone-manager',
      },
    ],
  },
  {
    name: 'macOS',
    guide: '/docs/installation-macos',
    icon: 'laptop_mac',
    description: 'Desktop packages for Intel and Apple Silicon Macs.',
    requirements: ['Mounting remotes requires macFUSE or FUSE-T.'],
    downloads: [],
    packageManagers: [
      {
        name: 'Homebrew',
        command:
          'brew tap Zarestia-Dev/zarestia && brew trust zarestia-dev/zarestia && brew install --cask rclone-manager',
      },
    ],
  },
  {
    name: 'Linux',
    guide: '/docs/installation-linux',
    icon: 'memory',
    description: 'For Linux distributions (x64 and ARM64)',
    requirements: [
      'The desktop interface uses WebKitGTK 4.1; the system tray uses AppIndicator.',
      'Mounting remotes requires FUSE 3.',
    ],
    downloads: [],
    packageManagers: [
      {
        name: 'AUR',
        command: 'yay -S rclone-manager',
      },
      {
        name: 'AUR (Git)',
        command: 'yay -S rclone-manager-git',
      },
      {
        name: 'Flathub',
        command: 'flatpak install io.github.zarestia_dev.rclone-manager',
      },
    ],
  },
  {
    name: 'Android',
    guide: '/docs/configuration-android',
    icon: 'android',
    description: 'Choose the APK that matches your device’s supported Android ABI.',
    requirements: [
      'Android 7.0 or later (API 24).',
      'Choose ARM64 for arm64-v8a, or select the matching build for your device.',
      'Enable installation of APKs from outside the Play Store.',
    ],
    downloads: [],
  },
];

export const SERVER_PLATFORMS_CONFIG: DownloadPlatform[] = [
  {
    name: 'Windows (Server)',
    guide: '/docs/installation-server',
    icon: 'computer',
    description:
      'Use Setup for the current user, MSI for a system-wide installation, or ZIP for manual extraction.',
    requirements: [
      'Choose the package for your Windows host’s architecture (x64 or ARM64).',
      'Open the server interface in a web browser. Mounting remotes requires WinFsp on the host.',
    ],
    downloads: [],
    packageManagers: [
      {
        name: 'Windows Setup Guide',
        route: '/docs/configuration-server',
      },
    ],
  },
  {
    name: 'macOS (Server)',
    guide: '/docs/installation-server',
    icon: 'laptop_mac',
    description: 'Standalone server archives for Intel and Apple Silicon.',
    requirements: [
      'Open the server interface in a web browser.',
      'Mounting remotes requires macFUSE or FUSE-T on the host.',
    ],
    downloads: [],
  },
  {
    name: 'Linux (Server)',
    guide: '/docs/installation-server',
    icon: 'memory',
    description: 'Run the standalone archive or install a package for your distribution.',
    requirements: [
      'The native Linux archive requires glibc 2.35 or later and the D-Bus runtime library.',
      'Mounting remotes requires FUSE on the host.',
    ],
    downloads: [],
    packageManagers: [
      {
        name: 'Docker image',
        command: 'docker pull ghcr.io/zarestia-dev/rclone-manager:latest',
      },
      {
        name: 'AUR',
        command: 'yay -S rclone-manager-server',
      },
      {
        name: 'Systemd Setup',
        route: '/docs/configuration-server',
      },
    ],
  },
];

export const DOWNLOAD_TYPE_ORDER = [
  'Android APK',
  'Server Archive',
  'MSI Installer',
  'EXE Installer',
  'Windows Portable',
  'DMG Installer',
  'macOS App Bundle',
  'macOS Portable',
  'AppImage',
  'Linux Portable',
  'DEB Package',
  'RPM Package',
  'Arch Package',
  'Windows Server',
  'Linux Server',
];

export const CHANGELOG_SECTION_ORDER = ['warning', 'added', 'changed', 'fixed', 'need-fix'];

export const ARCHITECTURE_PATTERNS = {
  x64: ['x64', 'amd64', 'x86_64'],
  ARM64: ['arm64', 'aarch64'],
  ARMv7: ['armv7'],
  ARMv6: ['armv6'],
  // Checked after x64: `x86_64` contains `x86`.
  x86: ['x86'],
  Universal: ['universal', 'all'],
};

export const ARCHITECTURE_NAMES = {
  x64: 'x64',
  ARM64: 'ARM64',
  ARMv7: 'ARMv7',
  ARMv6: 'ARMv6',
  x86: 'x86',
  Universal: 'Universal',
  Unknown: 'Unknown',
};

export const FILE_EXTENSION_PATTERNS = [
  {
    pattern: '.msi',
    displayName: 'Windows MSI',
    type: 'MSI Installer',
    platformIndex: 0,
  },
  {
    pattern: '-setup.exe',
    displayName: 'Windows Setup',
    type: 'EXE Installer',
    platformIndex: 0,
  },
  // Portable names up to 0.3.3 (RClone.Manager_<version>_<arch>_<os>_portable.zip|tar.gz).
  // Later releases use portable-<os>-<arch>-<version>.zip and, from 0.3.8,
  // rclone-manager-portable-<version>-<os>-<arch>.zip, parsed in createDownloadOption.
  {
    pattern: '.zip',
    secondaryPattern: 'portable',
    displayName: 'Windows Portable',
    type: 'Windows Portable',
    platformIndex: 0,
  },
  {
    pattern: '.dmg',
    displayName: 'macOS DMG',
    type: 'DMG Installer',
    platformIndex: 1,
  },
  {
    pattern: '.app.tar.gz',
    displayName: 'macOS App Bundle',
    type: 'macOS App Bundle',
    platformIndex: 1,
  },
  {
    pattern: '.appimage',
    displayName: 'Linux AppImage',
    type: 'AppImage',
    platformIndex: 2,
  },
  {
    pattern: '.deb',
    displayName: 'Debian Package',
    type: 'DEB Package',
    platformIndex: 2,
  },
  {
    pattern: '.rpm',
    displayName: 'RPM Package',
    type: 'RPM Package',
    platformIndex: 2,
  },
  {
    pattern: '.pkg.tar.zst',
    displayName: 'Arch Linux Package',
    type: 'Arch Package',
    platformIndex: 2,
  },
  {
    pattern: '.tar.gz',
    secondaryPattern: 'portable',
    displayName: 'Linux Portable',
    type: 'Linux Portable',
    platformIndex: 2,
  },
  {
    pattern: 'headless',
    secondaryPattern: 'windows',
    displayName: 'Windows Server',
    type: 'Windows Server',
    platformIndex: 0,
  },
  {
    pattern: 'headless',
    secondaryPattern: 'linux',
    displayName: 'Linux Server',
    type: 'Linux Server',
    platformIndex: 2,
  },
];

export const SNACKBAR_DURATION_MS = 3000;

export const DOWNLOADS_MESSAGES = {
  ERROR_LOADING:
    'Unable to load the latest release information from GitHub. Please visit our GitHub page for downloads.',
  COPY_SUCCESS: 'Command copied to clipboard',
  COPY_FAILURE: 'Failed to copy command',
  CLOSE_ACTION: 'Close',
};
