import { Pipe, PipeTransform } from '@angular/core';
import { empty, isString } from '@self-config/utils/auxiliary/check-types';

@Pipe({ name: 'dateFormatter', pure: true })
export class DateFormatterPipe implements PipeTransform {
  transform(dateKey: string, format: string = "MM/dd"): string {
    if (empty(dateKey) || !isString(dateKey)) {
      return '';
    }
    return this.dateFormatter(dateKey, format);
  }

  private dateFormatter(date: string, format: string): string {
    const dateObj = new Date(date);
    // Validate date
    if (isNaN(dateObj.getTime())) {
      return "";
    }

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");

    switch (format) {
      case "MM/dd":
        return `${month}/${day}`;
      case "yyyy-MM-dd":
        return `${year}-${month}-${day}`;
      case "yyyy_MM_dd":
        return `${year}_${month}_${day}`;
      case "dd/MM/yyyy":
        return `${day}/${month}/${year}`;
      default:
        return `${year}-${month}-${day}`; // fallback
    }
  }
}