import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { areaLink, Content } from './content';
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
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.updatePage();
      this.writeStructuredData();
    });

    effect(() => {
      const { locale, ogLocale } = this.lang.config();
      this.document.documentElement.lang = locale;
      this.meta.updateTag({ property: 'og:locale', content: ogLocale });
    });

    effect(() => {
      if (this.content.ui() && this.content.site() && this.content.contact() && this.content.legal()) {
        this.updatePage();
        this.writeStructuredData();
      }
    });
  }

  private updatePage(): void {
    const site = this.content.site();
    const pages: Record<string, { title: string; description?: string }> | undefined = this.content.ui()?.pages;
    const area = this.content.area();
    // An address under `/areas/` that is not one of the areas shows the "not found" page.
    const unknownArea = this.lang.page() === 'area' && !area && this.content.areas().length > 0;
    const key = unknownArea ? 'notFound' : (this.lang.page() ?? '');
    const page = area?.page ?? pages?.[key];
    if (page) {
      this.title.setTitle(page.title);
    }
    const description = page?.description ?? site?.description;
    if (description) {
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:description', content: description });
    }
    this.meta.updateTag({ property: 'og:title', content: this.document.title });
    if (key === 'notFound') {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
    } else {
      this.meta.removeTag('name="robots"');
    }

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
    const alternates = this.content.alternates();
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
    const legal = this.content.legal();
    if (!site || !contact || !legal) {
      return;
    }
    const business = {
      '@type': ['MedicalBusiness', 'Physiotherapy'],
      '@id': `${site.url}/#temovida`,
      name: site.name,
      legalName: legal.companyName,
      taxID: legal.nipc,
      description: site.description,
      url: site.url,
      logo: `${site.url}/assets/media/temovida-menu-logo.png`,
      image: `${site.url}/${site.hero.image.src}`,
      telephone: contact.phone,
      email: contact.email,
      address: { '@type': 'PostalAddress', ...contact.postalAddress },
      openingHours: [`Mo-Fr ${contact.hours.weekdays.replace(/\s/g, '')}`, `Sa ${contact.hours.saturday.replace(/\s/g, '')}`],
      sameAs: this.content.social().map((link) => link.url),
      makesOffer: this.content.areas().map((area) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: area.title,
          description: area.description,
          ...(area.page && { url: site.url + areaLink(area, this.lang.current()) }),
        },
      })),
    };
    const data = { '@context': 'https://schema.org', '@graph': [business, ...this.areaData(site.url, business['@id'])] };
    let script = this.document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }

  /** The service and the breadcrumb of a clinical area page; nothing on the other pages. */
  private areaData(siteUrl: string, businessId: string): object[] {
    const area = this.content.area();
    const ui = this.content.ui();
    if (!area || !ui) {
      return [];
    }
    const home = siteUrl + this.lang.links().home;
    const url = siteUrl + areaLink(area, this.lang.current());
    const crumbs: [string, string][] = [
      [ui.legalPage.home, home],
      [ui.areas.title, `${home}#areas`],
      [area.title, url],
    ];
    return [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: area.title,
        serviceType: area.title,
        description: area.page?.description,
        url,
        image: `${siteUrl}/${(area.photo ?? area.image).src}`,
        provider: { '@id': businessId },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
      },
    ];
  }
}
