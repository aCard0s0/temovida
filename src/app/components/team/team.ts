import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Content } from '../../core/content';
import { Reveal } from '../../core/reveal';

@Component({
  selector: 'app-team',
  imports: [NgOptimizedImage, Reveal],
  templateUrl: './team.html',
  styleUrl: './team.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Team {
  protected readonly members = inject(Content).team;
}
