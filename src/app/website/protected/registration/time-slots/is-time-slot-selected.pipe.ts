import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'isTimeSlotSelected',
})
export class IsTimeSlotSelectedPipe implements PipeTransform {
  
  transform(key: string, map: Map<string, any>): boolean {
    if (!map) return false;
    return map.has(key);
  }
}