export interface GithubIssue {
  title: string;
  html_url: string;
  number: number;
  labels: {
    name: string;
  }[];
  updated_at: string;
  pull_request?: { url: string };
}

export interface Contributor {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}

export interface GitHubRelease {
  tag_name: string;
  name: string | null;
  published_at: string | null;
  assets: GitHubAsset[];
  body: string | null;
  prerelease: boolean;
  html_url: string;
}

export interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

export function isGithubIssue(value: unknown): value is GithubIssue {
  return isRecord(value) &&
    typeof value['title'] === 'string' &&
    typeof value['html_url'] === 'string' &&
    typeof value['number'] === 'number' &&
    isDate(value['updated_at']) &&
    Array.isArray(value['labels']) &&
    value['labels'].every((label: unknown) => isRecord(label) && typeof label['name'] === 'string') &&
    (value['pull_request'] === undefined ||
      (isRecord(value['pull_request']) && typeof value['pull_request']['url'] === 'string'));
}

export function isContributor(value: unknown): value is Contributor {
  return isRecord(value) &&
    typeof value['login'] === 'string' &&
    typeof value['avatar_url'] === 'string' &&
    typeof value['html_url'] === 'string' &&
    typeof value['contributions'] === 'number';
}

export function isGitHubRelease(value: unknown): value is GitHubRelease {
  return isRecord(value) &&
    typeof value['tag_name'] === 'string' &&
    (value['name'] === null || typeof value['name'] === 'string') &&
    (value['published_at'] === null || isDate(value['published_at'])) &&
    (value['body'] === null || typeof value['body'] === 'string') &&
    typeof value['prerelease'] === 'boolean' &&
    typeof value['html_url'] === 'string' &&
    Array.isArray(value['assets']) &&
    value['assets'].every((asset: unknown) => isRecord(asset) &&
      typeof asset['name'] === 'string' &&
      typeof asset['size'] === 'number' &&
      typeof asset['browser_download_url'] === 'string');
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
