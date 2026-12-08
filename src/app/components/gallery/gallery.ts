import { NgOptimizedImage } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Content, fill } from '../../core/content';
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
  private readonly content = inject(Content);
  protected readonly t = this.content.ui;

  /** Gallery items with the screen-reader text of their link, e.g. "ver o vídeo no Instagram (abre numa nova janela)". */
  protected readonly slides = computed(() => {
    const t = this.t();
    return this.content.gallery().map((item) => {
      const action = item.type === 'video' ? t?.gallery.viewVideo : t?.gallery.viewPost;
      const source = t && item.source ? fill(t.gallery.onSource, { source: t.gallery.sources[item.source] }) : null;
      return { ...item, linkLabel: [action, source, t?.common.newWindow].filter(Boolean).join(' ') };
    });
  });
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
