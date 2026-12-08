export interface DocItem {
  title: string;
  description?: string;
  url?: string;
  assetPath?: string;
  isExternal?: boolean;
  icon?: string;
}

export interface DocSection {
  title: string;
  icon: string;
  description: string;
  items: DocItem[];
}

export interface SearchHit {
  item: DocItem;
  sectionTitle: string;
  snippet: readonly { text: string; match: boolean }[];
  matchType: 'title' | 'content' | 'description';
}
