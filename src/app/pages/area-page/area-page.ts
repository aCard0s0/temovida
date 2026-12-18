import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AreaDetails } from '../../components/area-details/area-details';
import { areaLink, Content } from '../../core/content';
import { Lang } from '../../core/lang';
import { NotFound } from '../not-found/not-found';

/** Page of one clinical area, e.g. `/areas/fisioterapia-pelvica`. */
@Component({
  selector: 'app-area-page',
  imports: [AreaDetails, NgOptimizedImage, NotFound, RouterLink],
  templateUrl: './area-page.html',
  styleUrl: './area-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AreaPage {
  private readonly content = inject(Content);
  protected readonly lang = inject(Lang);
  protected readonly t = this.content.ui;
  protected readonly area = this.content.area;
  /** The texts are loaded and none of the areas has this address. */
  protected readonly unknown = computed(() => this.lang.page() === 'area' && this.content.areas().length > 0 && !this.area());

  protected readonly others = computed(() =>
    this.content.areas().flatMap((area) => {
      const link = areaLink(area, this.lang.current());
      return link && area !== this.area() ? [{ link, title: area.title, icon: area.icon }] : [];
    }),
  );
}
