import { Component, Input, OnInit } from '@angular/core';
import {
  AttendeeType,
  CurrentEventType, CurrentTemplateGlobalStylesType,
  DynamicObjectType,
  FormFieldType
} from "@self-config/types";
import { FormGroup } from "@angular/forms";
import {
  empty,
  inArray,
  isObject,
  isString,
  strtoupper,
  trim,
  isBoolean, isArray
} from "@self-config/utils/auxiliary";
import { SafeHtml, SafeStyle } from "@angular/platform-browser";
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-form-field-item',
  templateUrl: './form-field-item.component.html',
  styleUrls: ['./form-field-item.component.css']
})
export class FormFieldItemComponent implements OnInit {
  [x: string]: any;

  @Input('formFieldData') formField: FormFieldType = {} as FormFieldType
  @Input() attendeeFormGroupRef: any = FormGroup;
  @Input() attendeeData: AttendeeType = {} as AttendeeType;
  @Input() hasAttendeeTypeField: boolean = false;
  @Input() postErrors: DynamicObjectType = {};
  @Input() currentFormIndex: number = 0;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  current_event_metadata: DynamicObjectType = {} as DynamicObjectType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;

  protected readonly empty = empty;
  protected readonly inArray = inArray;
  protected readonly strtoupper = strtoupper;
  protected readonly isObject = isObject;
  protected readonly isBoolean = isBoolean;

  contentLabelStyles: string = "";
  contentHeadshotButtonStyles: string = "";

  headShotLabelHtml: SafeHtml = "";


  existingAttendeeData: AttendeeType = {} as AttendeeType;

  currentIndex: string = "";

  selectLabelStyles: string = "";

  hideAllocatedOptionField: boolean = false;

  use_default_fonts: boolean = true;
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  $content_styles: DynamicObjectType = {};

  constructor(
    private baseService: BaseService,
    private layoutService: LayoutService,
  ) { }

  async ngOnInit():Promise<void> {
    this.formField = JSON.parse(JSON.stringify(this.formField))
    if (this.currentFormIndex && !empty(this.currentFormIndex)) {
      this.currentIndex = !empty(this.currentFormIndex) ? String(this.currentFormIndex) : "";
      this.formField.current_index = this.currentIndex;
    } else {
      this.currentIndex = (!empty(this.formField) && isString(this.formField['current_index']) && !empty(trim(this.formField['current_index']))) ? trim(this.formField['current_index']) : "";
    }
    this.existingAttendeeData = this.attendeeData;
    if (this.attendeeFormGroupRef) {
      this.attendeeData = (this.attendeeFormGroupRef as FormGroup).value;
    }

    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.current_event_metadata = this.current_event.metadata || {};
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;


    // if this field is an option field, check if event is configured to use allocated dropdowns
    // if available, limit this field options to a max of the existing attendee value for this field
    const single_option_field_types = ["radio", "select", "checkbox"];
    if(
      !empty(this.formField)
      && !empty(this.formField['options'])
      && isArray(this.formField['options'])
      && !empty(this.formField['type'])
      && inArray(this.formField['type'], single_option_field_types)
      && !empty(this.formField['machine_name'])
      && isString(this.formField['machine_name'])
      && !empty(this.current_event_metadata)
      && !empty(this.current_event_metadata['allocated_constraint_options_fields'])
      && isArray(this.current_event_metadata['allocated_constraint_options_fields'])
      && inArray(this.formField['machine_name'], this.current_event_metadata['allocated_constraint_options_fields'])
    ) {
      // check if existing attendee data has this field and value is a number or numeric string and continue if true
      if(
        !empty(this.existingAttendeeData)
        && Object.prototype.hasOwnProperty.call(this.existingAttendeeData,this.formField['machine_name'])
        && this.existingAttendeeData[this.formField['machine_name']] == parseFloat(this.existingAttendeeData[this.formField['machine_name']])
      ) {
        // if value is 0, hide field and use hidden input, else, filter options
        if (this.existingAttendeeData[this.formField['machine_name']] == "0") {
          this.hideAllocatedOptionField = true;
        }else{
          this.formField['options'] = (this.formField['options'] as string[]).filter((fieldOption)=>(
            (
              fieldOption
              && parseFloat(fieldOption) <= parseFloat(this.existingAttendeeData[this.formField['machine_name']])
            )
          ))
          this.formField['option_list_items'] = this.formField['options'];
        }
      }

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

          if (!this.selectLabelStyles.includes('text-align')) {
            this.selectLabelStyles += `text-align: left;`;
          }
          if (!this.contentLabelStyles.includes('text-align')) {
            this.contentLabelStyles += `text-align: left;`;
          }

          if (!this.selectLabelStyles.includes('color')) {
            this.selectLabelStyles += `color: #003B75;`;
          }
        }

        if (
          isObject(this.selected_page_template_data['content_styles']['head_shot_button'])
          && !empty(this.selected_page_template_data['content_styles']['head_shot_button'])
        ) {
          let headshotButtonStyles = "";
          const headshotContentStyles = this.selected_page_template_data['content_styles']['head_shot_button'];
          Object.keys(headshotContentStyles).forEach((prop) => {
            if (!empty(prop) && !empty(headshotContentStyles[prop]) && isString(headshotContentStyles[prop])) {
              if (prop === "border") {
                headshotButtonStyles += `border-color: ${headshotContentStyles[prop]};`;
              } else {
                headshotButtonStyles += `${prop}: ${headshotContentStyles[prop]};`;
              }
            }
          })
          if (!empty(headshotButtonStyles)) {
            this.contentHeadshotButtonStyles = headshotButtonStyles;
          }
        }
      }

      if (
        isString(this.selected_page_template_data['head_shot_label_html'])
        && !empty(trim(this.selected_page_template_data['head_shot_label_html']))
      ) {
        this.headShotLabelHtml = this.baseService.bypassSecurityTrustHtml(trim(this.selected_page_template_data['head_shot_label_html']))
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
    })
    if (!empty(itemStyles)) {
      return this.baseService.bypassSecurityTrustStyle(itemStyles);
    } else {
      return "";
    }
  }

}
