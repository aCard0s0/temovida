import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Content } from '../../core/content';
import { Lang } from '../../core/lang';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    @if (t(); as t) {
      <div class="container section text-center">
        <p class="eyebrow">{{ t.notFound.eyebrow }}</p>
        <h1 class="section-title">{{ t.notFound.title }}</h1>
        <p class="section-lead mx-auto mb-4">{{ t.notFound.lead }}</p>
        <a class="btn btn-primary btn-lg px-4" [routerLink]="lang.links().home">{{ t.notFound.back }}</a>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  protected readonly t = inject(Content).ui;
  protected readonly lang = inject(Lang);
}
