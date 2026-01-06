import { Component, ElementRef, Input, OnInit, Renderer2, ViewEncapsulation } from '@angular/core';
import {
  AttendeeType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DynamicObjectType,
  FormFieldType
} from "@self-config/types";
import { FormGroup } from "@angular/forms";

import {
  empty,
  htmlentities,
  inArray,
  isArray,
  isBoolean,
  isNumber,
  isObject,
  isString,
  strtolower,
  strtoupper,
  trim
} from '@self-config/utils/auxiliary';
import { Select2, Select2Data, Select2UpdateEvent } from "ng-select2-component";
import { SafeStyle } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-select-dropdown-field',
  templateUrl: './select-dropdown-field.component.html',
  styleUrls: ['./select-dropdown-field.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class SelectDropdownFieldComponent implements OnInit {

  @Input('formFieldData') formField: FormFieldType = {} as FormFieldType;
  @Input() attendeeFormGroupRef: any = FormGroup;
  @Input() currentIndex: string = "";
  @Input() attendeeData: AttendeeType = {} as AttendeeType;
  @Input() hasAttendeeTypeField: boolean = false;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;

  dropdownData: Select2Data = [];
  dropdownSelectedValue: string = "";
  multiSelectDropdownSelectedValue: string[] = [];

  contentLabelStyles: string = "";

  selectLabelStyles: string = "";

  use_default_fonts: boolean = true;
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  $content_styles: DynamicObjectType = {};

  constructor(
    private baseService: BaseService,
    private eventEmitterService: EventEmitterService,
    private layoutService: LayoutService,
    private el: ElementRef,
    private renderer: Renderer2
  ) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;

    if ((!empty(this.formField['option_list_items']) && isArray(this.formField['option_list_items']))) {
      this.formField['option_list_items'].forEach((optionItem: string) => {
        if (isString(optionItem)) {
          this.dropdownData.push({
            label: !empty(trim(optionItem)) ? optionItem : ((isBoolean(this.formField['is_teams_field']) && this.formField['is_teams_field']) ? 'Choose an option' : 'Choose an option'),
            value: (isBoolean(this.formField['is_age_group_field']) && this.formField['is_age_group_field']) ? (trim(strtolower(optionItem)) === 'no' ? 'Adult' : (trim(strtolower(optionItem)) === 'yes' ? 'Child' : optionItem)) : optionItem,
          });
          if (
            !empty(this.formField['machine_name'])
          ) {
            if (
              (
                !empty(this.attendeeData)
                && !empty(this.attendeeData[this.formField['machine_name']])
              )
            ) {
              if (
                isArray(this.attendeeData[this.formField['machine_name']])
                && inArray(optionItem, this.attendeeData[this.formField['machine_name']])
              ) {
                this.multiSelectDropdownSelectedValue.push(optionItem);
              } else if (
                (isString(this.attendeeData[this.formField['machine_name']]) || isNumber(this.attendeeData[this.formField['machine_name']]))
                && (this.attendeeData[this.formField['machine_name']] === optionItem)
              ) {
                this.dropdownSelectedValue = optionItem;
              }
            } else if (
              !(
                !empty(this.attendeeData)
                && !empty(this.attendeeData[this.formField['machine_name']])
              )
              && (
                !empty(this.formField['default_value'])
                && this.formField['default_value'] === optionItem
              )) {
              this.dropdownSelectedValue = optionItem;
            }
          }
        }
      });
    }

    if (
      !empty(this.selected_page_template_data)
    ) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      const selectLabelAllowedStyles = ['font-family', 'font-size', 'font-weight', 'font-style', 'text-align', 'text-decoration'];

      if (
        isObject(this.selected_page_template_data['content_styles'])
        && !empty(this.selected_page_template_data['content_styles'])
      ) {
        this.$content_styles = this.selected_page_template_data['content_styles'];
        if (!empty(this.$content_styles) && !empty(this.$content_styles['form_field'])) {
          const styles = this.$content_styles['form_field'];
          const element = this.el.nativeElement.querySelector('.select2-selection--single');
          try {
            Object.keys(styles).forEach(styleProperty => {
              const styleValue = styles[styleProperty];
              if (!empty(styleValue)) {
                if (['border', 'border-color'].includes(styleProperty)) {
                  this.renderer.setStyle(element, 'border-color', styleValue);
                  this.renderer.setStyle(element, 'border-style', 'solid');
                  this.renderer.setStyle(element, 'border-width', '1px');
                } else {
                  this.renderer.setStyle(element, styleProperty, styleValue);
                }
              }
            });
          } catch (error) {

          }
        }
        if (
          isObject(this.selected_page_template_data['content_styles']['label'])
          && !empty(this.selected_page_template_data['content_styles']['label'])
        ) {
          let labelStyles = "";
          const labelContentStyles = this.selected_page_template_data['content_styles']['label'];
          Object.keys(labelContentStyles).forEach((prop) => {
            if (!empty(prop) && !empty(labelContentStyles[prop]) && isString(labelContentStyles[prop])) {
              if (prop === "border") {
                labelStyles += `border-color: ${labelContentStyles[prop]};`;
              } else {
                labelStyles += `${prop}: ${labelContentStyles[prop]};`;
              }

              if (inArray(prop, selectLabelAllowedStyles)) {
                this.selectLabelStyles += `${prop}: ${labelContentStyles[prop]};`;
              }
            }
          })
          if (!empty(labelStyles)) {
            this.contentLabelStyles = labelStyles;
          }
        }
      }
    }
  }


  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    if (
      contentStyles
      && !empty(contentStyles)
      && isObject(contentStyles)
    ) {
      Object.keys(contentStyles).forEach((prop) => {
        if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
          if (prop === "border") {
            // itemStyles += `border-color: ${contentStyles[prop]}; border-style: solid; border-width: 1px;`;
            itemStyles += ``;
          } else {
            itemStyles += `${prop}: ${contentStyles[prop]};`;
          }
        }
      });
    }
    if (!empty(itemStyles)) {
      return this.baseService.bypassSecurityTrustStyle(itemStyles);
    } else {
      return "";
    }
  }

  handleSelectChanges(event: Select2UpdateEvent, formField: FormFieldType) {
    this.eventEmitterService.emit({ name: 'select-field-changed', value: { event, formField } });
  }
  handleSelectOpens(event: Select2, formField: FormFieldType) {
    this.eventEmitterService.emit({ name: 'select-field-opened', value: { event, formField } });
  }
  handleSelectCloses(event: Select2, formField: FormFieldType) {
    this.eventEmitterService.emit({ name: 'select-field-closed', value: { event, formField } });
  }

  protected readonly empty = empty;
  protected readonly inArray = inArray;
  protected readonly strtoupper = strtoupper;
  protected readonly isObject = isObject;
  protected readonly isBoolean = isBoolean;
  protected readonly htmlentities = htmlentities;
  protected readonly isArray = isArray;
  protected readonly isString = isString;
  protected readonly isNumber = isNumber;
  protected readonly trim = trim;
  protected readonly strtolower = strtolower;
}
