import { Location } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

export type Language = 'pt' | 'en';

/** Pages other than the home page; the key is also the route's `data.page`. */
export type PageKey = 'privacy' | 'cookies' | 'terms';

interface LanguageConfig {
  /** BCP 47 tag, used for `<html lang>`, number formatting and the Google services. */
  locale: string;
  ogLocale: string;
  /** Folder of the translated files inside `db/`; empty for the default language. */
  folder: string;
  /** Route paths, without the leading slash. */
  home: string;
  pages: Record<PageKey, string>;
}

/** Portuguese is the default language and lives at the root; English lives under `/en`. */
export const LANGUAGES: Record<Language, LanguageConfig> = {
  pt: {
    locale: 'pt-PT',
    ogLocale: 'pt_PT',
    folder: '',
    home: '',
    pages: { privacy: 'politica-de-privacidade', cookies: 'politica-de-cookies', terms: 'aviso-legal' },
  },
  en: {
    locale: 'en',
    ogLocale: 'en_GB',
    folder: 'en/',
    home: 'en',
    pages: { privacy: 'en/privacy-policy', cookies: 'en/cookie-policy', terms: 'en/legal-notice' },
  },
};

export function languageOf(url: string): Language {
  return /^\/en(?:[/?#]|$)/.test(url) ? 'en' : 'pt';
}

/** Router links of the site's pages in one language. */
function linksOf(language: Language): { home: string } & Record<PageKey, string> {
  const { home, pages } = LANGUAGES[language];
  return {
    home: `/${home}`,
    privacy: `/${pages.privacy}`,
    cookies: `/${pages.cookies}`,
    terms: `/${pages.terms}`,
  };
}

/** The language of the page being shown, which is decided by its URL. */
@Injectable({ providedIn: 'root' })
export class Lang {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly current = signal<Language>(languageOf(inject(Location).path()));
  /** `data.page` of the route being shown. */
  readonly page = signal<string | undefined>(undefined);

  readonly other = computed<Language>(() => (this.current() === 'pt' ? 'en' : 'pt'));
  readonly config = computed(() => LANGUAGES[this.current()]);
  /** Router links in the current language. */
  readonly links = computed(() => linksOf(this.current()));

  /** Router link of the current page in each language; `null` when the page is not a translatable one (404). */
  readonly alternates = computed<Record<Language, string> | null>(() => {
    const page = this.page();
    const link = (language: Language) => (linksOf(language) as Record<string, string | undefined>)[page ?? ''];
    const pt = link('pt');
    const en = link('en');
    return pt && en ? { pt, en } : null;
  });

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e) => {
      let route = this.route;
      while (route.firstChild) {
        route = route.firstChild;
      }
      this.current.set(languageOf(e.urlAfterRedirects));
      this.page.set(route.snapshot.data['page']);
    });
  }
}
