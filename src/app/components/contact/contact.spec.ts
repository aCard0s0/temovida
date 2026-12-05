import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { whatsappUrl } from '../../core/content';
import { Contact } from './contact';

describe('Contact', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Contact],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  function form() {
    const fixture = TestBed.createComponent(Contact);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).match(() => true);
    // `form` is protected: reach it the way the template does.
    return (fixture.componentInstance as unknown as { form: Contact['form'] }).form;
  }

  it('is invalid until the required fields and the consent are given', () => {
    const f = form();
    expect(f.valid).toBeFalse();

    f.patchValue({ name: 'Maria Silva', email: 'maria@example.com', message: 'Gostaria de marcar uma consulta.' });
    expect(f.valid).withContext('consent still missing').toBeFalse();

    f.controls.consent.setValue(true);
    expect(f.valid).toBeTrue();
  });

  it('rejects malformed email and phone', () => {
    const f = form();
    f.patchValue({ email: 'not-an-email', phone: 'abc' });
    expect(f.controls.email.valid).toBeFalse();
    expect(f.controls.phone.valid).toBeFalse();

    f.patchValue({ phone: '+351 912 345 678' });
    expect(f.controls.phone.valid).toBeTrue();
  });
});

describe('whatsappUrl', () => {
  it('strips formatting from the number and encodes the message', () => {
    expect(whatsappUrl('+351 912 345 678', 'Olá, bom dia')).toBe('https://wa.me/351912345678?text=Ol%C3%A1%2C%20bom%20dia');
  });
});
