import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { areaLink, ClinicalArea, Content } from '../../core/content';
import { Fill } from '../../core/fill';
import { Lang } from '../../core/lang';
import { Reveal } from '../../core/reveal';
import { AreaDetails } from '../area-details/area-details';

@Component({
  selector: 'app-clinical-areas',
  imports: [AreaDetails, Reveal, NgOptimizedImage, NgTemplateOutlet, RouterLink, Fill],
  templateUrl: './clinical-areas.html',
  styleUrl: './clinical-areas.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClinicalAreas {
  private readonly content = inject(Content);
  private readonly lang = inject(Lang);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly t = this.content.ui;
  protected readonly areas = this.content.areas;
  protected readonly selected = signal<ClinicalArea | null>(null);

  /** Address of the area's page, relative to the `<base>` of the site. */
  protected link(area: ClinicalArea): string | null {
    return areaLink(area, this.lang.current())?.slice(1) ?? null;
  }

  /** The card is a link to the area's page; a plain click shows the same content here, in a dialog. */
  protected open(area: ClinicalArea, event: MouseEvent): void {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    this.selected.set(area);
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  /** A click on the backdrop lands on the <dialog> element itself. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }
}
