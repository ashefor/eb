import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { DynamicObjectType } from '@self-config/types';
import { ApiService } from 'src/app/services/api.service';
import { BaseService } from '@self-config/services/base.service';
import { empty, inArray, isArray, isObject, isString, reindex, strtoupper } from '@self-config/utils/auxiliary';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';

@Component({
  selector: 'app-survey',
  templateUrl: './survey.component.html',
  styleUrls: ['./survey.component.css'],
})
export class SurveyComponent implements OnInit, OnDestroy {
  form: FormGroup = this.fb.group({});
  readonly destroy$ = new Subject<boolean>();
  user?: string;
  survey_id: string = '';
  multiSelectFormFieldItems: { [key: string]: Array<any> } = {};
  surveyData: DynamicObjectType = {};
  questions: DynamicObjectType[] = [];
  currentEventTemplate: DynamicObjectType = {};
  main_attendee_id: string = '';
  email: string = '';

  $body_background_type: string = 'image';
  $body_background_color: string = '';
  $body_background_image: string = '';
  $body_background_uploaded_image_height: number = 0;
  $body_background_uploaded_image_width: number = 0;
  $header_1_display: string = '';
  selected_template_page: string = '';
  $content_styles: DynamicObjectType = {};
  $general_content_styles: DynamicObjectType = {};
  $general_template_data: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  form_title: SafeHtml = ''
  $accent_color_1: string = '';
  $accent_color_2: string = '';
  $primary_color = '';
  $secondary_color = '';
  $headline_font: string = '';
  $body_font: string = '';
  $button_font: string = '';
  $body_styles = '';
  $current_event: DynamicObjectType = {};
  $site_pages_reindexed: any;

  constructor(
    private fb: NonNullableFormBuilder,
    private apiService: ApiService,
    private sessionService: SessionService,
    private eventEmitterService: EventEmitterService,
    private baseService: BaseService
  ) {}

  async ngOnInit(): Promise<void> {
    this.currentEventTemplate = await this.baseService.selectedPageTemplateData();
    this.survey_id = await this.sessionService.getItem('survey_id');
    // this.main_attendee_id = await this.sessionService.getItem('main_attendee_id')
    await this.buildTemplateData();
    await this.fetchAttendee();
    this.getSurveys();
  }

  ngOnDestroy(): void {
    this.destroy$.next(false);
    this.destroy$.complete();
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.$current_template_data = await this.baseService.selectedPageTemplateData();
    this.$current_event = await this.baseService.currentEvent();
    this.selected_template_page = await this.baseService.selectedTemplatePage();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});
    this.$general_template_design_settings = !empty(this.$current_template_data) && !empty(this.$current_template_data['general']) ? this.$current_template_data['general'] : {};

    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.$primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.$secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.$accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.$headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.$body_font = currentTemplateGlobalStyles['body_font'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.$button_font = currentTemplateGlobalStyles['button_font'];
      }
    }
    
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background_type'])) {
      this.$body_background_type = this.$current_template_data['body_style']['background_type'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.$current_template_data['header_1_style']['background_type'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.$general_template_data['header_1_style']['background_type'];
    }
    
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.$content_styles = this.$current_template_data['content_styles'];
    }
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['content_styles'])) {
      this.$general_content_styles = this.$general_template_data['content_styles'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background-color'])) {
      this.$body_background_color = this.$current_template_data['body_style']['background-color'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-color'])) {
      this.$body_background_color = this.$current_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-color'])) {
      this.$body_background_color = this.$general_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$accent_color_1)) {
      this.$body_background_color = this.$accent_color_1;
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background-image'])) {
      this.$body_background_image = this.$current_template_data['body_style']['background-image'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-image'])) {
      this.$body_background_image = this.$current_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-image'])) {
      this.$body_background_image = this.$general_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_design_settings['header_1']) && !empty(this.$general_template_design_settings['header_1']['background_image'])) {
      this.$body_background_image = this.$general_template_design_settings['header_1']['background_image'];
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['body_style']) &&
      !empty (this.$current_template_data['body_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$current_template_data['body_style']['uploaded_image_height'];
    } else if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$current_template_data['header_1_style']['uploaded_image_height'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$general_template_data['header_1_style']['uploaded_image_height'];
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['body_style']) &&
      !empty (this.$current_template_data['body_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$current_template_data['body_style']['uploaded_image_width'];
    } else if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$current_template_data['header_1_style']['uploaded_image_width'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$general_template_data['header_1_style']['uploaded_image_width'];
    }
    
    this.$body_styles = !empty(this.$header_1_display) ? `display: ${this.$header_1_display}` : "";
    if (!empty(this.$body_background_type)) {
      if (this.$body_background_type === 'solid-color' && !empty(this.$body_background_color)) {
        this.$body_styles = `background: ${this.$body_background_color}`
      } else if (this.$body_background_type === 'image' && !empty(this.$body_background_image)) {
        this.$body_styles = `background: url(${this.$body_background_image}); background-repeat: no-repeat; background-size: 100%; ${!empty(this.$body_background_color) ? 'background-color: ' + this.$body_background_color + ';' : ''}`;
      }
    }

    this.$site_pages_reindexed = !empty($current_client_event_template) && !empty($current_client_event_template['site_pages']) && isArray($current_client_event_template['site_pages']) ? reindex($current_client_event_template['site_pages'], 'slug') : {};

    if ((!empty(this.$current_template_data) && !empty(this.$current_template_data['form_title']))) {
      this.form_title = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['form_title']);
    }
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


  getSurveys() {
    const params = {
      attendee_id: this.main_attendee_id,
      survey_id: this.survey_id
    };
    this.apiService.fetch_survey(params).pipe(takeUntil(this.destroy$)).subscribe({
      next: ({data}) => {
        this.surveyData = data.survey_data;
        this.questions = this.surveyData['questions'];
        if (this.questions) {
          this.constructForm(this.questions);
        }
      },
      error: ({error}) => {
        this.eventEmitterService.emit({
          name: "display-errors",
          value: { errors: error }
        })
      }
    })

  }
  
  

  constructForm(questionsArray: Array<DynamicObjectType>) {
    for (const control of questionsArray) {
      const validators = [];
      let checkboxControls = [];
      if (control['type'] == 'checkbox') {
        checkboxControls = control['options'].map((option: any) => {
          return new FormControl(([control['answer']]).some((o) => o == option), [this.validateCheckbox(control)]);
        });
        this.form.addControl(control['id'], this.fb.array(checkboxControls));
        this.updateMultiSelectFormFields(control['id'], []);
      } else {
        if (control['required'] == 'Yes') {
          validators.push(Validators.required);
        }
        this.form.addControl(control['id'], new FormControl(control['answer'], validators));
      }
    }
  }

  updateMultiSelectFormFields(key: string, value: Array<any>) {
    this.multiSelectFormFieldItems[key] = value;
  }

  buildFormArray(id: string): FormArray {
    return this.form.controls[id] as FormArray;
  }

   validateCheckbox(value: any ) {
     return (control: AbstractControl): ValidationErrors | null => {
      const selected = this.form.get(value.id)?.value as Array<boolean> || [];
      if (value.required == 'Yes' && !selected.includes(true)) {
        return { invalid : false, }
      }
      return null;
    }
  }

  hasInputError(model: string) {
    const control = this.form.get(model);
    return control?.invalid && (control?.dirty || control?.touched);
  }

  markAllControlsAsDirty(abstractControls: AbstractControl[]): void {
    abstractControls.forEach(abstractControl => {
      if (abstractControl instanceof FormControl) {
        (abstractControl as FormControl).markAsDirty();
        (abstractControl as FormControl).updateValueAndValidity({ onlySelf: true });
      } else if (abstractControl instanceof FormGroup) {
        this.markAllControlsAsDirty(Object.values((abstractControl as FormGroup).controls));
      } else if (abstractControl instanceof FormArray) {
        this.markAllControlsAsDirty((abstractControl as FormArray).controls);
      }
    });
  }
/* 
  hasCheckboxLabelError(label: any) {
    return label.required == 'Yes' && !(this.form.get(label.id)?.value as Array<boolean>).includes(true)
  } */

  /* fetchSurvey() {
    this.overlaySpinnerService.displaySpinnerMessage('');
    this.service.getSurvey(this.user!, this.survey_id!).pipe().subscribe({
      next: (res) => {
        this.surveyDetails = res;
        this.constructForm(res.questions);
        if (!this.surveyDetails.attendee_can_edit_response) {
          this.form.disable();
        }
      }
    })
  }
 */
  onChange(answers: Array<any>, key: string) {
    const formvalue = this.form.get(key)?.value as Array<boolean>;
    const array = answers.filter((a, indx) => formvalue[indx]);
    this.updateMultiSelectFormFields(key, array);
  }

  
  
  onSubmit() {
    const formValue = this.form.value
    Object.keys(this.multiSelectFormFieldItems).forEach(key => {
      if (key in formValue) {
        formValue[key] = this.multiSelectFormFieldItems[key]
      }
    })
      const parameters = {
        answers: formValue,
        attendee: {
          id: this.main_attendee_id
        },
        survey_id: this.survey_id,
      }
      this.apiService.survey_submit(parameters, this.survey_id).pipe(takeUntil(this.destroy$)).subscribe({
        next: ({data}) => {
          this.sessionService.removeItem('survey_id');
          this.eventEmitterService.emit({
            name: "display-success",
            value: {
              ...data,
              redirectUrl: "/"
            }
          })
        }, error: ({error}) => {
          this.eventEmitterService.emit({
            name: "display-errors",
            value: { errors: error.errors }
          })
        }
      })
  }

  async fetchAttendee() {
    const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
    if (!empty(authSessionUser)) {
      if (
        isObject(authSessionUser)
        && !empty(authSessionUser['main_attendee_id'])
        && isString(authSessionUser['main_attendee_id'])
      ) {
        this.main_attendee_id = authSessionUser['main_attendee_id']
      }
    }
  }

  protected readonly empty = empty
  protected readonly isString = isString
  protected readonly is_array = isArray
  protected readonly isObject = isObject
  protected readonly in_array = inArray
  protected readonly strtoupper = strtoupper
}
