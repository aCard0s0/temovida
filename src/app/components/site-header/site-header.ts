import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Content, UiState } from '../../core/content';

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
  private readonly content = inject(Content);
  /** Texts and the navigation links (`db/ui.json`). */
  protected readonly t = this.content.ui;
  protected readonly site = this.content.site;
  protected readonly ui = inject(UiState);
  protected readonly scrolled = signal(false);

  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}
