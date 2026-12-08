import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Content, whatsappUrl } from '../../core/content';

@Component({
  selector: 'app-whatsapp-float',
  template: `
    @if (url(); as url) {
      <a class="whatsapp-float" [href]="url" target="_blank" rel="noopener">
        <i class="fab fa-whatsapp" aria-hidden="true"></i>
        <span class="visually-hidden">{{ t()?.whatsappFloat?.label }} {{ t()?.common?.newWindow }}</span>
      </a>
    }
  `,
  styleUrl: './whatsapp-float.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WhatsappFloat {
  private readonly content = inject(Content);
  private readonly contact = this.content.contact;
  protected readonly t = this.content.ui;
  protected readonly url = computed(() => {
    const contact = this.contact();
    return contact ? whatsappUrl(contact.whatsapp, contact.whatsappMessage) : null;
  });
}
