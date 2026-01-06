import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { SafeStyle } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { DynamicObjectType } from '@self-config/types';
import { empty, isObject, isString } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-meeting-overview-daily-item',
  templateUrl: './meeting-overview-daily-item.component.html',
  styleUrls: ['./meeting-overview-daily-item.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MeetingOverviewDailyItemComponent implements OnInit {
  @Input() $current_template_data: DynamicObjectType = {} as DynamicObjectType;
  @Input() display_heading: string = ''
  agenda_heading: string = ''
  @Input() agendas: DynamicObjectType[] = []

  constructor(private baseService: BaseService) {
  }

  async ngOnInit(): Promise<void> {
  }

  trackByFn(index: number, item: any): any {
    return item.key;
  }

  trackByAgenda(index: number, item: any): any {
    return item._id;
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
