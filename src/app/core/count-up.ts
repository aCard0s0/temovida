import { afterNextRender, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';

/**
 * Counts up to the leading number of a value such as "15+" or "1000+" when it
 * scrolls into view. Values without a leading number ("24/7") are shown as is.
 */
@Directive({ selector: '[appCountUp]' })
export class CountUp {
  readonly value = input.required<string>({ alias: 'appCountUp' });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const value = this.value();
      const match = /^(\d+)(\D*)$/.exec(value);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      host.textContent = value;
      if (!match || reduced || !('IntersectionObserver' in window)) {
        return;
      }

      const target = Number(match[1]);
      const suffix = match[2];
      const duration = 1200;
      let frame = 0;
      host.textContent = `0${suffix}`;

      const observer = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) {
          return;
        }
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          host.textContent = `${Math.round(target * eased)}${suffix}`;
          if (t < 1) {
            frame = requestAnimationFrame(tick);
          }
        };
        frame = requestAnimationFrame(tick);
      });
      observer.observe(host);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }
}
