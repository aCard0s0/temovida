import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';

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

  /** `true` accepted, `false` refused, `null` not decided yet. */
  readonly google = signal<boolean | null>(this.read());
  /** Whether the cookie banner is showing; set it to `true` to let the visitor change the choice. */
  readonly bannerOpen = signal(this.google() === null);

  decide(google: boolean): void {
    this.google.set(google);
    this.bannerOpen.set(false);
    const secure = this.document.location.protocol === 'https:' ? '; Secure' : '';
    this.document.cookie = `${COOKIE}=${google ? 'granted' : 'denied'}; Max-Age=${MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
  }

  private read(): boolean | null {
    const value = this.document.cookie
      .split('; ')
      .find((entry) => entry.startsWith(`${COOKIE}=`))
      ?.slice(COOKIE.length + 1);
    return value === 'granted' ? true : value === 'denied' ? false : null;
  }
}
