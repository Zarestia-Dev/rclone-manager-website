/**
 * jsdom does not implement `matchMedia`, which Angular Material's
 * BreakpointObserver and the theme service rely on. Provide a minimal stub so
 * component tests can render the real layout components.
 */
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
});
