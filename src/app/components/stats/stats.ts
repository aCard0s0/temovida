import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Content } from '../../core/content';
import { CountUp } from '../../core/count-up';
import { Reveal } from '../../core/reveal';

@Component({
  selector: 'app-stats',
  imports: [Reveal, CountUp],
  templateUrl: './stats.html',
  styleUrl: './stats.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Stats {
  private readonly content = inject(Content);
  protected readonly t = this.content.ui;
  protected readonly stats = this.content.stats;
}
