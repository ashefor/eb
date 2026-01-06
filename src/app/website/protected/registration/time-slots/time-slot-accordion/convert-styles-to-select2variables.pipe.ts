import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'convertStylesToSelect2Variables',
})
export class ConvertStylesToSelect2VariablesPipe implements PipeTransform {

  transform(styleObj: any): { [key: string]: string } {
    if (!styleObj || Object.keys(styleObj).length === 0) {
      return {};
    }

    const keyMap: { [key: string]: string } = {
      "border-color": "--select2-selection-focus-border-color",
      "background": "--select2-selection-background",
      "color": "--select2-selection-text-color",
    };

    const result: { [key: string]: string } = {};

    for (const [key, value] of Object.entries(styleObj)) {
      if (key === "border-style" || key === "border-width") {
        continue;
      }
      const newKey = keyMap[key] || key;
      result[newKey] = String(value);
    }

    return result;
  }
}