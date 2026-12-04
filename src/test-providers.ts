import { EnvironmentProviders, Provider, provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

/**
 * Providers applied to every TestBed instance. Keep this list limited to
 * environment concerns that are identical for all tests; individual specs
 * still configure their own routers, overrides and mocks.
 */
const testProviders: (Provider | EnvironmentProviders)[] = [
  provideZonelessChangeDetection(),
  provideHttpClient(),
  provideHttpClientTesting(),
];

export default testProviders;
