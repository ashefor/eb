import { Component, HostListener, Input, OnInit } from '@angular/core';
import {
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DynamicObjectType,
  KeyValueObject
} from '@self-config/types';
import {
  empty,
  isArray,
  isObject,
  isString,
} from "@self-config/utils/auxiliary";
import { SafeStyle } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-activities-date-header',
  templateUrl: './activities-date-header.component.html',
  styleUrls: ['./activities-date-header.component.css']
})
export class ActivitiesDateHeaderComponent implements OnInit {
  [x: string]: any;

  @Input() dailyGroupedActivities: KeyValueObject = {
    key: "",
    value: []
  };
  @Input() dateGroupCount: number = 0;
  @Input() isFirst: Boolean = false;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  display_heading: string = "";
  date_group: string = "";
  date_group_count: number = 0;
  active_agenda_date_tab: SafeStyle = '';
  agenda_date_tabs: SafeStyle = '';

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  use_default_fonts: boolean = true;
  contentStyleKey: string = 'agenda_date_tabs';

  @HostListener('mouseenter')
  onMouseEnter() {
      this.contentStyleKey = 'active_agenda_date_tab';
  }

  @HostListener('mouseover')
  onMouseOver() {
    this.contentStyleKey = 'active_agenda_date_tab';
  }

  @HostListener('mouseleave')
  onMouseLeave() {
      this.contentStyleKey = 'agenda_date_tabs';
  }

  @HostListener('mouseout')
  onMouseOut() {
      this.contentStyleKey = 'agenda_date_tabs';
  }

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
    const current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(current_client_event_template) && !empty(current_client_event_template['lasted_updated_global_styling']) ? current_client_event_template['lasted_updated_global_styling'] : 0;

    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    if (!empty(this.dailyGroupedActivities)) {
      if (!empty(this.dailyGroupedActivities.key)) {
        this.date_group = this.dailyGroupedActivities.key;
      }

      if (
        !empty(this.dailyGroupedActivities.value)
        && isArray(this.dailyGroupedActivities.value)
        && !empty(this.dailyGroupedActivities.value[0])
        && isObject(this.dailyGroupedActivities.value[0])
        && !empty(this.dailyGroupedActivities.value[0].display_heading)
      ) {
        this.display_heading = this.dailyGroupedActivities.value[0].display_heading;
      }
    }

   if(this.selected_page_template_data) {
    this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
    if (!empty(this.selected_page_template_data)
      && !empty(this.selected_page_template_data['content_styles'])
    ) {
      const content_styles = this.selected_page_template_data['content_styles'];
      this.$content_styles = content_styles;
      if (!empty(content_styles['active_agenda_date_tab'])) {
        this.active_agenda_date_tab = this.createObjectStyles(content_styles['active_agenda_date_tab']);
      }
      if (!empty(content_styles['agenda_date_tabs'])) {
        this.agenda_date_tabs = this.createObjectStyles(content_styles['agenda_date_tabs']);
      }
    }
   }

    this.date_group_count = this.dateGroupCount + 1;
  }

  openActivityDay(target: any) {
    if (target) {
      const activity_day_button_id = target.getAttribute('data-activity_day_button');
      if (
        activity_day_button_id
        && !empty(activity_day_button_id)
      ) {
        const activity_day_button_element = document.getElementById(activity_day_button_id);
        if (activity_day_button_element) {
          activity_day_button_element.click();
        }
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
