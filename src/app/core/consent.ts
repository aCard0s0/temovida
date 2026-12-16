import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

const COOKIE = 'temovida_consent';
/** The choice is asked again after six months. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 182;

/**
 * Visitor's choice about third-party Google content (the Google Maps embed and
 * the Google reviews). It is kept in a first-party, strictly necessary cookie.
 */
@Injectable({ providedIn: 'root' })
export class Consent {
  private readonly document = inject(DOCUMENT);
  private readonly inBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** `true` accepted, `false` refused, `null` not decided yet. */
  readonly google = signal<boolean | null>(this.read());
  /**
   * Whether the cookie banner is showing; set it to `true` to let the visitor change the choice.
   * Left out of the prerendered pages, where the choice is not known.
   */
  readonly bannerOpen = signal(this.inBrowser && this.google() === null);

  decide(google: boolean): void {
    this.google.set(google);
    this.bannerOpen.set(false);
    const secure = this.document.location.protocol === 'https:' ? '; Secure' : '';
    this.document.cookie = `${COOKIE}=${google ? 'granted' : 'denied'}; Max-Age=${MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
  }

  private read(): boolean | null {
    if (!this.inBrowser) {
      return null;
    }
    const value = this.document.cookie
      .split('; ')
      .find((entry) => entry.startsWith(`${COOKIE}=`))
      ?.slice(COOKIE.length + 1);
    return value === 'granted' ? true : value === 'denied' ? false : null;
  }
}
