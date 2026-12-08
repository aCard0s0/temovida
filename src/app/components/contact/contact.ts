import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Consent } from '../../core/consent';
import { Content, UiState } from '../../core/content';
import { Lang } from '../../core/lang';
import { Reveal } from '../../core/reveal';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, RouterLink, Reveal],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  private readonly content = inject(Content);
  protected readonly consent = inject(Consent);
  private readonly ui = inject(UiState);
  protected readonly lang = inject(Lang);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly t = this.content.ui;
  protected readonly info = this.content.contact;
  protected readonly areas = this.content.areas;
  protected readonly social = this.content.social;

  protected readonly today = new Date().toISOString().slice(0, 10);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.pattern(/^\+?[\d\s]{9,16}$/)]],
    area: [''],
    preferredDate: [''],
    preferredTime: [''],
    message: ['', [Validators.required, Validators.maxLength(1500)]],
    consent: [false, [Validators.requiredTrue]],
  });

  protected readonly submitted = signal(false);
  protected readonly sent = signal(false);

  protected readonly whatsapp = this.content.whatsapp;

  protected readonly mapsLink = computed(() => {
    const info = this.info();
    return info ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(info.mapsQuery)}` : null;
  });

  protected readonly mapEmbed = computed(() => {
    const info = this.info();
    if (!info) {
      return null;
    }
    // With a key the Maps Embed API pins the clinic's own Google listing; without one it falls back to a search.
    const { apiKey, placeId } = info.google;
    const url =
      apiKey && placeId
        ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=place_id:${encodeURIComponent(placeId)}&language=${this.lang.config().locale}`
        : `https://www.google.com/maps?q=${encodeURIComponent(info.mapsQuery)}&hl=${this.lang.config().locale}&output=embed`;
    // The URL is built from our own JSON content, never from visitor input.
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  constructor() {
    // Pre-select the area when the visitor comes from "Marcar consulta" in an area dialog.
    effect(() => {
      const area = this.ui.requestedArea();
      if (area) {
        this.form.controls.area.setValue(area);
      }
    });
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  /**
   * There is no backend yet: the request is handed to the visitor's own email
   * client, so nothing is stored or transmitted by this site.
   */
  protected submit(): void {
    this.submitted.set(true);
    this.sent.set(false);
    const info = this.info();
    const labels = this.t()?.contact.form;
    if (this.form.invalid || !info || !labels) {
      this.host.nativeElement.querySelector<HTMLElement>('form .ng-invalid')?.focus();
      return;
    }
    const v = this.form.getRawValue();
    const lines = [
      `${labels.name}: ${v.name}`,
      `${labels.email}: ${v.email}`,
      v.phone ? `${labels.phone}: ${v.phone}` : null,
      v.area ? `${labels.area}: ${v.area}` : null,
      v.preferredDate ? `${labels.date}: ${v.preferredDate}` : null,
      v.preferredTime ? `${labels.time}: ${v.preferredTime}` : null,
      '',
      v.message,
    ].filter((line) => line !== null);
    const subject = `${labels.mailSubject}${v.area ? ' — ' + v.area : ''}`;
    window.location.href = `mailto:${info.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    this.sent.set(true);
  }
}
