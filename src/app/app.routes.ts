import { Routes } from '@angular/router';

const legalPage = () => import('./pages/legal-page/legal-page').then((m) => m.LegalPage);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Temovida — Fisioterapia e bem-estar em Barroselas',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  { path: 'home', redirectTo: '' },
  {
    path: 'politica-de-privacidade',
    title: 'Política de Privacidade — Temovida',
    data: { page: 'privacy', description: 'Como a Temovida recolhe, utiliza e protege os seus dados pessoais.' },
    loadComponent: legalPage,
  },
  {
    path: 'politica-de-cookies',
    title: 'Política de Cookies — Temovida',
    data: { page: 'cookies', description: 'Que cookies e serviços de terceiros são utilizados no sítio da Temovida.' },
    loadComponent: legalPage,
  },
  {
    path: 'aviso-legal',
    title: 'Aviso Legal e Termos de Utilização — Temovida',
    data: { page: 'terms', description: 'Identificação do prestador, termos de utilização e resolução de litígios.' },
    loadComponent: legalPage,
  },
  {
    path: '**',
    title: 'Página não encontrada — Temovida',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
