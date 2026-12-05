import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="container section text-center">
      <p class="eyebrow">Erro 404</p>
      <h1 class="section-title">Página não encontrada</h1>
      <p class="section-lead mx-auto mb-4">A página que procura não existe ou foi movida.</p>
      <a class="btn btn-primary btn-lg px-4" routerLink="/">Voltar ao início</a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
