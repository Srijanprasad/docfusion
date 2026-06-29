import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'readingTime', standalone: false })
export class ReadingTimePipe implements PipeTransform {
  transform(minutes: number | undefined | null): string {
    if (minutes === null || minutes === undefined) return '';
    if (minutes < 1) return 'Less than a minute';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
}
