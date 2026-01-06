
import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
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
  trim, underscore
} from '@self-config/utils/auxiliary';
import { MatCheckboxChange } from "@angular/material/checkbox";
import {MatRadioChange} from "@angular/material/radio";
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';

@Component({
  selector: 'app-radio-checkbox-field',
  templateUrl: './radio-checkbox-field.component.html',
  styleUrls: ['./radio-checkbox-field.component.css'],
  encapsulation: ViewEncapsulation.None
})

export class RadioCheckboxFieldComponent implements OnInit {

  @Input('formFieldData') formField: FormFieldType = {} as FormFieldType;
  @Input() attendeeFormGroupRef: any = FormGroup;
  @Input() currentIndex: string = "";
  @Input() attendeeData: AttendeeType = {} as AttendeeType;
  @Input() hasAttendeeTypeField: boolean = false;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  contentLabelStyles: string = "";

  selectLabelStyles: string = "";

  constructor(
    private baseService: BaseService,
    private eventEmitterService: EventEmitterService
  ) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();

    if (
      !empty(this.selected_page_template_data)
    ) {
      const selectLabelAllowedStyles = ['font-family', 'font-size', 'font-weight', 'font-style', 'text-align', 'text-decoration'];

      if (
        isObject(this.selected_page_template_data['content_styles'])
        && !empty(this.selected_page_template_data['content_styles'])
      ) {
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
          });
          if (!empty(labelStyles)) {
            this.contentLabelStyles = labelStyles;
          }
        }
      }
    }
  }

  handleCheckboxChanges(event: MatCheckboxChange, formField: FormFieldType) {
    if (
      event
      && event.source
      && !empty(event.source)
      && !empty(event.source.name)
      && !empty(event.source.value)
    ) {
      const attendeeField = this.attendeeFormGroupRef.get(event.source.name);
      if (isArray(attendeeField.value)) {
        const optionValue = attendeeField.value;
        if (event.checked) {
          optionValue.push(event.source.value)
        } else {
          optionValue.splice(optionValue.indexOf(event.source.value), 1);
        }
        this.attendeeFormGroupRef.get(event.source.name)?.setValue(optionValue);
      } else {
        this.attendeeFormGroupRef.get(event.source.name)?.setValue(event.source.value);
      }
    }
   
    this.eventEmitterService.emit({ name: 'multi-checkbox-field-changed', value: {event, formField } });
    
  }
  
  handleRadioChanges(event: MatRadioChange, formField: FormFieldType) {
    this.eventEmitterService.emit({ name: 'radio-field-changed', value: {event, formField } });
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
  protected readonly underscore = underscore;
}
