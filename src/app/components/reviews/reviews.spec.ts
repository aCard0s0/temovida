import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import ui from '../../../../db/pt/ui.json';
import { Consent } from '../../core/consent';
import { GooglePlace, Reviews } from './reviews';

const PLACE: GooglePlace = {
  rating: 4.8,
  userRatingCount: 12,
  googleMapsUri: 'https://maps.google.com/?cid=1',
  reviews: [
    {
      name: 'places/abc/reviews/1',
      rating: 5,
      relativePublishTimeDescription: 'há uma semana',
      text: { text: 'Excelente acompanhamento.' },
      authorAttribution: { displayName: 'Maria Silva', uri: 'https://www.google.com/maps/contrib/1' },
    },
    {
      name: 'places/abc/reviews/2',
      rating: 4,
      relativePublishTimeDescription: 'há um mês',
      authorAttribution: { displayName: 'Sem texto', uri: 'https://www.google.com/maps/contrib/2' },
    },
  ],
};

describe('Reviews', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<Reviews>;
  let el: HTMLElement;

  async function setup(google: { apiKey: string | null; placeId: string | null }, consent: boolean | null) {
    TestBed.configureTestingModule({
      imports: [Reviews],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    TestBed.inject(Consent).google.set(consent);
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Reviews);
    el = fixture.nativeElement;
    fixture.detectChanges();
    http.expectOne('db/contact-info.json').flush({ google });
    http.expectOne('db/pt/ui.json').flush(ui);
    // `Content` loads every db file; settle the ones this component does not use.
    http.match((r) => r.url.startsWith('db/')).forEach((r) => r.flush(null));
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('renders nothing until a key and a Place ID are configured', async () => {
    await setup({ apiKey: null, placeId: null }, true);
    expect(el.querySelector('section')).toBeNull();
    http.verify();
  });

  it('does not contact Google before consent', async () => {
    await setup({ apiKey: 'key', placeId: 'abc' }, null);
    http.verify();
    expect(el.textContent).toContain('Aceitar e mostrar avaliações');
  });

  it('shows the rating and the reviews that have text once consent is given', async () => {
    await setup({ apiKey: 'key', placeId: 'abc' }, true);
    const request = http.expectOne((r) => r.url === 'https://places.googleapis.com/v1/places/abc');
    expect(request.request.params.get('key')).toBe('key');
    request.flush(PLACE);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.querySelector('.rating-number')?.textContent).toBe('4,8');
    expect(el.textContent).toContain('12 avaliações no Google');
    expect(el.querySelectorAll('article').length).toBe(1);
    expect(el.textContent).toContain('Maria Silva');
  });

  it('falls back to the Google links when the request fails', async () => {
    await setup({ apiKey: 'key', placeId: 'abc' }, true);
    http.expectOne((r) => r.url.startsWith('https://places.googleapis.com/')).flush('denied', { status: 403, statusText: 'Forbidden' });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.querySelector('article')).toBeNull();
    expect(el.querySelector<HTMLAnchorElement>('a.btn-primary')?.href).toContain('writereview?placeid=abc');
  });
});
