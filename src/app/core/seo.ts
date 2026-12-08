import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { Content } from './content';

/** Keeps the per-page title, meta description, canonical URL and structured data in sync. */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly content = inject(Content);

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => this.updatePage());

    effect(() => {
      if (this.content.ui() && this.content.site() && this.content.contact()) {
        this.updatePage();
        this.writeStructuredData();
      }
    });
  }

  private updatePage(): void {
    let route = this.route;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const site = this.content.site();
    const pages: Record<string, { title: string; description?: string }> | undefined = this.content.ui()?.pages;
    const page = pages?.[route.snapshot.data['page']];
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
