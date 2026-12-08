import { Pipe, PipeTransform } from '@angular/core';
import { fill } from './content';

/** `{{ 'Fotografia de {name}' | fill: { name } }}` — fills `{token}` placeholders of a JSON text. */
@Pipe({ name: 'fill' })
export class Fill implements PipeTransform {
  transform(text: string, values: Record<string, string | number>): string {
    return fill(text, values);
  }
}
