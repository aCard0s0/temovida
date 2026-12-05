import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiState } from '../../core/content';

interface NavLink {
  id: string;
  /** Full label, used in the desktop header. */
  label: string;
  /** Short label and icon, used in the bottom bar on phones and tablets. */
  short: string;
  icon: string;
  /** Only shown in the bottom bar (on desktop the logo already leads home). */
  mobileOnly?: boolean;
}

/**
 * Site navigation. The same list of links is a row in the header on desktop
 * and a thumb-reachable tab bar fixed to the bottom of the screen below `lg`.
 */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, NgOptimizedImage],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'onScroll()',
  },
})
export class SiteHeader {
  protected readonly ui = inject(UiState);
  protected readonly scrolled = signal(false);

  protected readonly links: NavLink[] = [
    { id: 'inicio', label: 'Início', short: 'Início', icon: 'fa-house', mobileOnly: true },
    { id: 'areas', label: 'Áreas clínicas', short: 'Áreas', icon: 'fa-spa' },
    { id: 'espaco', label: 'O espaço', short: 'Espaço', icon: 'fa-images' },
    { id: 'equipa', label: 'Equipa', short: 'Equipa', icon: 'fa-user-group' },
    { id: 'contactos', label: 'Contactos', short: 'Contactos', icon: 'fa-location-dot' },
  ];

  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}
