import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { CurrentEventType, DynamicObjectType } from '@self-config/types';
import { empty, isArray, isObject, isString, trim } from '@self-config/utils/auxiliary';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from '../../../services/layout.service';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { AuthService } from '@self-config/services/auth.service';


@Component({
  selector: 'app-unable-to-attend-modal',
  templateUrl: './unable-to-attend-modal.component.html',
  styleUrls: ['./unable-to-attend-modal.component.css']
})
export class UnableToAttendModalComponent implements OnInit {
  formGroup: FormGroup = this.fb.group({});

  data: DynamicObjectType = {};
  modal_popups: DynamicObjectType = {};
  unable_to_attend_modal_title: SafeHtml = ''
  unable_to_attend_modal_subtitle: SafeHtml = ''
  unable_to_attend_modal_sub_text: SafeHtml = ''
  primary_color: string = '';
  headline_font: string = '';
  button_font: string = '';
  body_font: string = '';
  use_default_fonts: boolean = true;
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  show_access_code_input: boolean = false;
  isLoggedIn: boolean = false;
  current_event: CurrentEventType = {} as CurrentEventType;
  constructor(
    public activeModal: NgbActiveModal,
    private eventEmitterService: EventEmitterService,
    private fb: NonNullableFormBuilder,
    private baseService: BaseService,
    private authService: AuthService,
    private appPagesAccessService: AppPagesAccessService,
    private route: Router,
    private apiService: ApiService,
    private layoutService: LayoutService
  ) {
    this.buildForm();
  }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }
  buildForm() {
    this.formGroup = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  async buildTemplateData() {
    this.isLoggedIn = await this.authService.isLoggedIn();
    this.current_event = await this.baseService.currentEvent();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    this.modal_popups = (!empty(design_templates) && !empty(design_templates['modal_popups'])) ? design_templates['modal_popups'] : {};
    if (
      this.data
      && !empty(this.data)
      && isObject(this.data)
      && !empty(this.data['email'])
    ) {
      this.formGroup.patchValue({
        email: this.data['email']
      });
    }
    if (!empty(this.modal_popups)) {
      if (
        isString(this.modal_popups['unable_to_attend_modal_title'])
        && !empty(trim(this.modal_popups['unable_to_attend_modal_title']))
      ) {
        this.unable_to_attend_modal_title = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['unable_to_attend_modal_title']);
      }
      if (
        isString(this.modal_popups['unable_to_attend_modal_subtitle'])
        && !empty(trim(this.modal_popups['unable_to_attend_modal_subtitle']))
      ) {
        this.unable_to_attend_modal_subtitle = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['unable_to_attend_modal_subtitle']);
      }
      if (
        isString(this.modal_popups['unable_to_attend_modal_sub_text'])
        && !empty(trim(this.modal_popups['unable_to_attend_modal_sub_text']))
      ) {
        this.unable_to_attend_modal_sub_text = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['unable_to_attend_modal_sub_text']);
      }
    }
    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.body_font = currentTemplateGlobalStyles['body_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
  }

  dismiss() {
    this.activeModal.close();
    this.formGroup.reset()
  }

 
  handleSubmit() {
    if (this.formGroup.valid) {
      const no_enabled_authentication = (
        this.current_event
        && !empty(this.current_event)
        && !empty(this.current_event['attendee_authentication_types'])
        && isArray(this.current_event['attendee_authentication_types'])
        && this.current_event['attendee_authentication_types'].indexOf('none') > -1
      );
      
      if (this.appPagesAccessService.isAccessCodeEnabledForEvent || no_enabled_authentication) {
        if (this.isLoggedIn) {
          this.rsvpNoSubmit();
        } else {
          if (this.show_access_code_input) {
            this.rsvpNoSubmit();
          } else {
            this.requestAccessCode();
          }
        }
      } else {
        this.rsvpNoSubmit();
      }
    } else {
      Object.values(this.formGroup.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      })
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

  cancel() {
    this.dismiss();
    this.formGroup.reset()
  }



  requestAccessCode() {
    const formData = this.formGroup.value;
    this.authService.request_code(formData).subscribe({
      next: ({data}) => {
        if (data && isObject(data) && data['success_message']) {
          this.addAccessCodeInput();
        }
      },
      error: ({error}) => {
        if (error && error.errors && isObject(error.errors)) {
          this.eventEmitterService.emit({
            name: "display-errors",
            value: { errors: error.errors }
          })
        } else {
          this.eventEmitterService.emit({
            name: 'display-errors',
            value: {
              errors: {
                error: 'We could not complete your request at the moment. Please try again'
              }
            }
          });
        }
      }
    }
    );
  }

  addAccessCodeInput() {
    this.formGroup.addControl('access_code', new FormControl('', [Validators.required]));
    this.show_access_code_input = true;
  }

  rsvpNoSubmit() {
    const formData = this.formGroup.value;
    // pass the form data
    // call the endpoint for rsvpNo
    this.apiService.rsvp_no(formData).subscribe({
      next: ({data}) => {
        // console.log('data',data)
        //if the attendee data.id isn't empty and the registration status is RSVP No, take them to the rsvp NO page.
        const attendee = data.attendee
        const attendee_id = data.attendee.id
        const registration_status = data.attendee.registration_status
        this.activeModal.close();
        if (attendee && attendee_id && registration_status === "RSVP-NO") {
          return this.route.navigate(["/rsvp_no"])
        } else {
          return this.eventEmitterService.emit({
            name: "display-success",
            value: {
              ...data,
              redirectUrl: '/'
            }
          })
        }
      },
      error: ({error}) => {
        if (error && error.errors && isObject(error.errors)) {
          this.eventEmitterService.emit({
            name: "display-errors",
            value: { errors: error.errors }
          })
        } else {
          this.eventEmitterService.emit({
            name: 'display-errors',
            value: {
              errors: {
                error: 'We could not complete your request at the moment. Please try again'
              }
            }
          });
        }
      }
    }
    )
  }

  protected readonly empty = empty
}
