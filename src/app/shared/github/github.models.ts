export interface GithubIssue {
  title: string;
  html_url: string;
  number: number;
  user: {
    login: string;
    avatar_url: string;
  };
  labels: {
    name: string;
    color: string;
  }[];
  updated_at: string;
}

export interface Contributor {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}

export interface GitHubRelease {
  tag_name: string;
  name: string;
  published_at: string;
  assets: GitHubAsset[];
  body: string;
  prerelease: boolean;
  html_url: string;
}

export interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}
