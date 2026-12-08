import { TestBed } from '@angular/core/testing';
import { Consent } from './consent';

function clearCookie(): void {
  document.cookie = 'temovida_consent=; Max-Age=0; Path=/';
}

describe('Consent', () => {
  beforeEach(clearCookie);
  afterEach(clearCookie);

  it('is undecided and shows the banner on a first visit', () => {
    const consent = TestBed.inject(Consent);
    expect(consent.google()).toBeNull();
    expect(consent.bannerOpen()).toBeTrue();
  });

  it('stores the choice in a cookie and closes the banner', () => {
    const consent = TestBed.inject(Consent);
    consent.decide(true);
    expect(consent.google()).toBeTrue();
    expect(consent.bannerOpen()).toBeFalse();
    expect(document.cookie).toContain('temovida_consent=granted');
  });

  it('restores a refusal on the next visit without asking again', () => {
    document.cookie = 'temovida_consent=denied; Path=/';
    const consent = TestBed.inject(Consent);
    expect(consent.google()).toBeFalse();
    expect(consent.bannerOpen()).toBeFalse();
  });
});
