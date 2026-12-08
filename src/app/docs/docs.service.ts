import { Observable, shareReplay } from 'rxjs';
import { Service, inject, signal } from '@angular/core';
import { WikiService } from './wiki.service';
import { parseSidebar } from './docs-sidebar';
import assets from './docs-assets.json';

const navigation = parseSidebar(assets.sidebar);

@Service()
export class DocsService {
  private readonly wiki = inject(WikiService);

  readonly docSections = signal(navigation.sections);
  readonly quickLinks = signal(navigation.quickLinks);
  private readonly pages = new Map<string, Observable<string>>();

  fetchPage(path: string): Observable<string> {
    let page = this.pages.get(path);
    if (!page) {
      page = this.wiki.fetchPage(path).pipe(shareReplay({ bufferSize: 1, refCount: true }));
      this.pages.set(path, page);
    }
    return page;
  }

  clearMemoryCache(): void {
    this.pages.clear();
  }
}
