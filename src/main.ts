import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { initializeTheme } from './app/core/theme';

// Apply the persisted theme before Angular renders to avoid a light/dark flash.
initializeTheme();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
