import { Component, Input, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { DynamicObjectType, AttendeeType, CurrentEventType, CurrentTemplateGlobalStylesType } from '@self-config/types';
import { empty, trim, isString } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';


@Component({
  selector: 'app-activities-agenda-item',
  templateUrl: './activities-agenda-item.component.html',
  styleUrls: ['./activities-agenda-item.component.css']
})
export class ActivitiesAgendaItemComponent implements OnInit {
  [x: string]: any;

  @Input() agendaItem: DynamicObjectType = {};
  @Input() isFirst: Boolean = false;
  @Input() attendeeData: AttendeeType = {} as AttendeeType;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  agenda: DynamicObjectType = {};
  agenda_name: string = '';
  agenda_name_slug: string = '';
  agenda_activity_category_slug: string = '';
  agenda_group_date: string = '';
  agenda_sub_title: string = '';
  agenda_time: string = '';
  agenda_image: string = '';
  capacity: number = 0;
  capacity_full: boolean = false;
  capacity_spot_left: number = 0;
  agenda_hosts: string[] = [];
  agenda_host_string: string = '';
  agenda_location: string = '';
  agenda_description: SafeHtml = '';
  waiting_list: number = 0;
  waiting_list_display: number = 0;
  waiting_list_full: boolean = false;
  waiting_list_spot_left: number = 0;
  agenda_id: string = '';
  activities_list_with_available_slot_popup_html: SafeHtml = "";
  attendee_data: AttendeeType = {} as AttendeeType;

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  use_default_fonts: boolean = true;

  constructor(
    private baseService: BaseService,
    private layoutService: LayoutService
  ) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    const current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(current_client_event_template) && !empty(current_client_event_template['lasted_updated_global_styling']) ? current_client_event_template['lasted_updated_global_styling'] : 0;

    if (!empty(this.attendeeData)) {
      this.attendee_data = this.attendeeData;
    }

    if (!empty(this.agendaItem)) {
      this.agenda = this.agendaItem;
      this.agenda_id = !empty(this.agendaItem['id']) ? this.agendaItem['id'] : (!empty(this.agendaItem['_id']) && isString(this.agendaItem['_id']) ? this.agendaItem['_id'] : '');
      this.agenda_name = this.agendaItem['name'] || '';
      this.agenda_name_slug = this.agendaItem['name_slug'] || '';
      this.agenda_activity_category_slug = this.agendaItem['activity_category_slug'] || '';
      this.agenda_group_date = this.agendaItem['group_date'] || '';
      this.agenda_sub_title = this.agendaItem['sub_title'] || '';
      this.agenda_image = this.agendaItem['image'] || '';
      this.capacity = this.agendaItem['capacity'] || 0;
      this.capacity_full = this.agendaItem['capacity_full'] || false;
      this.capacity_spot_left = this.agendaItem['capacity_spot_left'] || 0;
      this.agenda_hosts = this.agendaItem['hosts'] || [];
      if (!empty(this.agenda_hosts)) {
        this.agenda_host_string = this.agenda_hosts.join(', ');
      }
      this.agenda_location = this.agendaItem['location'] || '';
      if (!empty(this.agendaItem['description'])) {
        this.agenda_description = this.baseService.replaceUrlAndTransformHtml(this.agendaItem['description']);
      }
      if (!empty(this.agendaItem['display_time'])) {
        this.agenda_time = this.agendaItem['display_time'];
      } else if (!empty(this.agendaItem['start_time'])) {
        this.agenda_time = `${this.agendaItem['start_time']}${!empty(this.agendaItem['end_time']) ? ' — ' + this.agendaItem['end_time'] : ''}`;
      }
      this.waiting_list = this.agendaItem['waiting_list'] || 0;
      this.waiting_list_display = this.agendaItem['waiting_list_display'] || 0;
      this.waiting_list_full = this.agendaItem['waiting_list_full'] || false;
      this.waiting_list_spot_left = this.agendaItem['waiting_list_spot_left'] || 0;
    }
    if (!empty(this.selected_page_template_data)) {

    this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
    if (!empty(this.selected_page_template_data)
      && !empty(this.selected_page_template_data['content_styles'])
    ) {
      const content_styles = this.selected_page_template_data['content_styles'];
      this.$content_styles = content_styles;
    }
      if (!empty(this.selected_page_template_data['activities_list_with_available_slot_popup_html'])) {
        this.activities_list_with_available_slot_popup_html = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['activities_list_with_available_slot_popup_html']));
      }
    }
  }

  showNoSpacePopup(agenda_id: string) {
    if (!empty(agenda_id)) {
      const attribute_value = `no_space_pop_up_${agenda_id}`;
      const no_space_pop_up = document.querySelector(`[data-no_space_pop_up_id="${attribute_value}"]`);
      if (no_space_pop_up) {
        no_space_pop_up.setAttribute('style', 'display: block;');
      }
    }
  }

  hideNoSpacePopup(agenda_id: string) {
    if (!empty(agenda_id)) {
      const attribute_value = `no_space_pop_up_${agenda_id}`;
      const no_space_pop_up = document.querySelector(`[data-no_space_pop_up_id="${attribute_value}"]`);
      if (no_space_pop_up) {
        no_space_pop_up.setAttribute('style', 'display: none;');
      }
    }
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    Object.keys(contentStyles).forEach((prop) => {
      if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
        if (prop === "border") {
          itemStyles += `border-color: ${contentStyles[prop]}; border-style: solid; border-width: 1px;`;
        } else {
          itemStyles += `${prop}: ${contentStyles[prop]};`;
        }
      }
    });
    if (!empty(itemStyles)) {
      return this.baseService.bypassSecurityTrustStyle(itemStyles);
    } else {
      return "";
    }
  }

  protected readonly empty = empty;
}
