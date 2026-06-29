import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'highlight', standalone: false })
export class HighlightPipe implements PipeTransform {
  transform(value: string | undefined | null, searchTerm: string | undefined | null): string {
    if (!value || !searchTerm) return value || '';
    const regex = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return value.replace(regex, match => `<mark>${match}</mark>`);
  }
}
