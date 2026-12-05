import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiState } from '../../core/content';

interface NavLink {
  id: string;
  label: string;
}

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, NgOptimizedImage],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'onScroll()',
    '(document:keydown.escape)': 'menuOpen.set(false)',
  },
})
export class SiteHeader {
  protected readonly ui = inject(UiState);
  protected readonly menuOpen = signal(false);
  protected readonly scrolled = signal(false);

  protected readonly links: NavLink[] = [
    { id: 'areas', label: 'Áreas clínicas' },
    { id: 'espaco', label: 'O espaço' },
    { id: 'equipa', label: 'Equipa' },
    { id: 'contactos', label: 'Contactos' },
  ];

  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}
