import { RCLONE_MANAGER_REPO } from './github/repos';

export interface NavLink {
  label: string;
  /** Router path. Use '' for the home route. */
  path: string;
  icon?: string;
}

/** In-app navigation links rendered in the navbar and footer. Map to Router paths. */
export const NAV_LINKS: NavLink[] = [
  { label: 'Home', path: '', icon: 'home' },
  { label: 'Docs', path: 'docs', icon: 'menu_book' },
  { label: 'Downloads', path: 'downloads', icon: 'download' },
  { label: 'Roadmap', path: 'roadmap', icon: 'map' },
  { label: 'Community', path: 'community', icon: 'groups' },
];

const PROJECT_URL = `https://github.com/${RCLONE_MANAGER_REPO}`;

export const PROJECT_LINKS = [
  { label: 'GitHub', url: PROJECT_URL },
  { label: 'Discussions', url: `${PROJECT_URL}/discussions` },
  { label: 'Report issue', url: `${PROJECT_URL}/issues/new/choose` },
];
