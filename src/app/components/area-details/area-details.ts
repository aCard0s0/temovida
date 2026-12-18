import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClinicalArea, Content, fill, UiState, whatsappUrl } from '../../core/content';
import { Lang } from '../../core/lang';

/** Full text of a clinical area with its booking links, for the area's page and the home page dialog. */
@Component({
  selector: 'app-area-details',
  imports: [RouterLink],
  templateUrl: './area-details.html',
  styleUrl: './area-details.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AreaDetails {
  readonly area = input.required<ClinicalArea>();
  /** The visitor followed the booking link. */
  readonly booked = output();

  private readonly content = inject(Content);
  private readonly ui = inject(UiState);
  protected readonly lang = inject(Lang);
  protected readonly t = this.content.ui;

  protected readonly whatsapp = computed(() => {
    const contact = this.content.contact();
    const t = this.t();
    return contact && t ? whatsappUrl(contact.whatsapp, fill(t.areas.whatsappMessage, { area: this.area().title })) : null;
  });

  protected book(): void {
    this.ui.requestedArea.set(this.area().title);
    this.booked.emit();
  }
}
