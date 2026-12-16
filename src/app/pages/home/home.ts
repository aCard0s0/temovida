import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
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
    const target = inject(ActivatedRoute).snapshot.fragment;

    // Coming from another page to a section (`/#contactos`): the sections above it are deferred and grow
    // after the router has scrolled, so hold the section in place until they settle or the visitor acts.
    afterNextRender(() => {
      if (!target || !('ResizeObserver' in window)) {
        return;
      }
      const resize = new ResizeObserver(() => document.getElementById(target)?.scrollIntoView({ behavior: 'instant' }));
      const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
      const stop = () => {
        resize.disconnect();
        clearTimeout(timer);
        inputs.forEach((type) => window.removeEventListener(type, stop));
      };
      const timer = setTimeout(stop, 3000);
      inputs.forEach((type) => window.addEventListener(type, stop, { passive: true }));
      resize.observe(document.body);
      destroyRef.onDestroy(stop);
    });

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
