import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home').then((m) => m.Home),
    title: 'RClone Manager',
  },
  { path: 'architecture', redirectTo: 'docs/architecture', pathMatch: 'full' },
  {
    path: 'docs',
    loadComponent: () => import('./docs/docs').then((m) => m.Docs),
    title: 'Docs · RClone Manager',
  },
  {
    path: 'docs/:slug',
    loadComponent: () => import('./docs/docs').then((m) => m.Docs),
    title: 'Docs · RClone Manager',
  },
  {
    path: 'downloads',
    loadComponent: () => import('./downloads/downloads').then((m) => m.Downloads),
    title: 'Downloads · RClone Manager',
  },
  {
    path: 'roadmap',
    loadComponent: () => import('./roadmap/roadmap-page').then((m) => m.RoadmapPage),
    title: 'Roadmap · RClone Manager',
  },
  {
    path: 'community',
    loadComponent: () => import('./community/community').then((m) => m.Community),
    title: 'Community · RClone Manager',
  },
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found').then((m) => m.NotFound),
    title: 'Page Not Found · RClone Manager',
  },
];
