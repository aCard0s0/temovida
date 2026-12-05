import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ClinicalArea, Content, UiState, whatsappUrl } from '../../core/content';
import { Reveal } from '../../core/reveal';

@Component({
  selector: 'app-clinical-areas',
  imports: [Reveal, NgOptimizedImage],
  templateUrl: './clinical-areas.html',
  styleUrl: './clinical-areas.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClinicalAreas {
  private readonly content = inject(Content);
  private readonly ui = inject(UiState);
  private readonly router = inject(Router);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly areas = this.content.areas;
  protected readonly selected = signal<ClinicalArea | null>(null);

  protected readonly whatsapp = computed(() => {
    const contact = this.content.contact();
    const area = this.selected();
    return contact && area
      ? whatsappUrl(contact.whatsapp, `Olá! Gostaria de marcar uma consulta de ${area.title}.`)
      : null;
  });

  protected open(area: ClinicalArea): void {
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

  protected book(area: ClinicalArea): void {
    this.ui.requestedArea.set(area.title);
    this.close();
    void this.router.navigate(['/'], { fragment: 'contactos' });
  }
}
