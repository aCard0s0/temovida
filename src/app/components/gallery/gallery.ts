import { NgOptimizedImage } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Content } from '../../core/content';
import { Reveal } from '../../core/reveal';

/** Image and video carousel: native scroll-snap, driven by arrows, keyboard, touch or trackpad. */
@Component({
  selector: 'app-gallery',
  imports: [NgOptimizedImage, Reveal],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Gallery {
  protected readonly items = inject(Content).gallery;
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

  /** Only one video plays at a time. */
  protected onPlay(event: Event): void {
    for (const video of this.track().nativeElement.querySelectorAll('video')) {
      if (video !== event.target) {
        video.pause();
      }
    }
  }
}
