import { Routes } from '@angular/router';

const legalPage = () => import('./pages/legal-page/legal-page').then((m) => m.LegalPage);

/** `data.page` is the key of the page's title and description in `db/ui.json` (see `Seo`). */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    data: { page: 'home' },
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  { path: 'home', redirectTo: '' },
  {
    path: 'politica-de-privacidade',
    data: { page: 'privacy' },
    loadComponent: legalPage,
  },
  {
    path: 'politica-de-cookies',
    data: { page: 'cookies' },
    loadComponent: legalPage,
  },
  {
    path: 'aviso-legal',
    data: { page: 'terms' },
    loadComponent: legalPage,
  },
  {
    path: '**',
    data: { page: 'notFound' },
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
