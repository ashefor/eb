import {Component, Input, OnInit} from '@angular/core';
import {
  AttendeeType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DynamicObjectType,
  FormFieldType
} from "@self-config/types";
import {FormBuilder, FormGroup} from "@angular/forms";
import {empty, htmlentities, isArray, isBoolean, isObject, isString, strtolower, trim} from '@self-config/utils/auxiliary';
import {SafeStyle} from '@angular/platform-browser';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-text-input-field',
  templateUrl: './text-input-field.component.html',
  styleUrls: ['./text-input-field.component.css']
})
export class TextInputFieldComponent implements OnInit{

  @Input('formFieldData') formField: FormFieldType  = {} as FormFieldType;
  @Input() attendeeFormGroupRef: any = FormGroup;
  @Input() currentIndex: string = "";
  @Input() attendeeData: AttendeeType = {} as AttendeeType;
  @Input() hasAttendeeTypeField: boolean = false;
  @Input() type = 'text'

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  no_enabled_authentication: boolean = false;
  isReadyOnlyField: boolean = false;
  currentPageUrl: string = '';


  use_default_fonts: boolean = true;
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  $content_styles: DynamicObjectType = {};

  constructor(
    private baseService: BaseService,
    private fb: FormBuilder,
    private appPagesAccessService: AppPagesAccessService,
    private layoutService: LayoutService,
  ) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();
    this.currentPageUrl = await this.baseService.currentPageUrl();
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;
    
    if (
      !empty(this.selected_page_template_data)
    ) {

      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];

      if (
        isObject(this.selected_page_template_data['content_styles'])
        && !empty(this.selected_page_template_data['content_styles'])
      ) {
        this.$content_styles = this.selected_page_template_data['content_styles'];
      }
    }
    
    this.no_enabled_authentication = (
      this.current_event
      && !empty(this.current_event)
      && !empty(this.current_event['attendee_authentication_types'])
      && isArray(this.current_event['attendee_authentication_types'])
      && this.current_event['attendee_authentication_types'].indexOf('none') > -1
    );
    
    if (
      (
        this.no_enabled_authentication
        && this.formField
        && this.formField.machine_name
        && isString(this.formField.machine_name)
        && strtolower(trim(this.formField.machine_name)) === 'email'
        && (this.currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information)
      )
      || (
        this.formField
        && this.formField.hasOwnProperty('readonly')
        && (
          (
            isBoolean(this.formField['readonly'])
            && this.formField['readonly']
          )
          || (
            isString(this.formField['readonly'])
            && strtolower(trim(this.formField['readonly'])) === 'yes'
          )
        )
      )
    ) {
      this.isReadyOnlyField = true;
    }
    
    if (this.isReadyOnlyField) {
      if (
        this.formField
        && this.formField.machine_name
        && isString(this.formField.machine_name)
        && strtolower(trim(this.formField.machine_name)) === 'email'
        && !empty(this.attendeeData)
        && Object.prototype.hasOwnProperty.call(this.attendeeData,'email')
        && Object.prototype.hasOwnProperty.call(this.formField,'current_index')
        && empty(this.attendeeData['email'])
        && isString(this.formField.current_index)
        && this.formField.current_index === ""
      ) {
        this.isReadyOnlyField = false;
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
            itemStyles += `border-color: ${contentStyles[prop]}; border-style: solid; border-width: 1px;`;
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

  protected readonly empty = empty;
  protected readonly isObject = isObject;
  protected readonly isBoolean = isBoolean;
  protected readonly htmlentities = htmlentities;

  protected readonly strtolower = strtolower;
}
