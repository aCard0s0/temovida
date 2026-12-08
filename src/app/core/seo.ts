import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { Content } from './content';
import { Lang, Language } from './lang';

/** Keeps the per-page title, meta description, language, canonical and alternate URLs and structured data in sync. */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly router = inject(Router);
  private readonly content = inject(Content);
  private readonly lang = inject(Lang);

  constructor() {
    // `Lang` listens to the same event and was created first, so its page is already up to date here.
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => this.updatePage());

    effect(() => {
      const { locale, ogLocale } = this.lang.config();
      this.document.documentElement.lang = locale;
      this.meta.updateTag({ property: 'og:locale', content: ogLocale });
    });

    effect(() => {
      if (this.content.ui() && this.content.site() && this.content.contact()) {
        this.updatePage();
        this.writeStructuredData();
      }
    });
  }

  private updatePage(): void {
    const site = this.content.site();
    const pages: Record<string, { title: string; description?: string }> | undefined = this.content.ui()?.pages;
    const page = pages?.[this.lang.page() ?? ''];
    if (page) {
      this.title.setTitle(page.title);
    }
    const description = page?.description ?? site?.description;
    if (description) {
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:description', content: description });
    }
    this.meta.updateTag({ property: 'og:title', content: this.document.title });

    if (site) {
      const path = this.router.url.split(/[?#]/)[0];
      const url = site.url + (path === '/' ? '/' : path);
      this.meta.updateTag({ property: 'og:url', content: url });
      let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = this.document.createElement('link');
        link.rel = 'canonical';
        this.document.head.appendChild(link);
      }
      link.href = url;
      this.writeAlternates(site.url);
    }
  }

  /** `hreflang` links that tell search engines where the same page is in each language. */
  private writeAlternates(siteUrl: string): void {
    this.document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    const alternates = this.lang.alternates();
    if (!alternates) {
      return;
    }
    const entries: [string, string][] = [
      ...(Object.keys(alternates) as Language[]).map((language): [string, string] => [language, alternates[language]]),
      ['x-default', alternates.pt],
    ];
    for (const [hreflang, path] of entries) {
      const link = this.document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = hreflang;
      link.href = siteUrl + path;
      this.document.head.appendChild(link);
    }
  }

  private writeStructuredData(): void {
    const site = this.content.site();
    const contact = this.content.contact();
    if (!site || !contact) {
      return;
    }
    const data = {
      '@context': 'https://schema.org',
      '@type': 'MedicalBusiness',
      name: site.name,
      description: site.description,
      url: site.url,
      image: `${site.url}/${site.hero.image.src}`,
      telephone: contact.phone,
      email: contact.email,
      address: { '@type': 'PostalAddress', streetAddress: contact.address, addressCountry: 'PT' },
      openingHours: [`Mo-Fr ${contact.hours.weekdays.replace(/\s/g, '')}`, `Sa ${contact.hours.saturday.replace(/\s/g, '')}`],
    };
    let script = this.document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }
}
