
import {Component, Input, OnInit} from '@angular/core';
import {
  AttendeeType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DynamicObjectType,
  FormFieldType
} from "@self-config/types";
import {FormBuilder, FormGroup} from "@angular/forms";
import {empty, htmlentities, isBoolean, isObject, isString} from '@self-config/utils/auxiliary';
import { SafeStyle } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';

@Component({
  selector: 'app-multi-line-text-input-field',
  templateUrl: './multi-line-text-input-field.component.html',
  styleUrls: ['./multi-line-text-input-field.component.css']
})
export class MultiLineTextInputFieldComponent implements OnInit{

  @Input('formFieldData') formField: FormFieldType  = {} as FormFieldType;
  @Input() attendeeFormGroupRef: any = FormGroup;
  @Input() currentIndex: string = "";
  @Input() attendeeData: AttendeeType = {} as AttendeeType;
  @Input() hasAttendeeTypeField: boolean = false;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;

  constructor(
    private baseService: BaseService,
    private fb: FormBuilder
  ) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();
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

}
