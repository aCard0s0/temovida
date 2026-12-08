import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Content, whatsappUrl } from '../../core/content';

@Component({
  selector: 'app-hero',
  imports: [RouterLink, NgOptimizedImage],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  private readonly content = inject(Content);
  protected readonly t = this.content.ui;
  protected readonly site = this.content.site;
  protected readonly whatsapp = computed(() => {
    const contact = this.content.contact();
    return contact ? whatsappUrl(contact.whatsapp, contact.whatsappMessage) : null;
  });
}
