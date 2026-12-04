import { PLATFORM_ID, Service, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

const MOBILE_BREAKPOINT = '(max-width: 860px)';
const WIDE_BREAKPOINT = '(min-width: 1281px)';

/** Reactive viewport state shared by the navbar, docs sidebar and TOC. */
@Service()
export class ViewportService {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Matches the SCSS `$mobile-breakpoint`. */
  readonly isMobile = toSignal(
    this.breakpointObserver.observe(MOBILE_BREAKPOINT).pipe(map((result) => result.matches)),
    { initialValue: this.isBrowser && window.innerWidth <= 860 },
  );

  /** Matches the SCSS `$wide-breakpoint` used by the docs table of contents. */
  readonly isWide = toSignal(
    this.breakpointObserver.observe(WIDE_BREAKPOINT).pipe(map((result) => result.matches)),
    { initialValue: this.isBrowser && window.innerWidth > 1280 },
  );
}
