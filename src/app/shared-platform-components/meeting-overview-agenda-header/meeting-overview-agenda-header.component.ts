import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { SafeStyle } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { DynamicObjectType } from '@self-config/types';
import { empty, isObject, isString } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-meeting-overview-agenda-header',
  templateUrl: './meeting-overview-agenda-header.component.html',
  styleUrls: ['./meeting-overview-agenda-header.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MeetingOverviewAgendaHeaderComponent {
   @Input() $current_template_data: DynamicObjectType = {} as DynamicObjectType;
   private _display_heading: string = ''
   @Input() set display_heading(value: string) {
     this._display_heading = value;
     if (!empty(this._display_heading)) {
       const agenda_heading_split = this._display_heading.split(':');
       const agenda_heading = agenda_heading_split[1];
       this.agenda_heading = !empty(agenda_heading) ? agenda_heading: ''
     }
   }
   get display_heading(): string {
     return this._display_heading;
   }
    agenda_heading: string = ''
    @Input() agendas: DynamicObjectType[] = []
  
    constructor(private baseService: BaseService) {
    }
  
    ngOnInit() {
    }
  
    createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
      let itemStyles = '';
      if (!empty(contentStyles) && isObject(contentStyles)) {
        Object.keys(contentStyles).forEach((prop) => {
          if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
            if (prop === "border") {
              itemStyles += `border-color: ${contentStyles[prop]}; border-style: solid; border-width: 1px;`;
            } else {
              itemStyles += `${prop}: ${contentStyles[prop]};`;
            }
          }
        })
        if (!empty(itemStyles)) {
          return this.baseService.bypassSecurityTrustStyle(itemStyles);
        } else {
          return "";
        }
      } else {
        return ''
      }
    }
  
    protected readonly empty = empty
    protected readonly isString = isString
    protected readonly isObject = isObject

}
