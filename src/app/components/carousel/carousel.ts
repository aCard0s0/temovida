import { NgOptimizedImage } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Content, ImageRef } from '../../core/content';
import { Lang } from '../../core/lang';
import { Reveal } from '../../core/reveal';

export interface Slide extends ImageRef {
  title?: string;
  description?: string;
  /** Instagram post the picture opens; `video` adds a play button over it. */
  link?: string;
  video?: boolean;
  /** Language of the texts when it is not the language of the page. */
  lang?: string;
}

/**
 * Picture carousel: native scroll-snap, driven by arrows, keyboard, touch or trackpad.
 * The heading is projected, next to the arrows.
 */
@Component({
  selector: 'app-carousel',
  imports: [NgOptimizedImage, Reveal],
  templateUrl: './carousel.html',
  styleUrl: './carousel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Carousel {
  readonly slides = input.required<Slide[]>();
  /** Accessible name of the scrolling list. */
  readonly label = input.required<string | undefined>();

  protected readonly t = inject(Content).ui;
  /** Marks the interface text inside a slide whose own texts are in another language. */
  protected readonly pageLang = inject(Lang).current;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  /** Scroll position from 0 (start) to 1 (end). */
  protected readonly progress = signal(0);
  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(false);

  constructor() {
    afterNextRender(() => this.onScroll());
  }

  protected scroll(direction: 1 | -1): void {
    const track = this.track().nativeElement;
    track.scrollBy({ left: direction * track.clientWidth * 0.8 });
  }

  protected onScroll(): void {
    const track = this.track().nativeElement;
    const max = track.scrollWidth - track.clientWidth;
    this.progress.set(max > 0 ? Math.min(track.scrollLeft / max, 1) : 0);
    this.atStart.set(track.scrollLeft <= 4);
    this.atEnd.set(max <= 0 || track.scrollLeft >= max - 4);
  }
}
