import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';

import { BaseService } from '@self-config/services/base.service';
import { DynamicObjectType } from '@self-config/types';
import { empty, isArray, isObject, isString, strtolower, trim } from '@self-config/utils/auxiliary';


@Component({
  selector: 'app-meeting-overview-agenda-item',
  templateUrl: './meeting-overview-agenda-item.component.html',
  styleUrls: ['./meeting-overview-agenda-item.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MeetingOverviewAgendaItemComponent {
  private _agenda_item: DynamicObjectType = {} as DynamicObjectType;
  @Input() set agenda_item(value: DynamicObjectType) {
    if (!empty(value) && isObject(value)) {
      this._agenda_item = value;
      if (!empty(value['featured'])) {
        if (value['featured'] && isString(value['featured']) && trim(strtolower(value['featured'])) === 'yes') {
          this.isFeatured = true;
          this.featured_class = 'featured';
        } else {
          this.featured_class = 'regular';
          this.isFeatured = false
        }
      }

      if (!empty(value['name'])) {
        this.agenda_item_name = this.baseService.replaceUrlAndTransformHtml(value['name']);
      }

      if (!empty(value['sub_title'])) {
        this.agenda_item_sub_title = this.baseService.replaceUrlAndTransformHtml(value['sub_title']);
      }

      if (!empty(value['image'])) {
        this.agenda_item_image = this.baseService.replaceUrlWithCloudFrontUrl(value['image']);
      }

      if (!empty(value['start_time'])) {
        this.agenda_item_start_time = value['start_time'];
      }

      if (!empty(value['end_time'])) {
        this.agenda_item_end_time = value['end_time'];
      }

      if (!empty(value['description'])) {
        this.agenda_item_description = this.baseService.replaceUrlAndTransformHtml(value['description']);
      }

      if (!empty(value['location'])) {
        this.agenda_item_location = this.baseService.replaceUrlAndTransformHtml(value['location']);
      }

      if (!empty(value['hosts'])) {
        this.agenda_item_hosts = value['hosts'];
        if (isArray(value['hosts']) && this.agenda_item_hosts.length > 0) {
          this.agenda_item_hosts_to_string = this.agenda_item_hosts.join(', ');
        } else {
          this.agenda_item_hosts_to_string = this.agenda_item_hosts.toString();
        }
      }

      if (!empty(value['display_time'])) {
        this.agenda_item_display_time = value['display_time'];
      } else if (!empty(this.agenda_item_start_time) && !empty(this.agenda_item_end_time)) {
        this.agenda_item_display_time = `${this.agenda_item_start_time} - ${this.agenda_item_end_time}`
      }
    }
  }
  get agenda_item(): DynamicObjectType {
    return this._agenda_item;
  }

  private _current_template_data: DynamicObjectType = {} as DynamicObjectType;

  @Input() set $current_template_data(value: DynamicObjectType) {
    if (!empty(value) && isObject(value)) {
      this._current_template_data = value;
      if (!empty(value['content_styles'])) {
        this.content_styles = value['content_styles'];

        this.agenda_title_style_key = `agenda_title_${this.featured_class}`;
        this.agenda_sub_title_style_key = `agenda_sub_title_${this.featured_class}`;
        this.agenda_time_style_key = `agenda_time_${this.featured_class}`;
        this.agenda_image_style_key = `agenda_image_${this.featured_class}`;
        this.agenda_description_style_key = `agenda_description_${this.featured_class}`;
        this.agenda_location_style_key = `agenda_location_${this.featured_class}`;
        this.agenda_host_style_key = `agenda_host_${this.featured_class}`;
      }
    }
  }
  get $current_template_data(): DynamicObjectType {
    return this._current_template_data;
  }

  agenda_item_name: SafeHtml = '';
  agenda_item_sub_title: SafeHtml = '';
  agenda_item_image: string = '';
  agenda_item_description: SafeHtml = '';
  agenda_item_location: SafeHtml = '';
  agenda_item_hosts: string[] = [];
  agenda_item_hosts_to_string: string = '';
  agenda_display_time: string = ''
  agenda_item_display_time: string = ''
  agenda_item_start_time: string = ''
  agenda_item_end_time: string = '';
  featured_class = '';
  content_styles: DynamicObjectType = {};
  agenda_title_style_key = '';
  agenda_sub_title_style_key = '';
  agenda_time_style_key = '';
  agenda_image_style_key = '';
  agenda_description_style_key = '';
  agenda_location_style_key = '';
  agenda_host_style_key = '';
  isFeatured = false;

  constructor(private baseService: BaseService) {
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
