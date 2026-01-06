import { Component, ElementRef, Input, OnInit, SecurityContext } from '@angular/core';
import {
  AttendeeType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DynamicObjectType,
  KeyValueObject
} from '@self-config/types';
import {
  empty,
  inArray,
  isArray,
  isObject,
  isString,
} from "@self-config/utils/auxiliary";
import { DomSanitizer, SafeStyle } from '@angular/platform-browser';
import { KeyValue } from '@angular/common';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-activities-date-category',
  templateUrl: './activities-date-category.component.html',
  styleUrls: ['./activities-date-category.component.css']
})
export class ActivitiesDateCategoryComponent implements OnInit {
  [x: string]: any;

  @Input() dailyGroupedActivities: KeyValueObject = {
    key: "",
    value: []
  }
  @Input() attendeeData: AttendeeType = {} as AttendeeType;
  @Input() isFirst: Boolean = false;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  display_heading: string = "";
  date_group: string = "";
  category_slugs: string[] = [];
  first_agenda_item: DynamicObjectType = {};
  daily_grouped_activities: DynamicObjectType = {};
  attendee_data: AttendeeType = {} as AttendeeType;
  active_agenda_date_tab: SafeStyle = '';
  agenda_date_tabs: SafeStyle = '';

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  use_default_fonts: boolean = true;

  constructor(
    private baseService: BaseService,
    private elementRef: ElementRef,
    private sanitizer: DomSanitizer,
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

    if (!empty(this.dailyGroupedActivities)) {
      if (!empty(this.dailyGroupedActivities.key)) {
        this.date_group = this.dailyGroupedActivities.key;
      }

      if (
        !empty(this.dailyGroupedActivities.value)
        && isObject(this.dailyGroupedActivities.value)
      ) {
        this.category_slugs = Object.keys(this.dailyGroupedActivities.value);
        this.daily_grouped_activities = this.dailyGroupedActivities.value;
        const dailyGroupedActivitiesValue = this.dailyGroupedActivities.value;
        this.daily_grouped_activities = Object.fromEntries(Object.entries(dailyGroupedActivitiesValue).sort((a: any, b: any) => {
          const dateA = new Date(a[1][0]['start_timestamp']);
          const dateB = new Date(b[1][0]['start_timestamp']);
          return dateA.getTime() - dateB.getTime();
        }))
      }

      if (
        !empty(this.category_slugs)
        && isArray(this.category_slugs)
        && !empty(this.category_slugs[0])
        && !empty(this.daily_grouped_activities)
        && !empty(this.daily_grouped_activities[this.category_slugs[0]])
        && isArray(this.daily_grouped_activities[this.category_slugs[0]])
        && !empty(this.daily_grouped_activities[this.category_slugs[0]][0])
      ) {
        this.first_agenda_item = this.daily_grouped_activities[this.category_slugs[0]][0];
      }
    }

    if (!empty(this.selected_page_template_data)) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      if (!empty(this.selected_page_template_data['content_styles'])) {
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
  }

  disableSorting = (a: DynamicObjectType, b: DynamicObjectType) => {
    return 1
  }

  orderByRowNum = (aKv: KeyValue<string, any>, bKv: KeyValue<string, any>) => {
    const rx: RegExp = /(\d+)|(\D+)/g;
    const rd: RegExp = /\d+/;
    const as: string = aKv.key;
    const bs: string = bKv.key;
    const a: RegExpMatchArray = String(as).match(rx)!;
    const b: RegExpMatchArray = String(bs).match(rx)!;
    while (a.length && b.length) {
        const a1: string = a.shift()!;
        const b1: string = b.shift()!;
        if (rd.test(a1) || rd.test(b1)){
            if (!rd.test(a1)) {
                return 1;
            }
            if (!rd.test(b1)) {
                return -1;
            }
            if (a1 !== b1) {
                return Number(a1) - Number(b1);
            }
        } else {
            if (a1 !== b1) {
                return a1.localeCompare(b1);
            }
        }
    }
    return a.length - b.length;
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

  convertSafeStyleToString(safeStyle: SafeStyle): string {
    return this.sanitizer.sanitize(SecurityContext.STYLE, safeStyle) || '';
  }

  toggleAccordionBody(target: any) {
    if (target) {
      // const has_opened_class = target.classList.contains('opened');
      const accordion_target = target.getAttribute('data-accordion_target');
      const date_group = target.getAttribute('data-date_group');
      // if (!has_opened_class && accordion_target !== null) {
      if (accordion_target !== null) {
        const accordion_element = document.querySelector(accordion_target);
        if (accordion_element) {
          const accordion_button_elements = document.querySelectorAll('.activity_accordion_button');
          if (
            accordion_button_elements
          ) {
            accordion_button_elements.forEach((accordion_button) => {
              if (accordion_button && accordion_button.classList.contains('opened')) {
                accordion_button.classList.remove('opened');
              }
            });
            target.classList.add('opened');
            if (
              date_group
              && !empty(date_group)
            ) {
              const icon_elements = document.querySelectorAll('.button-icon');
              if (
                icon_elements
              ) {
                icon_elements.forEach((icon_element) => {
                  if (icon_element) {
                    if (icon_element.classList.contains('fa-angle-up')) {
                      icon_element.classList.remove('fa-angle-up');
                      icon_element.classList.add('fa-angle-down');
                    }
                  }
                });
              }
              const current_icon_id = `#accordion_icon_${date_group}`;
              const current_accordion_icon_element = document.querySelector(current_icon_id);
              if (
                current_accordion_icon_element
              ) {
                if (current_accordion_icon_element.classList.contains('fa-angle-down')) {
                  current_accordion_icon_element.classList.remove('fa-angle-down');
                  current_accordion_icon_element.classList.add('fa-angle-up');
                }
              }
            }
          }

          const other_accordion_elements = document.querySelectorAll('.activity_accordion_body_container');
          if (
            other_accordion_elements
          ) {
            other_accordion_elements.forEach((other_accordion_element) => {
              if (other_accordion_element instanceof HTMLElement) {
                other_accordion_element.style.display = 'none';
              }
            });
          }

          accordion_element.style.display = 'block';
          const agenda_accordion = target.getAttribute('data-agenda_accordion');
          if (agenda_accordion && !empty(agenda_accordion)) {
            const agenda_element = document.getElementById(agenda_accordion);
            if (agenda_element && !empty(agenda_element)) {
              agenda_element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }

          const agenda_date_button_id = `#agenda_date_button_${date_group}`;
          const current_agenda_date_button_element = document.querySelector(agenda_date_button_id);
          if (
            current_agenda_date_button_element
            && !empty(current_agenda_date_button_element)
          ) {
            const agenda_date_button_elements = document.querySelectorAll('.activity-agenda-dates');
            if (
              agenda_date_button_elements
              && !empty(agenda_date_button_elements)
            ) {
              agenda_date_button_elements.forEach((agenda_date_button_element) => {
                if (agenda_date_button_element instanceof HTMLElement) {
                  if (agenda_date_button_element.classList.contains('active')) {
                    agenda_date_button_element.classList.remove('active');
                  }
                  if (!empty(this.agenda_date_tabs)) {
                    agenda_date_button_element.style.cssText = this.convertSafeStyleToString(this.agenda_date_tabs);
                  } else {
                    agenda_date_button_element.style.cssText = '';
                  }
                }
              });
            }

            current_agenda_date_button_element.classList.add('active');
            if (
              !empty(this.active_agenda_date_tab)
              && current_agenda_date_button_element instanceof HTMLElement
            ) {
              current_agenda_date_button_element.style.cssText = this.convertSafeStyleToString(this.active_agenda_date_tab);
            }
          }
        }
      }
    }
  }

  protected readonly empty = empty;
}
