import { Component, Input, OnInit } from '@angular/core';
import {
  AttendeeType,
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
  trim,
} from "@self-config/utils/auxiliary";
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import moment from 'moment';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-activities-day-group-category',
  templateUrl: './activities-day-group-category.component.html',
  styleUrls: ['./activities-day-group-category.component.css']
})
export class ActivitiesDayGroupCategoryComponent implements OnInit {
  [x: string]: any;

  @Input() activityGroupByCategory: KeyValueObject = {
    key: "",
    value: []
  }
  @Input() isFirst: Boolean = false;
  @Input() attendeeData: AttendeeType = {} as AttendeeType;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  display_categories: string = "";
  display_time: string = "";
  display_day: string = "";
  category_slug: string = "";
  activity_group_by_category: Array<any> = [];
  attendee_data: AttendeeType = {} as AttendeeType;
  activity_category_description_text: SafeHtml = "";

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

    if (!empty(this.selected_page_template_data)) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      if (
        !empty(this.selected_page_template_data['activity_category_description_text'])
        && !empty(trim(this.selected_page_template_data['activity_category_description_text']))
        && isString(this.selected_page_template_data['activity_category_description_text'])
      ) {
        this.activity_category_description_text = this.baseService.bypassSecurityTrustHtml(trim(this.selected_page_template_data['activity_category_description_text']));
      }
      if (!empty(this.selected_page_template_data['content_styles'])) {
        const content_styles = this.selected_page_template_data['content_styles'];
        this.$content_styles = content_styles;
      }
    }

    if (!empty(this.attendeeData)) {
      this.attendee_data = this.attendeeData;
    }

    if (!empty(this.activityGroupByCategory)) {
      if (!empty(this.activityGroupByCategory.key)) {
        this.category_slug = this.activityGroupByCategory.key;
      }

      if (
        !empty(this.activityGroupByCategory.value)
        && isArray(this.activityGroupByCategory.value)
      ) {
        this.activity_group_by_category = this.activityGroupByCategory.value;
      }

      if (
        !empty(this.activity_group_by_category)
        && isArray(this.activity_group_by_category)
        && !empty(this.activity_group_by_category[0])
        && isObject(this.activity_group_by_category[0])
      ) {
        if (!empty(this.activity_group_by_category[0].display_categories)) {
          this.display_categories = this.activity_group_by_category[0].display_categories;
        }
        if (!empty(this.activity_group_by_category[0].display_time)) {
          this.display_time = this.activity_group_by_category[0].display_time;
        } else if (
          !empty(this.activity_group_by_category[0].start_time)
          && !empty(this.activity_group_by_category[0].end_time)
        ) {
          this.display_time = `${this.activity_group_by_category[0].start_time} - ${this.activity_group_by_category[0].end_time}`;
        }
        if (!empty(this.activity_group_by_category[0].date)) {
          let agenda_moment_date: moment.Moment = moment(this.activity_group_by_category[0].date);
          this.display_day = agenda_moment_date.format('dddd');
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
