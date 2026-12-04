import { DOCUMENT, DestroyRef, Service, inject } from '@angular/core';
import { GithubService } from '../shared/github/github.service';
import { DocsService } from '../docs/docs.service';
import { DocsSearchService } from '../docs/docs-search.service';

/**
 * Development-only helpers exposed through a right-click menu. The menu is
 * registered by `app.config.ts` only when `environment.production` is false.
 */
@Service()
export class DebugService {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly githubService = inject(GithubService);
  private readonly docsService = inject(DocsService);
  private readonly docsSearchService = inject(DocsSearchService);
  private contextMenu: HTMLElement | null = null;

  constructor() {
    this.setupContextMenu();
  }

  private setupContextMenu(): void {
    const onContextMenu = (event: MouseEvent): void => {
      event.preventDefault();
      this.createContextMenu(event.clientX, event.clientY);
    };

    const onClick = (event: MouseEvent): void => {
      if (this.contextMenu && event.target instanceof Node && this.contextMenu.contains(event.target)) {
        return;
      }
      this.closeMenu();
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') this.closeMenu();
    };

    this.document.addEventListener('contextmenu', onContextMenu);
    this.document.addEventListener('click', onClick);
    this.document.addEventListener('keydown', onKeyDown);

    this.destroyRef.onDestroy(() => {
      this.document.removeEventListener('contextmenu', onContextMenu);
      this.document.removeEventListener('click', onClick);
      this.document.removeEventListener('keydown', onKeyDown);
      this.closeMenu();
    });
  }

  private createContextMenu(x: number, y: number): void {
    this.closeMenu();

    this.contextMenu = this.document.createElement('div');
    this.contextMenu.className = 'material-context-menu';
    this.contextMenu.style.cssText = `
      position: fixed;
      left: ${x}px;
      top: ${y}px;
      z-index: 99999;
    `;

    const menuItems = [
      { label: 'Refresh UI', action: (): void => this.refreshUI() },
      { label: 'Clear Cache & Reset', action: (): void => this.clearCache() },
    ];

    for (const item of menuItems) {
      const menuItem = this.document.createElement('button');
      menuItem.className = 'menu-item';
      menuItem.innerHTML = `<span>${item.label}</span>`;
      menuItem.onclick = (): void => {
        item.action();
        this.closeMenu();
      };
      this.contextMenu.appendChild(menuItem);
    }

    this.document.body.appendChild(this.contextMenu);

    const rect = this.contextMenu.getBoundingClientRect();
    if (rect.right > window.innerWidth) {
      this.contextMenu.style.left = `${x - rect.width}px`;
    }
    if (rect.bottom > window.innerHeight) {
      this.contextMenu.style.top = `${y - rect.height}px`;
    }
  }

  private closeMenu(): void {
    this.contextMenu?.remove();
    this.contextMenu = null;
  }

  private refreshUI(): void {
    sessionStorage.clear();
    window.location.reload();
  }

  private clearCache(): void {
    const feedback = this.document.createElement('div');
    feedback.textContent = 'Clearing cache...';
    feedback.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: var(--primary-color, #1976d2);
      color: white;
      padding: 16px 32px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      z-index: 99999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      animation: fadeIn 0.2s ease-out;
      pointer-events: none;
    `;
    this.document.body.appendChild(feedback);

    const feedbackCleanup = this.destroyRef.onDestroy(() => feedback.remove());

    sessionStorage.clear();
    localStorage.clear();

    const cookies = this.document.cookie.split(';');
    for (const cookie of cookies) {
      const eqPos = cookie.indexOf('=');
      const name = eqPos > -1 ? cookie.substring(0, eqPos) : cookie;
      this.document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    }

    if ('caches' in window) {
      void caches.keys().then((names) => {
        for (const name of names) void caches.delete(name);
      });
    }

    this.githubService.clearMemoryCache();
    this.docsService.clearMemoryCache();
    this.docsSearchService.clearMemoryCache();

    setTimeout(() => {
      feedback.textContent = 'Cache cleared!';
      setTimeout(() => {
        feedback.style.animation = 'fadeOut 0.2s ease-out forwards';
        setTimeout(() => {
          feedback.remove();
          feedbackCleanup();
        }, 300);
      }, 1000);
    }, 500);
  }
}
