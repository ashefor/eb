import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'attendeeSelectionCardStyle',
})
export class AttendeeSelectionCardStylePipe implements PipeTransform {
    private readonly NAME_FIELDS = ['first_name', 'last_name'];

    transform(machineName: string, type: 'containerClass' | 'labelClass'): string {

        const isNameField = machineName && this.NAME_FIELDS.includes(machineName);
        if (type === 'containerClass') {
            return isNameField ? 'attendee-name' : 'attendee-field';
        }
        if (type === 'labelClass') {
            return isNameField ? 'attendee_name_label' : 'attendee_field_label';
        }
        return '';
    }
}