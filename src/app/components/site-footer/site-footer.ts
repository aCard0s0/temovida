import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Consent } from '../../core/consent';
import { Content } from '../../core/content';
import { Fill } from '../../core/fill';
import { Lang } from '../../core/lang';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, Fill],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooter {
  private readonly content = inject(Content);
  protected readonly consent = inject(Consent);
  protected readonly lang = inject(Lang);
  protected readonly t = this.content.ui;
  protected readonly site = this.content.site;
  protected readonly contact = this.content.contact;
  protected readonly legal = this.content.legal;
  protected readonly year = new Date().getFullYear();

  /** Legal identification lines; entries without a value are not shown. */
  protected readonly identification = computed(() => {
    const legal = this.legal();
    const labels = this.t()?.footer.identification;
    if (!legal || !labels) {
      return [];
    }
    // The labels in `db/<language>/ui.json` are keyed by the field of `db/legal.json` they describe.
    return (Object.keys(labels) as (keyof typeof labels)[])
      .map((key) => ({ label: labels[key], value: legal[key] }))
      .filter((line): line is { label: string; value: string } => !!line.value);
  });
}
