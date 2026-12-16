import { Route, Routes } from '@angular/router';
import { LANGUAGES } from './core/lang';

const home = () => import('./pages/home/home').then((m) => m.Home);
const areaPage = () => import('./pages/area-page/area-page').then((m) => m.AreaPage);
const legalPage = () => import('./pages/legal-page/legal-page').then((m) => m.LegalPage);

/**
 * Every page exists once per language, at the paths listed in `LANGUAGES` (`/` and `/en`, ...).
 * `data.page` is the key of the page's title and description in `ui.json`; those of the
 * clinical areas are in `clinical-areas.json` (see `Seo`).
 */
const pages = Object.values(LANGUAGES).flatMap((language): Route[] => [
  { path: language.home, pathMatch: 'full', data: { page: 'home' }, loadComponent: home },
  { path: `${language.areas}/:area`, data: { page: 'area' }, loadComponent: areaPage },
  ...Object.entries(language.pages).map(([page, path]): Route => ({ path, data: { page }, loadComponent: legalPage })),
]);

export const routes: Routes = [
  ...pages,
  { path: 'home', redirectTo: '' },
  {
    path: '**',
    data: { page: 'notFound' },
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
