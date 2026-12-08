import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Content } from '../../core/content';
import { Fill } from '../../core/fill';
import { Reveal } from '../../core/reveal';

@Component({
  selector: 'app-team',
  imports: [NgOptimizedImage, Reveal, Fill],
  templateUrl: './team.html',
  styleUrl: './team.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Team {
  private readonly content = inject(Content);
  protected readonly t = this.content.ui;
  protected readonly members = this.content.team;
}
