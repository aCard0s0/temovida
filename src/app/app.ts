import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CookieBanner } from './components/cookie-banner/cookie-banner';
import { SiteFooter } from './components/site-footer/site-footer';
import { SiteHeader } from './components/site-header/site-header';
import { WhatsappFloat } from './components/whatsapp-float/whatsapp-float';
import { Content } from './core/content';
import { Seo } from './core/seo';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CookieBanner, SiteHeader, SiteFooter, WhatsappFloat],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly t = inject(Content).ui;

  constructor() {
    inject(Seo);
    // Keep anchor targets clear of the sticky header.
    inject(ViewportScroller).setOffset([0, 72]);
  }

  protected focusMain(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
    main.scrollIntoView();
  }
}
