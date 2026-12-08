import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject } from '@angular/core';
import { ClinicalAreas } from '../../components/clinical-areas/clinical-areas';
import { Contact } from '../../components/contact/contact';
import { Gallery } from '../../components/gallery/gallery';
import { Reviews } from '../../components/reviews/reviews';
import { Hero } from '../../components/hero/hero';
import { Stats } from '../../components/stats/stats';
import { Team } from '../../components/team/team';
import { Content, UiState } from '../../core/content';

@Component({
  selector: 'app-home',
  imports: [Hero, Stats, ClinicalAreas, Gallery, Team, Reviews, Contact],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly t = inject(Content).ui;
  /** Accessible names of the page sections. */
  protected readonly sections = computed(() => this.t()?.home.sections);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const ui = inject(UiState);
    const destroyRef = inject(DestroyRef);

    // Scroll-spy: tell the header which section crosses the middle of the viewport.
    afterNextRender(() => {
      if (!('IntersectionObserver' in window)) {
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              ui.activeSection.set(entry.target.id);
            }
          }
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );
      const watch = () => host.querySelectorAll('section[id]').forEach((section) => observer.observe(section));
      watch();
      // Deferred sections (such as the reviews) are added to the page later.
      const added = new MutationObserver(watch);
      added.observe(host, { childList: true, subtree: true });
      destroyRef.onDestroy(() => {
        added.disconnect();
        observer.disconnect();
        ui.activeSection.set(null);
      });
    });
  }
}
