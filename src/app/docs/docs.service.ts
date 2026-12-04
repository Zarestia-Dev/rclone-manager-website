import { Observable, map, shareReplay } from 'rxjs';
import { Service, inject, signal } from '@angular/core';
import { WikiService } from './wiki.service';
import { DocItem, DocSection } from './docs.models';
import { SidebarContent, parseSidebar } from './docs-sidebar';

@Service()
export class DocsService {
  private readonly wiki = inject(WikiService);

  readonly docSections = signal<DocSection[]>([]);
  readonly quickLinks = signal<DocItem[]>([]);

  private summary$?: Observable<SidebarContent>;

  loadSummary(): Observable<SidebarContent> {
    this.summary$ ??= this.wiki.fetchSidebar().pipe(
      map((content) => parseSidebar(content)),
      shareReplay(1),
    );
    return this.summary$;
  }

  fetchPage(path: string): Observable<string> {
    return this.wiki.fetchPage(path);
  }

  clearMemoryCache(): void {
    this.summary$ = undefined;
  }
}
