import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Content, whatsappUrl } from '../../core/content';

@Component({
  selector: 'app-whatsapp-float',
  template: `
    @if (url(); as url) {
      <a class="whatsapp-float" [href]="url" target="_blank" rel="noopener">
        <i class="fab fa-whatsapp" aria-hidden="true"></i>
        <span class="visually-hidden">Falar connosco no WhatsApp (abre numa nova janela)</span>
      </a>
    }
  `,
  styleUrl: './whatsapp-float.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WhatsappFloat {
  private readonly contact = inject(Content).contact;
  protected readonly url = computed(() => {
    const contact = this.contact();
    return contact ? whatsappUrl(contact.whatsapp, contact.whatsappMessage) : null;
  });
}
