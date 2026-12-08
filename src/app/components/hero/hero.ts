import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Content } from '../../core/content';
import { Lang } from '../../core/lang';

@Component({
  selector: 'app-hero',
  imports: [RouterLink, NgOptimizedImage],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  private readonly content = inject(Content);
  protected readonly lang = inject(Lang);
  protected readonly t = this.content.ui;
  protected readonly site = this.content.site;
  protected readonly whatsapp = this.content.whatsapp;
}
