import { describe, expect, it } from 'vitest';
import {
  buildDownloadPlatforms,
  compareDownloadOptions,
  createDownloadOption,
} from './download-options';
import { DownloadOption } from './downloads.models';
import { GitHubRelease } from '../shared/github/github.models';

function parse(name: string) {
  return createDownloadOption({
    name,
    size: 1048576,
    browser_download_url: `https://example.com/${name}`,
  });
}

describe('server and portable ZIP downloads', () => {
  for (const [os, platformIndex] of [
    ['windows', 0],
    ['macos', 1],
    ['linux', 2],
  ] as const) {
    for (const [arch, architecture] of [
      ['x86_64', 'x64'],
      ['aarch64', 'ARM64'],
    ]) {
      it(`maps server ${os}/${arch} to its platform and architecture`, () => {
        const name = `server-${os}-${arch}-0.3.4.zip`;
        expect(parse(name)).toEqual({
          name,
          displayName: `Server (${architecture}, .zip)`,
          architecture,
          sizeBytes: 1048576,
          url: `https://example.com/${name}`,
          type: 'Server Archive',
          platformIndex,
        });
      });

      it(`maps portable ${os}/${arch} to its own platform`, () => {
        const osName = { windows: 'Windows', macos: 'macOS', linux: 'Linux' }[os];
        expect(parse(`portable-${os}-${arch}-0.3.4.zip`)).toMatchObject({
          displayName: `${osName} Portable (${architecture}, .zip)`,
          architecture,
          type: `${osName} Portable`,
          platformIndex,
        });
      });
    }
  }

  for (const [os, platformIndex] of [
    ['windows', 0],
    ['macos', 1],
    ['linux', 2],
  ] as const) {
    for (const [arch, architecture] of [
      ['x64', 'x64'],
      ['arm64', 'ARM64'],
    ]) {
      it(`maps rclone-manager-server ${os}/${arch} to its platform and architecture`, () => {
        expect(parse(`rclone-manager-server-0.3.8-${os}-${arch}.zip`)).toMatchObject({
          displayName: `Server (${architecture}, .zip)`,
          architecture,
          type: 'Server Archive',
          platformIndex,
        });
      });

      it(`maps rclone-manager-portable ${os}/${arch} to its own platform`, () => {
        const osName = { windows: 'Windows', macos: 'macOS', linux: 'Linux' }[os];
        expect(parse(`rclone-manager-portable-0.3.8-${os}-${arch}.zip`)).toMatchObject({
          displayName: `${osName} Portable (${architecture}, .zip)`,
          architecture,
          type: `${osName} Portable`,
          platformIndex,
        });
      });
    }
  }

  it('accepts prerelease versions', () => {
    expect(parse('server-linux-x86_64-0.4.0-beta.1.zip')?.type).toBe('Server Archive');
    expect(parse('portable-linux-x86_64-0.4.0-beta.1.zip')?.type).toBe('Linux Portable');
    expect(parse('rclone-manager-server-0.4.0-beta.1-linux-x64.zip')?.type).toBe('Server Archive');
    expect(parse('rclone-manager-portable-0.4.0-beta.1-macos-arm64.zip')).toMatchObject({
      type: 'macOS Portable',
      architecture: 'ARM64',
    });
  });

  for (const name of [
    '',
    'updater.json',
    'latest.json',
    'server-SHA256SUMS',
    'server-linux-x86_64-0.3.4.zip.sig',
    'server-linux-x86_64-0.3.4.zip.sha256',
    'server-linux-x86_64-0.3.4',
    'server-windows-x86_64-0.3.4.exe',
    'server-linux-x86_64-0.3.4.tar.gz',
    'server-freebsd-x86_64-0.3.4.zip',
    'server-linux-armv7-0.3.4.zip',
    'server-linux-x86_64-invalid.zip',
    'portable-linux-x86_64-0.3.4.tar.gz',
    'rclone-manager-server_0.3.4_linux_x86_64.tar.gz',
    'rclone-manager-server-0.3.8-freebsd-x64.zip',
    'rclone-manager-portable-0.3.8-linux-x86_64.zip',
    'rclone-manager-portable-invalid-linux-x64.zip',
    'rclone-manager-0.3.8-macos-arm64.app.zip',
  ]) {
    it(`rejects unsupported or non-download asset ${name}`, () => {
      expect(parse(name)).toBeNull();
    });
  }

  it('keeps the pre-0.3.4 portable names working', () => {
    expect(parse('RClone.Manager_0.3.3_x86_64_windows_portable.zip')).toMatchObject({
      type: 'Windows Portable',
      platformIndex: 0,
    });
    expect(parse('RClone.Manager_0.3.3_x86_64_linux_portable.tar.gz')).toMatchObject({
      type: 'Linux Portable',
      platformIndex: 2,
    });
  });

  it('keeps existing tray installer mapping', () => {
    expect(parse('rclone-manager-headless_0.3.3_x64-setup.exe')).toMatchObject({
      type: 'EXE Installer',
      architecture: 'x64',
      platformIndex: 0,
    });
    expect(parse('rclone-manager-headless_0.3.3_aarch64.deb')).toMatchObject({
      type: 'DEB Package',
      platformIndex: 2,
    });
  });

  it('maps the 32-bit Linux server archives and sorts them after x64 and ARM64', () => {
    expect(parse('rclone-manager-server-0.3.9-linux-x86.zip')).toMatchObject({
      displayName: 'Server (x86, .zip)',
      architecture: 'x86',
      type: 'Server Archive',
      platformIndex: 2,
    });
    expect(parse('rclone-manager-server-0.3.9-linux-armv7.zip')).toMatchObject({
      displayName: 'Server (ARMv7, .zip)',
      architecture: 'ARMv7',
      type: 'Server Archive',
      platformIndex: 2,
    });
    expect(parse('rclone-manager-server-0.3.9-linux-armv6.zip')).toMatchObject({
      displayName: 'Server (ARMv6, .zip)',
      architecture: 'ARMv6',
      type: 'Server Archive',
      platformIndex: 2,
    });
    const sorted = ['x86', 'ARMv6', 'ARMv7', 'ARM64', 'x64']
      .map((architecture): DownloadOption => ({
        name: architecture,
        architecture,
        sizeBytes: 1048576,
        url: `https://example.com/${architecture}`,
        type: 'DEB Package',
      }))
      .sort(compareDownloadOptions)
      .map((option) => option.architecture);
    expect(sorted).toEqual(['x64', 'ARM64', 'ARMv7', 'ARMv6', 'x86']);
  });

  it('maps the server packages that replaced the headless app', () => {
    for (const [name, type, architecture, platformIndex] of [
      ['RClone.Manager.Server_0.3.7_amd64.deb', 'DEB Package', 'x64', 2],
      ['RClone.Manager.Server-0.3.7-1.aarch64.rpm', 'RPM Package', 'ARM64', 2],
      ['RClone.Manager.Server-0.3.7-1-x86_64.pkg.tar.zst', 'Arch Package', 'x64', 2],
      ['RClone.Manager.Server_0.3.7_arm64-setup.exe', 'EXE Installer', 'ARM64', 0],
      ['RClone.Manager.Server_0.3.7_x64_en-US.msi', 'MSI Installer', 'x64', 0],
    ] as const) {
      expect(parse(name)).toMatchObject({ type, architecture, platformIndex });
    }
  });

  it('maps the rclone-manager release files to their platforms', () => {
    for (const [name, type, architecture, platformIndex] of [
      ['rclone-manager-0.3.8-windows-x64-setup.exe', 'EXE Installer', 'x64', 0],
      ['rclone-manager-0.3.8-windows-arm64.msi', 'MSI Installer', 'ARM64', 0],
      ['rclone-manager-0.3.8-macos-arm64.dmg', 'DMG Installer', 'ARM64', 1],
      ['rclone-manager-0.3.8-macos-x64.app.tar.gz', 'macOS App Bundle', 'x64', 1],
      ['rclone-manager-0.3.8-linux-x64.AppImage', 'AppImage', 'x64', 2],
      ['rclone-manager-0.3.8-linux-arm64.deb', 'DEB Package', 'ARM64', 2],
      ['rclone-manager-0.3.8-linux-x64.rpm', 'RPM Package', 'x64', 2],
      ['rclone-manager-0.3.8-linux-arm64.pkg.tar.zst', 'Arch Package', 'ARM64', 2],
      ['rclone-manager-server-0.3.8-linux-x64.deb', 'DEB Package', 'x64', 2],
      ['rclone-manager-server-0.3.8-linux-arm64.rpm', 'RPM Package', 'ARM64', 2],
      ['rclone-manager-server-0.3.8-linux-x64.pkg.tar.zst', 'Arch Package', 'x64', 2],
      ['rclone-manager-server-0.3.9-linux-x86.deb', 'DEB Package', 'x86', 2],
      ['rclone-manager-server-0.3.9-linux-x86.rpm', 'RPM Package', 'x86', 2],
      ['rclone-manager-server-0.3.9-linux-x86.pkg.tar.zst', 'Arch Package', 'x86', 2],
      ['rclone-manager-server-0.3.9-linux-armv7.deb', 'DEB Package', 'ARMv7', 2],
      ['rclone-manager-server-0.3.9-linux-armv7.rpm', 'RPM Package', 'ARMv7', 2],
      ['rclone-manager-server-0.3.9-linux-armv7.pkg.tar.zst', 'Arch Package', 'ARMv7', 2],
      ['rclone-manager-server-0.3.9-linux-armv6.deb', 'DEB Package', 'ARMv6', 2],
      ['rclone-manager-server-0.3.9-linux-armv6.rpm', 'RPM Package', 'ARMv6', 2],
      ['rclone-manager-server-0.3.9-linux-armv6.pkg.tar.zst', 'Arch Package', 'ARMv6', 2],
      ['rclone-manager-server-0.3.8-windows-arm64-setup.exe', 'EXE Installer', 'ARM64', 0],
      ['rclone-manager-server-0.3.8-windows-x64.msi', 'MSI Installer', 'x64', 0],
    ] as const) {
      expect(parse(name)).toMatchObject({ type, architecture, platformIndex });
    }
  });
});

describe('Android APK downloads', () => {
  for (const separator of ['.', ' ', '-']) {
    for (const [abi, architecture] of [
      ['arm64-v8a', 'ARM64'],
      ['armeabi-v7a', 'ARMv7'],
      ['x86_64', 'x64'],
      ['x86', 'x86'],
    ]) {
      it(`maps ${abi} with "${separator}" separator to the Android card`, () => {
        const name = `RClone${separator}Manager_0.3.3_${abi}.apk`;
        expect(parse(name)).toEqual({
          name,
          displayName: `Android APK (${architecture})`,
          architecture,
          sizeBytes: 1048576,
          url: `https://example.com/${name}`,
          type: 'Android APK',
          platformIndex: 3,
        });
      });
    }
  }

  for (const [arch, architecture] of [
    ['aarch64', 'ARM64'],
    ['armv7', 'ARMv7'],
    ['x86_64', 'x64'],
    ['i686', 'x86'],
  ]) {
    it(`maps the android-${arch} APK of a release to the Android card`, () => {
      const name = `android-${arch}-0.3.7.apk`;
      expect(parse(name)).toEqual({
        name,
        displayName: `Android APK (${architecture})`,
        architecture,
        sizeBytes: 1048576,
        url: `https://example.com/${name}`,
        type: 'Android APK',
        platformIndex: 3,
      });
    });
  }

  for (const [arch, architecture] of [
    ['arm64', 'ARM64'],
    ['armv7', 'ARMv7'],
    ['x64', 'x64'],
    ['x86', 'x86'],
  ]) {
    it(`maps the rclone-manager android-${arch} APK to the Android card`, () => {
      expect(parse(`rclone-manager-0.3.8-android-${arch}.apk`)).toMatchObject({
        displayName: `Android APK (${architecture})`,
        architecture,
        type: 'Android APK',
        platformIndex: 3,
      });
    });
  }

  it('accepts prerelease versions of the android-<arch> APKs', () => {
    expect(parse('android-aarch64-0.3.8-beta.2.apk')?.architecture).toBe('ARM64');
    expect(parse('rclone-manager-0.4.0-beta.1-android-arm64.apk')?.architecture).toBe('ARM64');
  });

  it('accepts prerelease APK versions', () => {
    expect(parse('RClone.Manager_0.4.0-beta.1_arm64-v8a.apk')?.architecture).toBe('ARM64');
    expect(parse('RClone Manager_0.4.0-beta.1_arm64-v8a.apk')?.architecture).toBe('ARM64');
  });

  for (const name of [
    'RClone Manager_0.3.3_arm64-v8a.apk.sig',
    'RClone Manager_0.3.3_arm64-v8a.apk.sha256',
    'RClone Manager_0.3.3_mips.apk',
    'RClone Manager_invalid_arm64-v8a.apk',
    'RClone Manager_0.3.3_arm64-v8a.aab',
    'unrelated.apk',
    'android-mips-0.3.7.apk',
    'android-aarch64-invalid.apk',
    'android-aarch64-0.3.7.apk.sig',
    'rclone-manager-0.3.8-android-aarch64.apk',
    'rclone-manager-0.3.8-android-mips.apk',
    'rclone-manager-invalid-android-arm64.apk',
  ]) {
    it(`rejects unsupported APK asset ${name}`, () => {
      expect(parse(name)).toBeNull();
    });
  }
});

function releaseWith(assets: string[]): GitHubRelease {
  return {
    tag_name: 'v1.0.0',
    name: 'RClone Manager v1.0.0',
    published_at: '2026-01-01T00:00:00Z',
    assets: assets.map((name) => ({
      name,
      size: 1024 * 1024,
      browser_download_url: `https://example.com/${name}`,
    })),
    body: '',
    prerelease: false,
    html_url: 'https://example.com/release',
  };
}

describe('buildDownloadPlatforms', () => {
  it('maps release assets to their desktop platforms', () => {
    const platforms = buildDownloadPlatforms(
      [
        releaseWith([
          'rclone-manager_1.0.0_x64-setup.exe',
          'rclone-manager_1.0.0_amd64.deb',
          'rclone-manager_1.0.0_aarch64.dmg',
        ]),
      ],
      'desktop',
    );

    const windows = platforms.find((platform) => platform.name === 'Windows');
    const linux = platforms.find((platform) => platform.name === 'Linux');
    const macos = platforms.find((platform) => platform.name === 'macOS');

    expect(windows?.downloads[0]).toMatchObject({ type: 'EXE Installer', architecture: 'x64' });
    expect(linux?.downloads[0]).toMatchObject({ type: 'DEB Package', architecture: 'x64' });
    expect(macos?.downloads[0]).toMatchObject({ type: 'DMG Installer', architecture: 'ARM64' });
  });

  it('falls back to an older release for Android APKs', () => {
    const platforms = buildDownloadPlatforms(
      [
        releaseWith(['rclone-manager_1.0.0_x64-setup.exe']),
        releaseWith(['android-aarch64-1.0.0.apk']),
      ],
      'desktop',
    );

    const android = platforms.find((platform) => platform.name === 'Android');
    expect(android?.downloads[0]).toMatchObject({ type: 'Android APK', architecture: 'ARM64' });
  });

  it('links to GitHub when no APK exists', () => {
    const platforms = buildDownloadPlatforms(
      [releaseWith(['rclone-manager_1.0.0_x64-setup.exe'])],
      'desktop',
    );

    const android = platforms.find((platform) => platform.name === 'Android');
    expect(android?.downloads[0]).toMatchObject({
      type: 'Android APK',
      url: 'https://github.com/Zarestia-Dev/rclone-manager/releases',
    });
  });

  it('keeps package managers and drops empty platforms in server mode', () => {
    const platforms = buildDownloadPlatforms(
      [releaseWith(['server-linux-x86_64-1.0.0.zip'])],
      'server',
    );

    expect(platforms.map((platform) => platform.name)).toEqual([
      'Windows (Server)',
      'Linux (Server)',
    ]);
    expect(platforms[0].downloads).toHaveLength(0);
    expect(platforms[0].packageManagers?.[0].name).toBe('Windows Setup Guide');
    expect(platforms[1].downloads[0].type).toBe('Server Archive');
  });

  it('returns only package-manager platforms when there are no releases', () => {
    const platforms = buildDownloadPlatforms([], 'desktop');

    expect(platforms.every((platform) => (platform.packageManagers?.length ?? 0) > 0)).toBe(true);
  });

  it('sorts downloads by the configured type order', () => {
    const download = (name: string, type: string, architecture = 'x64'): DownloadOption => ({
      name,
      architecture,
      sizeBytes: 1048576,
      url: `https://example.com/${name}`,
      type,
    });

    const options = [
      download('app.deb', 'DEB Package'),
      download('app.apk', 'Android APK', 'ARM64'),
      download('app.exe', 'EXE Installer'),
    ];

    expect([...options].sort(compareDownloadOptions).map((option) => option.type)).toEqual([
      'Android APK',
      'EXE Installer',
      'DEB Package',
    ]);
  });
});
