import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Content } from '../../core/content';
import { Lang } from '../../core/lang';
import { Carousel, Slide } from '../carousel/carousel';

/** "O espaço e o dia a dia": the photos of the clinic, then the latest Instagram posts. */
@Component({
  selector: 'app-gallery',
  imports: [Carousel],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Gallery {
  private readonly content = inject(Content);
  private readonly lang = inject(Lang);
  protected readonly t = this.content.ui;
  protected readonly photos = this.content.gallery;

  /** The Instagram posts as slides. Their captions are written in Portuguese. */
  protected readonly posts = computed<Slide[]>(() => {
    const fallbackAlt = this.t()?.gallery.instagram.postAlt ?? '';
    const lang = this.lang.current() === 'pt' ? undefined : 'pt';
    return this.content.instagram().map((post) => ({
      src: post.image,
      alt: post.alt ?? fallbackAlt,
      description: post.caption || undefined,
      link: post.link,
      video: post.type === 'video',
      lang,
    }));
  });

  protected readonly profile = computed(() => this.content.social().find((link) => link.name === 'Instagram')?.url);
}
