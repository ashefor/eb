import { Pipe, PipeTransform } from '@angular/core';
import { empty } from '@self-config/utils/auxiliary';

@Pipe({
  name: 'isSelectedAgenda',
})
export class IsSelectedAgendaPipe implements PipeTransform {

  transform(
    currentRecord: any, 
    selectedRecord: any
  ): boolean {
    if (empty(selectedRecord) || empty(currentRecord)) {
      return false;
    }

    return (
      selectedRecord.agenda_category_id === currentRecord.agenda_category_id &&
      selectedRecord.agenda_template_id === currentRecord.agenda_template_id
    );
  }
}