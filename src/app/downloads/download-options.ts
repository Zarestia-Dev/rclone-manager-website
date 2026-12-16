import type { AppMode } from '../core/mode.service';
import { RCLONE_MANAGER_REPO } from '../shared/github/repos';
import { GitHubAsset, GitHubRelease } from '../shared/github/github.models';
import { DownloadOption, DownloadPlatform } from './downloads.models';
import {
  ARCHITECTURE_NAMES,
  ARCHITECTURE_PATTERNS,
  DESKTOP_PLATFORMS_CONFIG,
  FILE_EXTENSION_PATTERNS,
  SERVER_PLATFORMS_CONFIG,
  DOWNLOAD_TYPE_ORDER,
} from './downloads.data';

const ANDROID_ARCHITECTURES: Record<string, string> = {
  arm64: 'ARM64',
  x64: 'x64',
  aarch64: 'ARM64',
  armv7: 'ARMv7',
  i686: 'x86',
  'arm64-v8a': 'ARM64',
  'armeabi-v7a': 'ARMv7',
  x86_64: 'x64',
  x86: 'x86',
};

const SERVER_OS_NAMES: Record<string, string> = {
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};

/** Maps a GitHub release asset to a downloadable option, or null if unsupported. */
export function createDownloadOption(asset: GitHubAsset): DownloadOption | null {
  const name = asset.name.toLowerCase();
  const sizeBytes = asset.size;

  if (isIgnoredAsset(name)) return null;

  // Server and portable ZIPs follow the release pipeline contract:
  // rclone-manager-<kind>-<version>-<os>-<x64|arm64|x86|armv7|armv6>.zip (x86, armv7 and armv6: the Linux server), and up to 0.3.7
  // <kind>-<os>-<x86_64|aarch64>-<version>.zip
  if (
    name.startsWith('server-') ||
    name.startsWith('portable-') ||
    /^rclone-manager-(?:server|portable)-.*\.zip$/.test(name)
  ) {
    const match =
      /^rclone-manager-(server|portable)-[0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?-(linux|windows|macos)-(x64|arm64|x86|armv7|armv6)\.zip$/.exec(
        name,
      ) ??
      /^(server|portable)-(linux|windows|macos)-(x86_64|aarch64)-[0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?\.zip$/.exec(
        name,
      );
    if (!match) return null;

    const [, kind, os, arch] = match;
    const architecture =
      arch === 'x64' || arch === 'x86_64'
        ? ARCHITECTURE_NAMES.x64
        : arch === 'x86'
          ? ARCHITECTURE_NAMES.x86
          : arch === 'armv7'
            ? ARCHITECTURE_NAMES.ARMv7
            : arch === 'armv6'
              ? ARCHITECTURE_NAMES.ARMv6
              : ARCHITECTURE_NAMES.ARM64;
    const osName = SERVER_OS_NAMES[os];
    return {
      name: asset.name,
      displayName:
        kind === 'server'
          ? `Server (${architecture}, .zip)`
          : `${osName} Portable (${architecture}, .zip)`,
      architecture,
      sizeBytes,
      url: asset.browser_download_url,
      type: kind === 'server' ? 'Server Archive' : `${osName} Portable`,
      platformIndex: os === 'windows' ? 0 : os === 'macos' ? 1 : 2,
    };
  }

  // APKs are rclone-manager-<version>-android-<arch>.apk; releases 0.3.4 to 0.3.7
  // used android-<arch>-<version>.apk and those up to 0.3.3
  // RClone Manager_<version>_<abi>.apk.
  if (name.endsWith('.apk')) {
    const match =
      /^(?:rclone-manager-[0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?-android-(arm64|armv7|x64|x86)|android-(aarch64|armv7|i686|x86_64)-[0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?|rclone[ ._-]manager_[0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?_(arm64-v8a|armeabi-v7a|x86_64|x86))\.apk$/.exec(
        name,
      );
    if (!match) return null;

    const architecture = ANDROID_ARCHITECTURES[match[1] ?? match[2] ?? match[3]];
    if (!architecture) return null;

    return {
      name: asset.name,
      displayName: `Android APK (${architecture})`,
      architecture,
      sizeBytes,
      url: asset.browser_download_url,
      type: 'Android APK',
      platformIndex: 3,
    };
  }

  const matchedPattern = FILE_EXTENSION_PATTERNS.find((config) => {
    if (!name.includes(config.pattern)) return false;
    return config.secondaryPattern ? name.includes(config.secondaryPattern) : true;
  });
  if (!matchedPattern) return null;

  const architecture = detectArchitecture(name);
  return {
    name: asset.name,
    displayName: `${matchedPattern.displayName} (${architecture})`,
    architecture,
    sizeBytes,
    url: asset.browser_download_url,
    type: matchedPattern.type,
    platformIndex: matchedPattern.platformIndex,
  };
}

export function getDownloadType(name: string): string {
  const matched = FILE_EXTENSION_PATTERNS.find((config) => name.includes(config.displayName));
  return matched?.type ?? 'Unknown';
}

/** Builds the platform cards for the current mode from the latest releases. */
export function buildDownloadPlatforms(
  releases: readonly GitHubRelease[],
  mode: AppMode,
): DownloadPlatform[] {
  const config = mode === 'server' ? SERVER_PLATFORMS_CONFIG : DESKTOP_PLATFORMS_CONFIG;
  const platforms: DownloadPlatform[] = structuredClone(config);

  if (releases.length === 0) {
    return platforms.filter((platform) => platform.packageManagers?.length);
  }

  for (const asset of releases[0]?.assets ?? []) {
    const option = createDownloadOption(asset);
    if (option?.platformIndex !== undefined) {
      platforms[option.platformIndex]?.downloads.push(option);
    }
  }

  if (mode === 'desktop') {
    fillAndroidDownloads(platforms, releases);
  }

  for (const platform of platforms) {
    platform.downloads.sort(compareDownloadOptions);
  }

  return platforms.filter(
    (platform) => platform.downloads.length > 0 || (platform.packageManagers?.length ?? 0) > 0,
  );
}

function fillAndroidDownloads(
  platforms: DownloadPlatform[],
  releases: readonly GitHubRelease[],
): void {
  const android = platforms.find((platform) => platform.name === 'Android');
  if (!android || android.downloads.length > 0) return;

  for (const release of releases.slice(1)) {
    for (const asset of release.assets ?? []) {
      const option = createDownloadOption(asset);
      if (option?.type === 'Android APK') {
        android.downloads.push({ ...option, releaseTag: release.tag_name });
      }
    }
    if (android.downloads.length > 0) return;
  }

  android.downloads.push({
    name: 'View Android releases',
    displayName: 'View Android releases',
    architecture: 'ARM64, ARMv7, x64, x86',
    url: `https://github.com/${RCLONE_MANAGER_REPO}/releases`,
    type: 'Android APK',
    releasePage: true,
  });
}

export function formatDownloadSize(bytes: number): string {
  const kib = 1024;
  const mib = kib ** 2;
  const gib = kib ** 3;

  if (bytes >= gib) return `${(bytes / gib).toFixed(1)} GiB`;
  if (bytes >= mib) return `${(bytes / mib).toFixed(1)} MiB`;
  if (bytes >= kib) return `${(bytes / kib).toFixed(1)} KiB`;
  return `${bytes} B`;
}

export function compareDownloadOptions(a: DownloadOption, b: DownloadOption): number {
  const aType = a.type ?? getDownloadType(a.displayName || a.name);
  const bType = b.type ?? getDownloadType(b.displayName || b.name);
  const typeOrder = DOWNLOAD_TYPE_ORDER.indexOf(aType) - DOWNLOAD_TYPE_ORDER.indexOf(bType);
  if (typeOrder !== 0) return typeOrder;

  if (aType === 'Android APK' && bType === 'Android APK') {
    return androidRank(a.architecture) - androidRank(b.architecture);
  }
  const aRank = DESKTOP_ORDER.indexOf(a.architecture);
  const bRank = DESKTOP_ORDER.indexOf(b.architecture);
  return aRank === -1 || bRank === -1 ? 0 : aRank - bRank;
}

const DESKTOP_ORDER = ['x64', 'ARM64', 'ARMv7', 'ARMv6', 'x86'];

const ANDROID_ORDER = ['ARM64', 'ARMv7', 'x64', 'x86'];

function androidRank(architecture: string): number {
  const rank = ANDROID_ORDER.indexOf(architecture);
  return rank === -1 ? Number.MAX_SAFE_INTEGER : rank;
}

function detectArchitecture(name: string): string {
  if (ARCHITECTURE_PATTERNS.x64.some((pattern) => name.includes(pattern))) {
    return ARCHITECTURE_NAMES.x64;
  }
  if (ARCHITECTURE_PATTERNS.ARM64.some((pattern) => name.includes(pattern))) {
    return ARCHITECTURE_NAMES.ARM64;
  }
  if (ARCHITECTURE_PATTERNS.ARMv7.some((pattern) => name.includes(pattern))) {
    return ARCHITECTURE_NAMES.ARMv7;
  }
  if (ARCHITECTURE_PATTERNS.ARMv6.some((pattern) => name.includes(pattern))) {
    return ARCHITECTURE_NAMES.ARMv6;
  }
  if (ARCHITECTURE_PATTERNS.x86.some((pattern) => name.includes(pattern))) {
    return ARCHITECTURE_NAMES.x86;
  }
  if (ARCHITECTURE_PATTERNS.Universal.some((pattern) => name.includes(pattern))) {
    return ARCHITECTURE_NAMES.Universal;
  }
  return ARCHITECTURE_NAMES.Unknown;
}

function isIgnoredAsset(name: string): boolean {
  return (
    name.includes('.sig') ||
    name.includes('source code') ||
    name === 'latest.json' ||
    /(?:sha256|checksums)/.test(name)
  );
}
