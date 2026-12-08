import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Consent } from '../../core/consent';
import { Content } from '../../core/content';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooter {
  private readonly content = inject(Content);
  protected readonly consent = inject(Consent);
  protected readonly site = this.content.site;
  protected readonly contact = this.content.contact;
  protected readonly legal = this.content.legal;
  protected readonly year = new Date().getFullYear();

  /** Legal identification lines; entries without a value are not shown. */
  protected readonly identification = computed(() => {
    const legal = this.legal();
    if (!legal) {
      return [];
    }
    return [
      { label: 'NIPC', value: legal.nipc },
      { label: 'Sede', value: legal.registeredOffice },
      { label: 'Registo comercial', value: legal.commercialRegistry },
      { label: 'Capital social', value: legal.shareCapital },
      { label: 'Registo ERS n.º', value: legal.ersRegistration },
      { label: 'Licença de funcionamento ERS n.º', value: legal.ersLicence },
      { label: 'Direção clínica', value: legal.clinicalDirector },
    ].filter((line): line is { label: string; value: string } => !!line.value);
  });
}
