import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { catchError, forkJoin, from, lastValueFrom, Observable, Observer, of, map, switchMap, throwError } from 'rxjs';
import { fromPromise } from 'rxjs/internal/observable/innerFrom';
import { BaseService } from '@self-config/services/base.service';
import { ApiService } from 'src/app/services/api.service';
import {
  RegistrationConfirmedModalComponent
} from 'src/app/shared-platform-components/modals/registration-confirmed-modal/registration-confirmed-modal.component';
import {
  RegistrationSavedModalComponent
} from 'src/app/shared-platform-components/modals/registration-saved-modal/registration-saved-modal.component';
import {
  ActivatedVisaDietaryAndSpecialRequestInfoGroups,
  AttendeeFieldType,
  AttendeeType,
  buildFormFieldsReturnType,
  CurrentClientEventTemplateType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DynamicObjectType,
  FileUploadPreSignedUrlType,
  FormFieldType,
  FormSubmissionActionType,
  ImageFileTypes,
  RegistrationStatusTypes,
  FormFieldConstraint,
  FormFieldVisibilityConstraintType,
  FormConstraintAllFieldsDataType,
  FormConstraintPersonalInfoAllFieldsDataType,
  CarouselMedia,
  CONTENT_SWITCH_CAROUSEL_CONFIG,
  DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE,
  BASE_CONTENT_SWITCH_CAROUSEL_CONFIG,
} from '@self-config/types';
import {
  count,
  empty,
  inArray,
  isArray,
  isBoolean,
  isObject,
  isString,
  makeRandomString,
  reindex,
  str_replace,
  strtolower,
  strtoupper,
  trim,
  underscore
} from '@self-config/utils/auxiliary';
import { MatRadioChange } from '@angular/material/radio';
import { RegistrationUpdatedModalComponent } from 'src/app/shared-platform-components/modals/registration-updated-modal/registration-updated-modal.component';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { EventData } from '@self-config/services/event.class';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { OverlaySpinnerService } from '@self-config/services/overlay-spinner.service';
import { SessionService } from '@self-config/services/session.service';
import { MatSelectChange } from "@angular/material/select";
import FormConstraints, { FormConstraintsProps } from "@self-config/interfaces/form-constraints";
import { LayoutService } from 'src/app/services/layout.service';
import { SwiperOptions } from 'swiper/types';

@Component({
  selector: 'app-personal-information',
  templateUrl: './personal-information.component.html',
  styleUrls: ['./personal-information.component.css']
})
export class PersonalInformationComponent implements OnInit, FormConstraints, FormConstraintsProps {
  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  current_event_metadata: DynamicObjectType = {} as DynamicObjectType;
  current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  $general_template_design_settings: DynamicObjectType = {};
  templateBody: SafeHtml = "";
  headerLeftLogo: SafeHtml = ``;
  headerRightLogo: SafeHtml = ``;
  headerSubText: SafeHtml = "";
  contentLabelStyles: string = "";
  contentLabelStylesObj: DynamicObjectType = {};
  registrationTitleWrapperStyles: string = "";
  submitButtonContainerStyles: string = "";

  headShotLabelHtml: SafeHtml = "";
  pageTitle: SafeHtml = "";
  submitButton: SafeHtml = "";
  contact_info_heading_text: SafeHtml = '';
  bio_heading_text: SafeHtml = '';
  credential_info_text: SafeHtml = '';
  dietary_concern_heading_text: SafeHtml = '';
  special_request_heading_text: SafeHtml = '';
  sizing_heading_text: SafeHtml = '';
  social_heading_text: SafeHtml = '';
  sizing_info_text: SafeHtml = '';
  additional_guest_heading_text: SafeHtml = '';
  social_sub_text: SafeHtml = '';
  submitButtonStyles: string = "";
  contentContainerStyles: string = "";
  contentHeadshotButtonStyles: string = "";
  contentHeaderDividerStyles: string = "";
  registration_text: SafeHtml = '';
  required_text: SafeHtml = '';

  primary_color: string = '';
  secondary_color: string = '';
  accent_color_1: string = '';
  accent_color_2: string = '';
  neutral_color_1: string = '';
  neutral_color_2: string = '';
  headline_font: string = '';
  button_font: string = '';
  body_font: string = '';

  back_button_styles: DynamicObjectType = {};
  save_button_styles: DynamicObjectType = {};
  continue_button_styles: DynamicObjectType = {};

  pageBackgroundImage: string = "https://d3bp9g7eptramp.cloudfront.net/self_config/assets/images/nfl_generic_app_only_template_blue_bg.jpg";
  pageBackgroundColor: string = "";
  isPageBackgroundImageType = false;

  existing_attendee: AttendeeType = {} as AttendeeType
  existing_guest_attendees: Array<AttendeeType> = []
  logged_in_user: AttendeeType = {} as AttendeeType
  attendeeForm: FormGroup = new FormGroup({});

  hasAttendeeTypeField = false;

  mainAttendeeFormFields: Array<FormFieldType> = [];
  mainAttendeeFormFieldsAttendeeData: AttendeeType = {} as AttendeeType;

  protected readonly String = String;

  formData = new FormData();

  uploadFileType: ImageFileTypes = "image/png";

  postErrors: DynamicObjectType = {};
  groupedFields!: { [key: string]: any[]; };
  originalGroupedFields!: { [key: string]: any[]; };
  isMainAttendee = false;
  save_and_complete_enabled: boolean = false;
  has_next_page: boolean = false;

  activatedDietaryAndSpecialRequestInfoGroups: ActivatedVisaDietaryAndSpecialRequestInfoGroups = {
    specialRequestInfoGroup: false,
    dietaryRestrictionInfoGroup: false,
    visaTravelInfoGroup: false,
  };

  activatedAttendeeTypeGroups = {
    clubEmployee: false,
    nhlEmployee: false,
    defaultEmployee: false
  }

  filtered_contact_info: FormFieldType[] = [];
  default_info_fields: FormFieldType[] = [];
  other_form_fields_machine_names: string[] = [];
  club_employee_fields: FormFieldType[] = [];
  nhl_employee_fields: FormFieldType[] = [];
  guest_vendor_partner_fields: FormFieldType[] = [];
  show_other_responsibility = false;

  form_fields_constraints: Array<FormFieldConstraint> = [];
  isFormConstraintSelectFieldOpened: boolean = false;
  isFormConstraintSelectAndRadioFieldsChanged: boolean = false;
  use_default_fonts: boolean = true;
  default_heading_text_styles: DynamicObjectType = {};

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  personal_info_header_media_group_type = 'text';
  personal_info_content_switch_image: SafeHtml = '';
  personal_info_content_switch_video: SafeUrl = '';

  contact_info_media_group_type = 'text';
  contact_info_content_switch_image: SafeHtml = '';
  contact_info_content_switch_video: SafeUrl = '';

  credential_info_media_group_type = 'text';
  credential_info_content_switch_image: SafeHtml = '';
  credential_info_content_switch_video: SafeUrl = '';

  bio_group_content_type = 'text';
  bio_content_switch_image: SafeHtml = '';
  bio_content_switch_video: SafeUrl = '';

  social_group_content_type = 'text';
  social_content_switch_image: SafeHtml = '';
  social_content_switch_video: SafeUrl = '';

  dietary_concern_group_content_type = 'text';
  dietary_concern_content_switch_image: SafeHtml = '';
  dietary_concern_content_switch_video: SafeUrl = '';

  special_request_group_content_type = 'text';
  special_request_content_switch_image: SafeHtml = '';
  special_request_content_switch_video: SafeUrl = '';

  sizing_info_group_content_type = 'text';
  sizing_info_content_switch_image: SafeHtml = '';
  sizing_info_content_switch_video: SafeUrl = '';

  additional_guest_group_content_type = 'text';
  additional_guest_content_switch_image: SafeHtml = '';
  additional_guest_content_switch_video: SafeUrl = '';

  personal_info_top_content_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  personalInfoTopInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  contact_info_section_content_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  contactInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  credential_info_section_content_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  credentialInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  bio_info_section_content_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  bioCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  social_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  socialContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  dietary_concern_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  dietaryConcernContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  special_request_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  specialRequestConcernContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  sizing_info_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  sizingInfoConcernContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  additional_guest_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  additionalGuestConcernContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;
  isLoadingForm: boolean = true;

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(
    private baseService: BaseService,
    private fb: FormBuilder,
    private httpRequestService: HttpRequestService,
    private eventEmitterService: EventEmitterService,
    private toastrService: ToastrService,
    private overlaySpinnerService: OverlaySpinnerService,
    private router: Router,
    private sessionService: SessionService,
    private apiService: ApiService,
    private modalService: NgbModal,
    private appPagesAccessService: AppPagesAccessService,
    private layoutService: LayoutService
  ) { }

  async ngOnInit() {
    this.current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(this.current_client_event_template) && !empty(this.current_client_event_template['lasted_updated_global_styling']) ? this.current_client_event_template['lasted_updated_global_styling'] : 0;
    this.has_next_page = await this.appPagesAccessService.hasRegistrationNextPage();
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();
    this.fetchAttendee();
    this.listenToDietaryConcernsChanges();
    this.listenToAttendeeTypeChanges();
    this.listenToTeamAffiliationChanges();
    this.listenToAreaOfResponsibilityChanges();
    this.listenToFormFieldsConstraintsChanges();
  }

  buildTemplateFromPromise() {
    fromPromise(this.buildTemplateData())
      .subscribe({
        next: (responseData: buildFormFieldsReturnType) => {
          if (!empty(responseData) && isObject(responseData)) {
            this.mainAttendeeFormFields = responseData.attendeeFormFields;
            this.groupedFields = this.groupBy(this.mainAttendeeFormFields, 'new_attendee_form_group');
            this.originalGroupedFields = !empty(this.groupedFields) ? JSON.parse(JSON.stringify(this.groupedFields)) : [];
            this.hasAttendeeTypeField = responseData.hasAttendeeTypeField;
            this.mainAttendeeFormFieldsAttendeeData = responseData.attendeeData;

            this.buildOtherTemplateFormFields();
          }
          if (
            this.attendeeForm
            && this.attendeeForm.value
            && !empty(this.mainAttendeeFormFieldsAttendeeData)
            && isString(this.mainAttendeeFormFieldsAttendeeData['email'])
            && !empty(trim(this.mainAttendeeFormFieldsAttendeeData['email']))
            && this.attendeeForm.value.hasOwnProperty('email')
          ) {
            this.attendeeForm.get('email')?.setValue(this.mainAttendeeFormFieldsAttendeeData['email'])
          }
          this.checkAndBuildDietaryAndSpecialConcernsForm();
          this.checkAndBuildFormFieldsConstraintsControlFieldsForm(true);
          this.checkAndBuildAttendeeTypeForm();
          this.checkAndBuildOtherResponsibilityForm();
          this.isLoadingForm = false;
        },
        error: (err) => {
          console.error("error occurred building form fields - ", err)
          this.isLoadingForm = false;
        }
      });
  }

  buildOtherTemplateFormFields() {
    if (this.groupedFields && !empty(this.groupedFields)) {
      const extra_fields = ['guest partner vendor field', 'club employee field', 'other areas of responsibility field'];
      const contact_info = (
        !empty(this.groupedFields['contact information'])
        && isArray(this.groupedFields['contact information'])
      ) ? this.groupedFields['contact information'] : [];
      if (!empty(contact_info)) {
        const filtered_contact_info = contact_info.filter((field: FormFieldType) => (
          field
          && (!inArray(field.attendee_form_group, extra_fields)
          )));
        const other_form_fields = this.groupedFields['contact information']
          .filter((formField) => (
            (formField
              && !empty(formField.attendee_form_group)
              && isArray(formField.attendee_form_group)
              && inArray('other areas of responsibility field', formField.attendee_form_group)
              && formField.machine_name !== "attendee_type"
            )
          ))
        const club_employee_fields = this.groupedFields['contact information'].filter((formField) => (
          (formField
            && !empty(formField.attendee_form_group)
            && isArray(formField.attendee_form_group)
            && inArray('club employee field', formField.attendee_form_group)
            && formField.machine_name !== "attendee_type"
          )
        ))
        const partners_vendor_fields = this.groupedFields['contact information'].filter((formField: FormFieldType) => (
          (
            formField
            && !empty(formField.attendee_form_group)
            && isArray(formField.attendee_form_group)
            && inArray('guest partner vendor field', formField.attendee_form_group)
            && formField.machine_name !== "attendee_type"
          )
        ))
        const re_indexed_cbm_fields = club_employee_fields.map((formField) => {
          if (formField && !empty(formField)) {
            return {
              ...formField,
              show_in_cbm_form: true
            }
          }
        }).concat(other_form_fields)
        this.filtered_contact_info = filtered_contact_info;
        this.club_employee_fields = this.sortEventAttendeeFields(re_indexed_cbm_fields, 'idx_frontend') as FormFieldType[];
        this.nhl_employee_fields = this.sortEventAttendeeFields(filtered_contact_info, 'idx_frontend') as FormFieldType[];
        this.guest_vendor_partner_fields = this.sortEventAttendeeFields(partners_vendor_fields, 'idx_frontend') as FormFieldType[];
        this.default_info_fields = this.sortEventAttendeeFields(filtered_contact_info, 'idx_frontend') as FormFieldType[];
        this.other_form_fields_machine_names = other_form_fields.map((formField) => {
          if (formField && !empty(formField)) {
            return formField.machine_name;
          }
        })
      }
    }
  }

  fetchLoggedInUserData() {
    return from(this.sessionService.getItem(this.sessionService.authSessionUserKey)).pipe(
      switchMap(authSessionUser => {
        let logged_in_attendee_id: string = '';
        if (!empty(authSessionUser)) {
          if (
            isObject(authSessionUser)
            && !empty(authSessionUser['logged_in_attendee_id'])
            && isString(authSessionUser['logged_in_attendee_id'])
          ) {
            logged_in_attendee_id = authSessionUser['logged_in_attendee_id']
          }
        }

        return this.apiService.getAttendeeById(logged_in_attendee_id);
      }),
      catchError(error => {
        console.error('Error occurred while getting session user', error);
        return of({ success: false, data: {} as AttendeeType });
      })
    );
  }

  fetchAttendee() {
    return this.apiService.attendee.subscribe({
      next: (attendee) => {
        this.existing_attendee = attendee;
        this.fetchLoggedInUserData().subscribe({
          next: (response) => {
            if (
              !empty(response)
              && !empty(response.success)
              && !empty(response.data)
            ) {
              this.logged_in_user = response.data;
              this.buildTemplateFromPromise();
              if (!empty(attendee)) {
                if (empty(attendee['invitation_id'])) {
                  this.isMainAttendee = true;
                } else {
                  this.isMainAttendee = false;
                }
              } else {
                this.isMainAttendee = false;
              }
            }
          },
          error: ({ error }) => {
          }
        });

      },
      error: ({ error }) => {
      }
    })
  }

  listenToDietaryConcernsChanges() {
    return null;
    this.eventEmitterService.on('radio-field-changed', ({ event, formField }: { event: MatRadioChange, formField: FormFieldType }) => {
      const is_dietary_restrictions_control_control_field = (
        formField
        && !empty(formField.dietary_restrictions_control)
        && isString(formField.dietary_restrictions_control)
        && strtolower(trim(formField.dietary_restrictions_control)) === 'yes'
      );

      const is_special_request_control_control_field = (
        formField
        && !empty(formField.special_request_control)
        && isString(formField.special_request_control)
        && strtolower(trim(formField.special_request_control)) === 'yes'
      );

      if (
        is_dietary_restrictions_control_control_field
        || is_special_request_control_control_field
      ) {
        return this.checkAndBuildDietaryAndSpecialConcernsForm();
      }
      return false;
    });
  }

  listenToFormFieldsConstraintsChanges() {
    this.eventEmitterService.on('radio-field-changed', ({ event, formField }: { event: MatRadioChange, formField: FormFieldType }) => {
      this.isFormConstraintSelectAndRadioFieldsChanged = true;
      const matched_form_fields_constraints_control_field = (
        formField
        && !empty(formField.machine_name)
        && isString(formField.machine_name)
        && !empty(this.form_fields_constraints)
      ) ? this.form_fields_constraints.find((formFieldConstraint) => (
        (
          formFieldConstraint
          && !empty(formFieldConstraint.field)
          && isString(formFieldConstraint.field)
          && strtolower(trim(formFieldConstraint.field)) === strtolower(trim(formField.machine_name))
        )
      )) : null;

      if (matched_form_fields_constraints_control_field && !empty(matched_form_fields_constraints_control_field)) {
        return this.checkAndBuildFormFieldsConstraintsControlFieldsForm();
      }
    });

    this.eventEmitterService.on('select-field-changed', ({ event, formField }: { event: MatSelectChange, formField: FormFieldType }) => {

      if (this.isFormConstraintSelectFieldOpened) {
        this.isFormConstraintSelectAndRadioFieldsChanged = true;
        const matched_form_fields_constraints_control_field = (
          formField
          && !empty(formField.machine_name)
          && isString(formField.machine_name)
          && !empty(this.form_fields_constraints)
        ) ? this.form_fields_constraints.find((formFieldConstraint) => (
          (
            formFieldConstraint
            && !empty(formFieldConstraint.field)
            && isString(formFieldConstraint.field)
            && strtolower(trim(formFieldConstraint.field)) === strtolower(trim(formField.machine_name))
          )
        )) : null;

        if (matched_form_fields_constraints_control_field && !empty(matched_form_fields_constraints_control_field)) {
          return this.checkAndBuildFormFieldsConstraintsControlFieldsForm();
        }
      }
      return false;
    });

    this.eventEmitterService.on('select-field-opened', ({ event, formField }: { event: MatSelectChange, formField: FormFieldType }) => {
      this.isFormConstraintSelectFieldOpened = true;
    });
  }

  listenToAttendeeTypeChanges() {
    return null;
    this.eventEmitterService.on('select-field-changed', ({ event, formField }: { event: MatRadioChange, formField: FormFieldType }) => {
      const attendee_type_control = (
        formField
        && !empty(formField['attendee_type_control'])
        && isString(formField['attendee_type_control'])
        && strtolower(trim(formField['attendee_type_control'])) === 'yes'
      );
      if (
        attendee_type_control
      ) {
        return this.checkAndBuildAttendeeTypeForm();
      }
      return false;
    });
  }

  listenToTeamAffiliationChanges() {
    return null;
    this.eventEmitterService.on('select-field-changed', ({ event, formField }: { event: MatRadioChange, formField: FormFieldType }) => {
      const teamAffiliationField = (
        formField
        && !empty(formField['machine_name'])
        && isString(formField['machine_name'])
        && strtolower(trim(formField['machine_name'])) === 'team'
      );
      if (
        teamAffiliationField
        && this.activatedAttendeeTypeGroups.clubEmployee
      ) {
        const postData: FormFieldType = (this.attendeeForm as FormGroup).value;
        if (
          postData
          && postData[strtolower(trim(formField['machine_name']))]
          && isString(postData[strtolower(trim(formField['machine_name']))])
          && !empty(trim(postData[strtolower(trim(formField['machine_name']))]))
        ) {
          this.attendeeForm.get('company')?.setValue(trim(postData[strtolower(trim(formField['machine_name']))]));
        }
      }
    });
  }

  listenToAreaOfResponsibilityChanges() {
    return null;
    this.eventEmitterService.on('select-field-changed', ({ event, formField }: { event: MatRadioChange, formField: FormFieldType }) => {
      const area_of_responsibility_control = (
        formField
        && !empty(formField['area_of_responsibility_control'])
        && isString(formField['area_of_responsibility_control'])
        && strtolower(trim(formField['area_of_responsibility_control'])) === 'yes'
      );
      if (
        area_of_responsibility_control &&
        this.activatedAttendeeTypeGroups.clubEmployee
      ) {
        return this.checkAndBuildOtherResponsibilityForm();
      }
      return false;
    });
  }

  resetFormControls(fields: FormFieldType[]) {
    fields.forEach((formField) => {
      if (formField && !empty(formField) && !empty(formField['machine_name']) && (formField['machine_name'] !== "attendee_type")) {
        this.attendeeForm.get(formField.machine_name)?.reset();
        this.attendeeForm.get(formField.machine_name)?.removeValidators([Validators.required]);
        this.attendeeForm.updateValueAndValidity();
      }
    })
  }

  addFormControlsValidators(fields: FormFieldType[]) {
    fields.forEach((formField) => {
      if (formField && !empty(formField)) {
        this.attendeeForm.get(formField.machine_name)?.reset();
        this.attendeeForm.get(formField.machine_name)?.addValidators([Validators.required]);
        this.attendeeForm.updateValueAndValidity();
      }
    })
  }

  checkAndBuildAttendeeTypeForm() {
    return null;
    const postData: DynamicObjectType = (this.attendeeForm as FormGroup).value;
    let attendee_type_control_field = null;
    let area_of_responsibility_control_field = null;
    if (
      this.groupedFields
      && !empty(this.groupedFields)
    ) {
      if (!empty(this.groupedFields['contact information'])) {
        attendee_type_control_field = this.groupedFields['contact information']
          .find((formField) => (
            (formField
              && !empty(formField.attendee_type_control)
              && isString(formField.attendee_type_control)
              && strtolower(trim(formField.attendee_type_control)) === 'yes'
            )
          ));
      }
    }
    if (
      this.groupedFields
      && !empty(this.groupedFields)
    ) {
      if (!empty(this.groupedFields['contact information'])) {
        area_of_responsibility_control_field = this.groupedFields['contact information']
          .find((formField) => (
            (formField
              && !empty(formField['area_of_responsibility_control'])
              && isString(formField['area_of_responsibility_control'])
              && strtolower(trim(formField['area_of_responsibility_control'])) === 'yes'
            )
          ));
      }
    }
    if (
      attendee_type_control_field
      && !empty(attendee_type_control_field)
      && attendee_type_control_field.machine_name
    ) {

      if (
        postData[attendee_type_control_field.machine_name]
        && isString(postData[attendee_type_control_field.machine_name])
        && strtolower(trim(postData[attendee_type_control_field.machine_name])) === "club employee"
      ) {
        this.activatedAttendeeTypeGroups.clubEmployee = true;
        this.activatedAttendeeTypeGroups.nhlEmployee = false;
        this.activatedAttendeeTypeGroups.defaultEmployee = false;
      } else if (
        postData[attendee_type_control_field.machine_name]
        && isString(postData[attendee_type_control_field.machine_name])
        && strtolower(trim(postData[attendee_type_control_field.machine_name])) === "nhl employee"
      ) {
        this.activatedAttendeeTypeGroups.nhlEmployee = true;
        this.activatedAttendeeTypeGroups.clubEmployee = false;
        this.activatedAttendeeTypeGroups.defaultEmployee = false;
        this.attendeeForm.get('company')?.setValue("NHL");
      } else if (
        !(
          postData[attendee_type_control_field.machine_name]
          && isString(postData[attendee_type_control_field.machine_name])
          && !empty(trim(postData[attendee_type_control_field.machine_name]))
        )
      ) {
        this.activatedAttendeeTypeGroups.defaultEmployee = false;
        this.activatedAttendeeTypeGroups.clubEmployee = false;
        this.activatedAttendeeTypeGroups.nhlEmployee = false;
        this.attendeeForm.get('company')?.reset();
      } else {
        this.activatedAttendeeTypeGroups.defaultEmployee = true;
        this.activatedAttendeeTypeGroups.clubEmployee = false;
        this.activatedAttendeeTypeGroups.nhlEmployee = false;
      }
    }

    if (this.activatedAttendeeTypeGroups.clubEmployee) {
      this.default_info_fields = this.sortEventAttendeeFields(this.filtered_contact_info.concat(this.club_employee_fields), 'idx_frontend') as FormFieldType[];
    } else if (this.activatedAttendeeTypeGroups.nhlEmployee) {
      this.default_info_fields = this.sortEventAttendeeFields(this.filtered_contact_info, 'idx_frontend') as FormFieldType[];

      // placeholder for nhl employee specific fields group

    } else if (this.activatedAttendeeTypeGroups.defaultEmployee) {
      this.default_info_fields = this.sortEventAttendeeFields(this.filtered_contact_info.concat(this.guest_vendor_partner_fields), 'idx_frontend') as FormFieldType[];
    } else {
      this.default_info_fields = this.sortEventAttendeeFields(this.filtered_contact_info, 'idx_frontend') as FormFieldType[];
    }
  }

  reInitializeCBMFieldsWithOtherAreaOfResponsibility(value: boolean) {
    this.club_employee_fields = this.club_employee_fields.map((formField) => {
      if (formField && !empty(formField)) {
        if (inArray(formField.machine_name, this.other_form_fields_machine_names)) {
          return {
            ...formField,
            show_in_cbm_form: value
          }
        }
      }
      return formField
    })
    this.default_info_fields = this.sortEventAttendeeFields(this.filtered_contact_info.concat(this.club_employee_fields), 'idx_frontend') as FormFieldType[];
  }

  checkAndBuildOtherResponsibilityForm() {
    return null;
    const postData: DynamicObjectType = (this.attendeeForm as FormGroup).value;
    let area_of_responsibility_control_field = null;
    if (
      this.groupedFields
      && !empty(this.groupedFields)
    ) {
      if (!empty(this.groupedFields['contact information'])) {
        area_of_responsibility_control_field = this.groupedFields['contact information']
          .find((formField) => (
            (formField
              && !empty(formField['area_of_responsibility_control'])
              && isString(formField['area_of_responsibility_control'])
              && strtolower(trim(formField['area_of_responsibility_control'])) === 'yes'
            )
          ));
      }
    }
    if (
      area_of_responsibility_control_field
      && !empty(area_of_responsibility_control_field)
      && area_of_responsibility_control_field.machine_name
    ) {
      if (
        postData[area_of_responsibility_control_field.machine_name]
        && isArray(postData[area_of_responsibility_control_field.machine_name])
        && inArray('Other', postData[area_of_responsibility_control_field.machine_name])
      ) {
        this.reInitializeCBMFieldsWithOtherAreaOfResponsibility(true)
      } else {
        this.reInitializeCBMFieldsWithOtherAreaOfResponsibility(false)
      }
    }
  }


  checkAndBuildDietaryAndSpecialConcernsForm() {
    return null;
    const postData: DynamicObjectType = (this.attendeeForm as FormGroup).value;
    let dietary_restrictions_control_control_field = null;
    let special_request_control_control_field = null;
    if (
      this.groupedFields
      && !empty(this.groupedFields)
    ) {
      if (!empty(this.groupedFields['Dietary Info No'])) {
        dietary_restrictions_control_control_field = this.groupedFields['Dietary Info No']
          .find((formField) => (
            (formField
              && !empty(formField.dietary_restrictions_control)
              && isString(formField.dietary_restrictions_control)
              && strtolower(trim(formField.dietary_restrictions_control)) === 'yes'
            )
          ));
      }

      if (!empty(this.groupedFields['Special Request Info No'])) {
        special_request_control_control_field = this.groupedFields['Special Request Info No']
          .find((formField) => (
            (formField
              && !empty(formField.special_request_control)
              && isString(formField.special_request_control)
              && strtolower(trim(formField.special_request_control)) === 'yes'
            )
          ));
      }
    }

    if (
      dietary_restrictions_control_control_field
      && !empty(dietary_restrictions_control_control_field)
      && dietary_restrictions_control_control_field.machine_name
    ) {
      if (
        postData[dietary_restrictions_control_control_field.machine_name]
        && isString(postData[dietary_restrictions_control_control_field.machine_name])
        && strtolower(trim(postData[dietary_restrictions_control_control_field.machine_name])) === "yes"
      ) {
        this.activatedDietaryAndSpecialRequestInfoGroups.dietaryRestrictionInfoGroup = true;
      } else {
        this.activatedDietaryAndSpecialRequestInfoGroups.dietaryRestrictionInfoGroup = false;
      }
    }
    if (
      special_request_control_control_field
      && !empty(special_request_control_control_field)
      && special_request_control_control_field.machine_name
    ) {
      if (
        postData[special_request_control_control_field.machine_name]
        && isString(postData[special_request_control_control_field.machine_name])
        && strtolower(trim(postData[special_request_control_control_field.machine_name])) === "yes"
      ) {
        this.activatedDietaryAndSpecialRequestInfoGroups.specialRequestInfoGroup = true;
      } else {
        this.activatedDietaryAndSpecialRequestInfoGroups.specialRequestInfoGroup = false;
      }
    }

  }

  checkAndBuildFormFieldsConstraintsControlFieldsForm(is_initial_load: boolean = false) {
    const allFieldsData: FormConstraintPersonalInfoAllFieldsDataType = {
      allSpecialRequestsInfoFields: [],
      allSpecialRequestsInfoYesFields: [],
      allSpecialRequestsInfoNoFields: [],
      allDietaryRestrictionsInfoFields: [],
      allDietaryRestrictionsInfoNoFields: [],
      allDietaryRestrictionsInfoYesFields: [],
      allSocialsFields: [],
      allContactInfoFields: [],
      allAttendeeInfoFields: [],
      allBioFields: [],
      allCredentialInfoFields: [],
      allSizingPreferenceFields: [],
      allAdditionalGuestFields: [],
    }

    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Special Request Info'])) {
      allFieldsData.allSpecialRequestsInfoFields = this.originalGroupedFields['Special Request Info'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Special Request Info No'])) {
      allFieldsData.allSpecialRequestsInfoNoFields = this.originalGroupedFields['Special Request Info No'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Special Request Info Yes'])) {
      allFieldsData.allSpecialRequestsInfoYesFields = this.originalGroupedFields['Special Request Info Yes'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Dietary Info'])) {
      allFieldsData.allDietaryRestrictionsInfoFields = this.originalGroupedFields['Dietary Info'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Dietary Info No'])) {
      allFieldsData.allDietaryRestrictionsInfoNoFields = this.originalGroupedFields['Dietary Info No'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Dietary Info Yes'])) {
      allFieldsData.allDietaryRestrictionsInfoYesFields = this.originalGroupedFields['Dietary Info Yes'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Attendee Info'])) {
      allFieldsData.allAttendeeInfoFields = this.originalGroupedFields['Attendee Info'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['contact information'])) {
      allFieldsData.allContactInfoFields = this.originalGroupedFields['contact information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Bio'])) {
      allFieldsData.allBioFields = this.originalGroupedFields['Bio'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Credential Info'])) {
      allFieldsData.allCredentialInfoFields = this.originalGroupedFields['Credential Info'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Socials'])) {
      allFieldsData.allSocialsFields = this.originalGroupedFields['Socials'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Sizing Preference'])) {
      allFieldsData.allSizingPreferenceFields = this.originalGroupedFields['Sizing Preference'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['additional guest'])) {
      allFieldsData.allAdditionalGuestFields = this.originalGroupedFields['additional guest'];
    }

    if (!empty(this.form_fields_constraints)) {
      this.form_fields_constraints.forEach((formFieldsConstraintControlField) => {

        const pageHasConstraintField = (
          this.mainAttendeeFormFields
          && this.mainAttendeeFormFields
          && isArray(this.mainAttendeeFormFields)
          && !empty(this.mainAttendeeFormFields)
        ) ? this.mainAttendeeFormFields.find((formField) => (
          (
            formField
            && formField.machine_name
            && formField.machine_name === formFieldsConstraintControlField.field
          )
        )) : null;
        if (
          pageHasConstraintField
          && pageHasConstraintField.machine_name
          && !empty(formFieldsConstraintControlField.field)
          && isString(formFieldsConstraintControlField.field)
          && !empty(formFieldsConstraintControlField.visibility_constraints)
          && isArray(formFieldsConstraintControlField.visibility_constraints)
        ) {
          formFieldsConstraintControlField.visibility_constraints.forEach((visibilityConstraint) => {
            if (
              Object.prototype.hasOwnProperty.call(visibilityConstraint, 'value')
              && !empty(visibilityConstraint.fields)
              && isArray(visibilityConstraint.fields)
            ) {

              const postDataMatchesConstraintFieldValue = (
                !empty(this.attendeeForm.value)
                && Object.prototype.hasOwnProperty.call(this.attendeeForm.value, formFieldsConstraintControlField.field)
                && visibilityConstraint.value === this.attendeeForm.value[formFieldsConstraintControlField.field]
              );

              allFieldsData.allSpecialRequestsInfoFields = this.formFieldsFilterHandler(allFieldsData.allSpecialRequestsInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allSpecialRequestsInfoNoFields = this.formFieldsFilterHandler(allFieldsData.allSpecialRequestsInfoNoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allSpecialRequestsInfoYesFields = this.formFieldsFilterHandler(allFieldsData.allSpecialRequestsInfoYesFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allDietaryRestrictionsInfoFields = this.formFieldsFilterHandler(allFieldsData.allDietaryRestrictionsInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allDietaryRestrictionsInfoNoFields = this.formFieldsFilterHandler(allFieldsData.allDietaryRestrictionsInfoNoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allDietaryRestrictionsInfoYesFields = this.formFieldsFilterHandler(allFieldsData.allDietaryRestrictionsInfoYesFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allSocialsFields = this.formFieldsFilterHandler(allFieldsData.allSocialsFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allBioFields = this.formFieldsFilterHandler(allFieldsData.allBioFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allAttendeeInfoFields = this.formFieldsFilterHandler(allFieldsData.allAttendeeInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allAdditionalGuestFields = this.formFieldsFilterHandler(allFieldsData.allAdditionalGuestFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allContactInfoFields = this.formFieldsFilterHandler(allFieldsData.allContactInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allSizingPreferenceFields = this.formFieldsFilterHandler(allFieldsData.allSizingPreferenceFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allCredentialInfoFields = this.formFieldsFilterHandler(allFieldsData.allCredentialInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
            }

          })
        }
      });

      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Special Request Info')
      ) {
        this.groupedFields['Special Request Info'] = allFieldsData.allSpecialRequestsInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Special Request Info No')
      ) {
        this.groupedFields['Special Request Info No'] = allFieldsData.allSpecialRequestsInfoNoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Special Request Info Yes')
      ) {
        this.groupedFields['Special Request Info Yes'] = allFieldsData.allSpecialRequestsInfoYesFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Dietary Info')
      ) {
        this.groupedFields['Dietary Info'] = allFieldsData.allDietaryRestrictionsInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Dietary Info Yes')
      ) {
        this.groupedFields['Dietary Info Yes'] = allFieldsData.allDietaryRestrictionsInfoYesFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Dietary Info No')
      ) {
        this.groupedFields['Dietary Info No'] = allFieldsData.allDietaryRestrictionsInfoNoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Attendee Info')
      ) {
        this.groupedFields['Attendee Info'] = allFieldsData.allAttendeeInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'contact information')
      ) {
        this.groupedFields['contact information'] = allFieldsData.allContactInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Bio')
      ) {
        this.groupedFields['Bio'] = allFieldsData.allBioFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Credential Info')
      ) {
        this.groupedFields['Credential Info'] = allFieldsData.allCredentialInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Socials')
      ) {
        this.groupedFields['Socials'] = allFieldsData.allSocialsFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Sizing Preference')
      ) {
        this.groupedFields['Sizing Preference'] = allFieldsData.allSizingPreferenceFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'additional guest')
      ) {
        this.groupedFields['additional guest'] = allFieldsData.allAdditionalGuestFields;
      }

      // Do this to make sure templates is always updated/reloaded for fields changes
      this.groupedFields = JSON.parse(JSON.stringify(this.groupedFields))

      this.buildOtherTemplateFormFields();
    }
    this.isFormConstraintSelectFieldOpened = false;
    this.isFormConstraintSelectAndRadioFieldsChanged = false;

  }

  formFieldsFilterHandler = (
    formFields: FormFieldType[],
    visibilityConstraint: FormFieldVisibilityConstraintType,
    postDataMatchesConstraintFieldValueParam: boolean = false,
    is_initial_load: boolean = false,
  ): FormFieldType[] => {
    const postData = this.attendeeForm.value;
    const filteredFormFields: FormFieldType[] = [];
    const postDataMatchesConstraintFieldValue = (isBoolean(postDataMatchesConstraintFieldValueParam) && postDataMatchesConstraintFieldValueParam);
    if (
      !empty(formFields)
      && isArray(formFields)
      && !empty(visibilityConstraint)
      && !empty(visibilityConstraint.fields)
      && isArray(visibilityConstraint.fields)
    ) {
      formFields.forEach((formFieldItem) => {
        if (!empty(formFieldItem) && isObject(formFieldItem)) {
          const matchedVisibilityConstraintField = visibilityConstraint.fields.find((visibilityFormFieldItem) => {
            return (
              !empty(visibilityFormFieldItem)
              && isObject(visibilityFormFieldItem)
              && !empty(visibilityFormFieldItem.field)
              && isString(visibilityFormFieldItem.field)
              && !empty(formFieldItem)
              && !empty(formFieldItem.machine_name)
              && formFieldItem.machine_name === visibilityFormFieldItem.field
            )
          }
          );

          //if post data matches constraint parent value, set required flag for dependent constrained fields
          // based on the config in the visibility constraints for each field
          if (
            postDataMatchesConstraintFieldValue
            && matchedVisibilityConstraintField
            && !empty(matchedVisibilityConstraintField)
          ) {
            formFieldItem.is_required_for_frontend = (
              !empty(matchedVisibilityConstraintField.required)
              && isString(matchedVisibilityConstraintField.required)
              && strtolower(trim(matchedVisibilityConstraintField.required)) === 'yes'
            )
            formFieldItem.required_for_frontend = (
              !empty(matchedVisibilityConstraintField.required)
              && isString(matchedVisibilityConstraintField.required)
              && strtolower(trim(matchedVisibilityConstraintField.required)) === 'yes'
            ) ? 'Yes' : 'No';

          }

          if (
            !(
              formFieldItem
              && !empty(formFieldItem.machine_name)
              && isString(formFieldItem.machine_name)
              && !empty(matchedVisibilityConstraintField)
            )
          ) {
            filteredFormFields.push(formFieldItem);
          } else {
            const formFieldExistInAnotherConstraint = this.formFieldExistInAnotherConstraint(
              postData,
              formFieldItem,
            );
            if (formFieldExistInAnotherConstraint) {
              filteredFormFields.push(formFieldItem);
            } else {
              if (!is_initial_load && Object.prototype.hasOwnProperty.call((this.attendeeForm as FormGroup).controls, formFieldItem.machine_name)) {
                this.attendeeForm.get(formFieldItem.machine_name)?.reset();
              }
              if (this.isFormConstraintSelectAndRadioFieldsChanged) {
                this.isFormConstraintSelectAndRadioFieldsChanged = false;
                this.checkAndBuildFormFieldsConstraintsControlFieldsForm();
              }
            }
          }
        }
      })
    }
    return filteredFormFields;
  }

  formFieldExistInAnotherConstraint(
    postData: AttendeeType,
    formFieldItem: FormFieldType,
  ) {
    let returnState = false;
    if (!empty(this.form_fields_constraints) && !empty(postData) && !empty(formFieldItem)) {
      this.form_fields_constraints.forEach((formFieldsConstraintControlField) => {
        if (
          !empty(formFieldsConstraintControlField.field)
          && isString(formFieldsConstraintControlField.field)
          && !empty(formFieldsConstraintControlField.visibility_constraints)
          && isArray(formFieldsConstraintControlField.visibility_constraints)
        ) {
          formFieldsConstraintControlField.visibility_constraints.forEach((visibilityConstraint) => {
            if (
              Object.prototype.hasOwnProperty.call(visibilityConstraint, 'value')
              && !empty(visibilityConstraint.fields)
              && isArray(visibilityConstraint.fields)
            ) {

              if (
                (
                  !empty(postData)
                  && Object.prototype.hasOwnProperty.call(postData, formFieldsConstraintControlField.field)
                  && visibilityConstraint.value === postData[formFieldsConstraintControlField.field]
                )
              ) {
                const matchedVisibilityConstraintField = visibilityConstraint.fields.find((visibilityFormFieldItem) => {
                  return (
                    !empty(visibilityFormFieldItem)
                    && isObject(visibilityFormFieldItem)
                    && !empty(visibilityFormFieldItem.field)
                    && isString(visibilityFormFieldItem.field)
                    && !empty(formFieldItem)
                    && !empty(formFieldItem.machine_name)
                    && formFieldItem.machine_name === visibilityFormFieldItem.field
                  )
                }
                );
                if (!empty(matchedVisibilityConstraintField)) {
                  returnState = true;
                }
              }
            }
          })
        }
      })
    }
    return returnState;
  }


  async handleRegistrationFormSubmission(
    formAction: FormSubmissionActionType = FormSubmissionActionType.submit,
  ) {
    const hasImageUploads = this.checkIfPostHasImagesToUpload();
    this.postErrors = {};

    //Upload images to s3 if any
    if (hasImageUploads) {
      (await this.getAllUploadDocuments())
        .subscribe(
          {
            next: async (response: DynamicObjectType[]) => {
              if (!empty(response) && isArray(response)) {
                this.attachUploadedFilesToPostdata(response)
                  .subscribe(
                    {
                      next: (returnedPostData: DynamicObjectType) => {
                        returnedPostData['form_action'] = formAction
                        this.processRegistrationFormSubmission(returnedPostData, hasImageUploads)
                          .subscribe(
                            this.processRegistrationSubscriptionHandler(returnedPostData)
                          );
                      },
                      error: (error) => {
                        this.toastrService.error(`${error}`)
                      }
                    }
                  )
              } else {
                this.toastrService.error(`We could not generate the requested presigned s3 urls at the moment. Please try again`)
              }

            },
            error: ({ error }) => {
              if (error && error.errors && isObject(error.errors)) {
                this.eventEmitterService.emit({
                  name: "display-errors",
                  value: { errors: error.errors, metaData: { postData: {}, errors: error.errors }, originalModalRef: null, activeModal: null }
                })
              }
            }
          }
        );
    } else {
      const returnedPostData = this.attendeeForm.value;
      returnedPostData['form_action'] = formAction;
      this.processRegistrationFormSubmission(returnedPostData, hasImageUploads)
        .subscribe(
          this.processRegistrationSubscriptionHandler(returnedPostData)
        );
    }
  }

  processRegistrationSubscriptionHandler(returnedPostData: DynamicObjectType): Partial<Observer<any>> {
    return {
      next: async (response: any) => {
        this.eventEmitterService.emit({
          name: "crop-images",
          value: {}
        })
        if (response && response.success) {
          const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
          const main_attendee_id = response.data['main_attendee_id'] && !empty(response.data['main_attendee_id']) ? response.data['main_attendee_id'] : '';
          const main_attendee_already_registered = response.data['main_attendee_already_registered'];
          const next_template_page = response.data['next_template_page'] && !empty(response.data['next_template_page']) ? response.data['next_template_page'] : '';
          if (!empty(main_attendee_id)) {
            const newSessionUser = {
              ...authSessionUser,
              main_attendee_id
            };
            await this.sessionService.setUser(newSessionUser);
          }

          if (returnedPostData && returnedPostData['form_action'] === FormSubmissionActionType.saveAndCompleteLater) {
            const modalRef: NgbModalRef = this.modalService.open(RegistrationSavedModalComponent, {
              animation: true,
              centered: false,
              backdrop: 'static',
              keyboard: false,
              modalDialogClass: 'custom-modal',
            })
            modalRef.componentInstance.user = returnedPostData
            modalRef.result.then((result) => {
              return this.router.navigate(['/']);
            })
          } else {
            // get the next page from response. If none, display confirmation pop up
            const nextRegistrationPageRoute = this.appPagesAccessService.getNextRegistrationPage(response);
            if (!empty(nextRegistrationPageRoute)) {
              return this.router.navigate([nextRegistrationPageRoute])
            }
            if (!empty(main_attendee_already_registered) && isBoolean(main_attendee_already_registered) && main_attendee_already_registered === true) {
              if (
                this.existing_attendee
                && !empty(this.existing_attendee)
                && isObject(this.existing_attendee)
                && !empty(this.existing_attendee['registration_status'])
              ) {
                this.existing_attendee['registration_status'] = RegistrationStatusTypes.STATUS_REGISTERED
              }
            } else {
              if (
                this.existing_attendee
                && !empty(this.existing_attendee)
                && isObject(this.existing_attendee)
                && !empty(this.existing_attendee['registration_status'])
              ) {
                this.existing_attendee['registration_status'] = RegistrationStatusTypes.STATUS_IN_PROGRESS
              }
            }
            if (
              this.existing_attendee
              && !empty(this.existing_attendee)
              && isObject(this.existing_attendee)
              && !empty(this.existing_attendee['registration_status'])
              && strtoupper(this.existing_attendee['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
            ) {
              const modalRef: NgbModalRef = this.modalService.open(RegistrationUpdatedModalComponent, {
                animation: true,
                centered: false,
                backdrop: 'static',
                keyboard: false,
                modalDialogClass: 'custom-modal',
              });
              modalRef.componentInstance.attendee_data = this.existing_attendee;
              modalRef.result.then((result) => {
                return this.router.navigate(['/']);
              });
            } else {
              const modalRef: NgbModalRef = this.modalService.open(RegistrationConfirmedModalComponent, {
                animation: true,
                centered: false,
                backdrop: 'static',
                keyboard: false,
                modalDialogClass: 'custom-modal',
              });
              modalRef.componentInstance.attendee_data = this.existing_attendee;
              modalRef.result.then((result) => {
                return this.router.navigate(['/']);
              });
            }
          }
        } else {
          return this.eventEmitterService.emit({
            name: "display-errors",
            value: { errors: { error: "We could not complete your registration at the moment. Please try again" } }
          });
        }
      },
      error: ({ error }) => {
        this.checkAndUpdateInvalidFormControl();
        if (
          error
          && error.deleteImagesResult
          && isArray(error.deleteImagesResult)
          && !empty(error.deleteImagesResult)
        ) {
          this.eventEmitterService.emit({
            name: "crop-images",
            value: {}
          })
        }

        let postErrors = null;
        if (error && error.errors && error.errors.errors && isObject(error.errors.errors)) {
          postErrors = error.errors.errors;
        } else if (error && error.errors && isObject(error.errors)) {
          postErrors = error.errors;
        }

        if (postErrors) {
          this.postErrors = postErrors;
          this.eventEmitterService.emit({
            name: "display-errors",
            value: { errors: postErrors, metaData: { postData: returnedPostData, errors: postErrors }, originalModalRef: null, activeModal: null }
          })
        }

      }
    }
  }

  groupBy(array: any[], property: string | number): { [key: string]: any[] } {
    return array.reduce((memo, x) => {
      memo[x[property]] ||= [];
      memo[x[property]].push(x);
      return memo;
    }, {});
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

  processRegistrationFormSubmission(returnedPostData: DynamicObjectType, hasImageUploads: boolean) {
    hasImageUploads = (isBoolean(hasImageUploads) && hasImageUploads);
    if (returnedPostData && isObject(returnedPostData)) {
      this.overlaySpinnerService.displaySpinnerMessage(`${hasImageUploads ? 'Please wait, we are now processing your registration.' : 'Please wait, we are processing your registration.'}`);
      this.httpRequestService.setHttpHeaders(null, true)
      return this.httpRequestService.post('/registration/personal-info', returnedPostData)
    }
    return throwError(() => ({ error: `We could not complete your registration at the moment. Please make sure to provide all information to continue`, displayError: true }))
  }

  checkAndUpdateInvalidFormControl() {
    Object.values(this.attendeeForm.controls).forEach(control => {
      control.markAsDirty();
      control.updateValueAndValidity();
    })
  }


  checkIfPostHasImagesToUpload(): boolean {

    const postData = this.attendeeForm.value;
    let hasImagesToUpload = false;
    if (!empty(postData)) {
      const postDataKeys = Object.keys(postData);
      for (let key of postDataKeys) {
        if (
          isString(key)
          && key.includes('_uploaded_image')
          && (postData[key])
          && postData.hasOwnProperty(key)
          && !empty(postData[key])
          && isString(postData[key])
          && (
            postData[key].indexOf("blob:") === 0
            || postData[key].indexOf("data:") === 0
          )
        ) {
          hasImagesToUpload = true;
          break;
        }

      }

    }

    return hasImagesToUpload;

  }

  getUploadPreSignedUrls(): Observable<any> {
    const postData = this.attendeeForm.value;
    let allImageUploadedPresignedUrlFields: FileUploadPreSignedUrlType[] = [];
    if (!empty(postData)) {
      const postDataKeys = Object.keys(postData);
      for (let key of postDataKeys) {
        if (
          isString(key)
          && key.includes('_uploaded_image')
          && (postData[key])
          && postData.hasOwnProperty(key)
          && !empty(postData[key])
          && isString(postData[key])
          && (
            postData[key].indexOf("blob:") === 0
            || postData[key].indexOf("data:") === 0
          )
        ) {
          const file = this.baseService.base64ToBlobFile(postData[key]);
          const headshot_first_name = !empty(postData.first_name) ? postData.first_name : makeRandomString();
          const headshot_last_name = !empty(postData.last_name) ? postData.last_name : makeRandomString();
          const filename = str_replace(/\W/g, '', headshot_first_name) + '_' + str_replace(/\W/g, '', headshot_last_name) + '_' + makeRandomString() + '.png';
          const eventCollectionName = !empty(this.current_event.attendee_collection) ? this.current_event.attendee_collection : '';
          const fileKey = `${!empty(eventCollectionName) ? `${eventCollectionName}/` : ''}images/headshot/${filename}`;

          const preSignedUrlData: FileUploadPreSignedUrlType = {
            fileName: fileKey,
            fileFieldName: str_replace('_uploaded_image', '', key),
            fileType: this.uploadFileType
          }
          allImageUploadedPresignedUrlFields.push(preSignedUrlData)

        }

      }

    }


    this.overlaySpinnerService.displaySpinnerMessage(`Please wait, we are preparing your image${(!empty(allImageUploadedPresignedUrlFields) && allImageUploadedPresignedUrlFields.length > 1) ? 's' : ''} upload.`);

    this.httpRequestService.setHttpHeaders(null, true);
    return this.httpRequestService.post('/s3_uploads/generate_presigned_urls', allImageUploadedPresignedUrlFields)

  }

  async getAllUploadDocuments(): Promise<Observable<any>> {
    const postData = this.attendeeForm.value;
    const observables = [];
    let files: FileUploadPreSignedUrlType[] = [];
    if (!empty(postData)) {
      const postDataKeys = Object.keys(postData);
      for (let key of postDataKeys) {
        if (
          isString(key)
          && key.includes('_uploaded_image')
          && (postData[key])
          && postData.hasOwnProperty(key)
          && !empty(postData[key])
          && isString(postData[key])
          && (
            postData[key].indexOf("blob:") === 0
            || postData[key].indexOf("data:") === 0
          )
        ) {
          const file = await this.baseService.dataURItoBlobToFile(postData[key], makeRandomString());
          const headshot_first_name = !empty(postData.first_name) ? postData.first_name : makeRandomString();
          const headshot_last_name = !empty(postData.last_name) ? postData.last_name : makeRandomString();
          const filename = str_replace(/\W/g, '', headshot_first_name) + '_' + str_replace(/\W/g, '', headshot_last_name) + '_' + makeRandomString() + '.png';
          const eventCollectionName = !empty(this.current_event.attendee_collection) ? this.current_event.attendee_collection : '';
          const fileKey = `${!empty(eventCollectionName) ? `${eventCollectionName}/` : ''}images/headshot/${filename}`;
          const fileFieldName = str_replace('_uploaded_image', '', key);

         if (file) {
           this.httpRequestService.setHttpHeaders(null)
          const formData = new FormData();
          formData.append('fullname', fileKey);
          formData.append('files', file);
          observables.push(
            this.httpRequestService.post('/registration/upload-image', formData).pipe(
              map(response => ({
                response,
                meta: {
                  key,
                  fileKey,
                  fieldName: fileFieldName,
                }
              }))
            )
          );
         }

        }

      }

    }


    this.overlaySpinnerService.displaySpinnerMessage(`Please wait, we are preparing your image${(!empty(files) && files.length > 1) ? 's' : ''} upload.`);
    return forkJoin(observables).pipe(
      map((responses: any[]) => {
        const results: any[] = [];
        responses.forEach((item) => {
          const { response, meta } = item;
          if (!empty(response?.success) && isArray(response.data)) {
            response.data.forEach((dataItem: any) => {
              results.push({
                key: meta.key,
                fieldName: meta.fieldName,
                fileKey: meta.fileKey,
                uploadedFileData: dataItem,
              });
            });
          }
        });
        return results;
      })
    );
  }

  attachUploadedFilesToPostdata(files: DynamicObjectType[]): Observable<DynamicObjectType> {
    const postData: DynamicObjectType = this.attendeeForm.value;
    if (
      files
      && !empty(files)
      && isArray(files)
    ) {

      for (const item of files) {
        if (
          !empty(item)
          && isObject(item)
          && !empty(item['fieldName'])
          && !empty(item['key'])
          && !empty(item['uploadedFileData'])
        ) {
          postData[item['fieldName']] = item['uploadedFileData']
        }
      }
    }
    return of(postData);

  }

  async uploadImagesToS3(generatedPresignedUrls: DynamicObjectType[]): Promise<Observable<DynamicObjectType>> {
    const postData: DynamicObjectType = this.attendeeForm.value;
    let hasErrorDuringUploads = false;
    if (
      generatedPresignedUrls
      && !empty(generatedPresignedUrls)
      && isArray(generatedPresignedUrls)
    ) {

      for (const generatedPresignedUrl of generatedPresignedUrls) {
        if (
          !empty(generatedPresignedUrl)
          && isObject(generatedPresignedUrl)
          && !empty(generatedPresignedUrl['signedUrl'])
          && !empty(generatedPresignedUrl['fileName'])
          && !empty(generatedPresignedUrl['fileType'])
          && !empty(generatedPresignedUrl['fileFieldName'])
          && !empty(generatedPresignedUrl['fileS3Url'])
        ) {

          const file = await this.baseService.dataURItoBlobToFile(postData[generatedPresignedUrl['fileFieldName']], makeRandomString());

          if (file) {
            try {
              const headers = { 'Content-Type': generatedPresignedUrl['fileType'] };
              this.httpRequestService.setHttpHeaders(headers);
              this.eventEmitterService.emit(new EventData('use-authorization-header', false));
              this.overlaySpinnerService.displaySpinnerMessage(`Please wait, your image${(generatedPresignedUrls.length > 1) ? 's are' : ' is'} being uploaded.`);
              const response = await lastValueFrom(this.httpRequestService.put(
                generatedPresignedUrl['signedUrl'],
                file,
                true
              ));
              this.eventEmitterService.emit(new EventData('use-authorization-header', true));
              postData[generatedPresignedUrl['fileFieldName']] = generatedPresignedUrl['fileS3Url']

            } catch (err) {
              hasErrorDuringUploads = true;
              this.eventEmitterService.emit(new EventData('use-authorization-header', true));
            }

          }
        }
      }

    }

    if (hasErrorDuringUploads) {
      return throwError(() => `We could not complete your image${(!empty(generatedPresignedUrls) && generatedPresignedUrls.length > 1) ? 's' : ''} upload at the moment. Please try again`)
    } else {
      return of(postData);
    }

  }

  async buildTemplateData(): Promise<buildFormFieldsReturnType> {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();
    this.current_event_metadata = this.current_event.metadata || {};
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};
    this.form_fields_constraints = (
      !empty(this.current_event_metadata)
      && !empty(this.current_event_metadata['form_fields_constraints'])
      && isArray(this.current_event_metadata['form_fields_constraints'])
    ) ? this.current_event_metadata['form_fields_constraints'] : [{}];
    let mainAttendeeRegistrationFormHtml = "";
    let $main_attendee_fields: Array<AttendeeFieldType> = [];
    let $guest_attendee_fields = [];
    let buildFormFieldsReturnData: buildFormFieldsReturnType = {} as buildFormFieldsReturnType;
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const default_back_button_styles: DynamicObjectType = {};
    const default_save_button_styles: DynamicObjectType = {};
    const default_continue_button_styles: DynamicObjectType = {};

    if (
      currentTemplateGlobalStyles
      && !empty(currentTemplateGlobalStyles)
      && isObject(currentTemplateGlobalStyles)
    ) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
        default_back_button_styles['border'] = this.primary_color;
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
        default_back_button_styles['background'] = this.secondary_color;
        default_back_button_styles['border'] = this.secondary_color;
        default_save_button_styles['background'] = this.secondary_color;
        default_continue_button_styles['color'] = this.accent_color_2;
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_1'])) {
        this.accent_color_1 = currentTemplateGlobalStyles['accent_color_1'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
        default_save_button_styles['border'] = this.accent_color_2;
        default_save_button_styles['color'] = this.accent_color_2;
        default_continue_button_styles['background'] = this.accent_color_2;
        default_continue_button_styles['border'] = this.accent_color_2;
      }
      if (!empty(currentTemplateGlobalStyles['neutral_color_1'])) {
        this.neutral_color_1 = currentTemplateGlobalStyles['neutral_color_1'];
      }
      if (!empty(currentTemplateGlobalStyles['neutral_color_2'])) {
        this.neutral_color_2 = currentTemplateGlobalStyles['neutral_color_2'];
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
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    if (!empty(this.primary_color)) {
      this.default_heading_text_styles['color'] = this.primary_color;
    }

    if (empty(this.use_default_fonts) && !empty(this.body_font)) {
      this.default_heading_text_styles['font-family'] = this.body_font;
    }

    const content_styles = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['content_styles']) ? this.selected_page_template_data['content_styles'] : {};

    if (
      content_styles
      && !empty(content_styles)
    ) {
      this.$content_styles = content_styles;
      if (!empty(content_styles['back_button'])) {
        this.back_button_styles = content_styles['back_button'];
      } else if (!empty(default_back_button_styles)) {
        this.back_button_styles = default_back_button_styles;
      }

      if (!empty(content_styles['save_button'])) {
        this.save_button_styles = content_styles['save_button'];
      } else if (!empty(default_save_button_styles)) {
        this.save_button_styles = default_save_button_styles;
      }

      if (!empty(content_styles['continue_button'])) {
        this.continue_button_styles = content_styles['continue_button'];
      } else if (!empty(default_continue_button_styles)) {
        this.continue_button_styles = default_continue_button_styles;
      }
    }

    if (
      !empty(this.selected_page_template_data)
    ) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];

      if (
        isString(this.selected_page_template_data['template_body'])
        && !empty(trim(this.selected_page_template_data['template_body']))
      ) {
        this.templateBody = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['template_body']))
      }

      if (
        isString(this.selected_page_template_data['head_shot_label_html'])
        && !empty(trim(this.selected_page_template_data['head_shot_label_html']))
      ) {
        this.headShotLabelHtml = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['head_shot_label_html']))
      }
      if (
        isString(this.selected_page_template_data['page_title'])
        && !empty(trim(this.selected_page_template_data['page_title']))
      ) {
        this.pageTitle = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['page_title']))
      }
      if (
        isString(this.selected_page_template_data['submit_button'])
        && !empty(trim(this.selected_page_template_data['submit_button']))
      ) {
        this.submitButton = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['submit_button']))
      }
      if (
        isString(this.selected_page_template_data['contact_info_heading_text'])
        && !empty(trim(this.selected_page_template_data['contact_info_heading_text']))
      ) {
        this.contact_info_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['contact_info_heading_text']))
      }
      if (!empty(this.selected_page_template_data['registration_text'])) {
        this.registration_text = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['registration_text']);
      }
      if (!empty(this.selected_page_template_data['required_text'])) {
        this.required_text = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['required_text']);
      }
      if (
        isString(this.selected_page_template_data['bio_heading_text'])
        && !empty(trim(this.selected_page_template_data['bio_heading_text']))
      ) {
        this.bio_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['bio_heading_text']))
      }
      if (
        !empty(trim(this.selected_page_template_data['credential_info_text']))
        && isString(this.selected_page_template_data['credential_info_text'])
      ) {
        this.credential_info_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['credential_info_text']))
      }
      if (
        isString(this.selected_page_template_data['dietary_concern_heading_text'])
        && !empty(trim(this.selected_page_template_data['dietary_concern_heading_text']))
      ) {
        this.dietary_concern_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['dietary_concern_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['special_request_heading_text'])
        && !empty(trim(this.selected_page_template_data['special_request_heading_text']))
      ) {
        this.special_request_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['special_request_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['sizing_heading_text'])
        && !empty(trim(this.selected_page_template_data['sizing_heading_text']))
      ) {
        this.sizing_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['sizing_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['social_heading_text'])
        && !empty(trim(this.selected_page_template_data['social_heading_text']))
      ) {
        this.social_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['social_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['sizing_info_text'])
        && !empty(trim(this.selected_page_template_data['sizing_info_text']))
      ) {
        this.sizing_info_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['sizing_info_text']))
      }
      if (
        isString(this.selected_page_template_data['additional_guest_heading_text'])
        && !empty(trim(this.selected_page_template_data['additional_guest_heading_text']))
      ) {
        this.additional_guest_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['additional_guest_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['social_sub_text'])
        && !empty(trim(this.selected_page_template_data['social_sub_text']))
      ) {
        this.social_sub_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['social_sub_text']))
      }

      if (
        isString(this.selected_page_template_data['personal_info_top_content_media_group_type'])
        && !empty(trim(this.selected_page_template_data['personal_info_top_content_media_group_type']))
      ) {
        this.personal_info_header_media_group_type = trim(this.selected_page_template_data['personal_info_top_content_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['personal_info_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['personal_info_content_switch_image']))
      ) {
        this.personal_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['personal_info_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['personal_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['personal_info_content_switch_video']))
      ) {
        this.personal_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['personal_info_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['personal_info_top_content_carousel_items']) && !empty(this.selected_page_template_data['personal_info_top_content_carousel_items']))) {
        const personal_info_top_content_carousel_items = this.selected_page_template_data['personal_info_top_content_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(personal_info_top_content_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.personal_info_top_content_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.personal_info_top_content_carousel_items) && this.personal_info_top_content_carousel_items.length > 1) {
          this.personalInfoTopInfoCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.personal_info_top_content_carousel_next', prevEl: '.personal_info_top_content_carousel_prev' } }
        }
      }

      // contact info content switching start
      if (
        isString(this.selected_page_template_data['contact_info_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['contact_info_media_group_type_field']))
      ) {
        this.contact_info_media_group_type = trim(this.selected_page_template_data['contact_info_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['contact_info_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['contact_info_content_switch_image']))
      ) {
        this.contact_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['contact_info_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['contact_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['contact_info_content_switch_video']))
      ) {
        this.contact_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['contact_info_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['contact_info_section_content_carousel_items']) && !empty(this.selected_page_template_data['contact_info_section_content_carousel_items']))) {
        const contact_info_section_content_carousel_items = this.selected_page_template_data['contact_info_section_content_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(contact_info_section_content_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.contact_info_section_content_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.contact_info_section_content_carousel_items) && this.contact_info_section_content_carousel_items.length > 1) {
          this.contactInfoCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.contact_info_section_content_carousel_next', prevEl: '.contact_info_section_content_carousel_prev' } }
        }
      }


      // credential info content switching start
      if (
        isString(this.selected_page_template_data['credential_info_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['credential_info_media_group_type_field']))
      ) {
        this.credential_info_media_group_type = trim(this.selected_page_template_data['credential_info_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['credential_info_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['credential_info_content_switch_image']))
      ) {
        this.credential_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['credential_info_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['credential_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['credential_info_content_switch_video']))
      ) {
        this.credential_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['credential_info_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['credential_info_section_content_carousel_items']) && !empty(this.selected_page_template_data['credential_info_section_content_carousel_items']))) {
        const credential_info_section_content_carousel_items = this.selected_page_template_data['credential_info_section_content_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(credential_info_section_content_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.credential_info_section_content_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.credential_info_section_content_carousel_items) && this.credential_info_section_content_carousel_items.length > 1) {
          this.credentialInfoCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.credential_info_section_content_carousel_next', prevEl: '.credential_info_section_content_carousel_prev' } }
        }
      }

      //bio content switching start
      if (
        isString(this.selected_page_template_data['bio_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['bio_media_group_type_field']))
      ) {
        this.bio_group_content_type = trim(this.selected_page_template_data['bio_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['bio_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['bio_content_switch_image']))
      ) {
        this.bio_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['bio_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['bio_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['bio_content_switch_video']))
      ) {
        this.bio_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['bio_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['bio_info_section_content_carousel_items']) && !empty(this.selected_page_template_data['bio_info_section_content_carousel_items']))) {
        const bio_info_section_content_carousel_items = this.selected_page_template_data['bio_info_section_content_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(bio_info_section_content_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.bio_info_section_content_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.bio_info_section_content_carousel_items) && this.bio_info_section_content_carousel_items.length > 1) {
          this.bioCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.bio_info_section_content_carousel_next', prevEl: '.bio_info_section_content_carousel_prev' } }
        }
      }


      //social content switching
      if (
        isString(this.selected_page_template_data['social_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['social_media_group_type_field']))
      ) {
        this.social_group_content_type = trim(this.selected_page_template_data['social_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['social_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['social_content_switch_image']))
      ) {
        this.social_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['social_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['social_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['social_content_switch_video']))
      ) {
        this.social_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['social_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['social_content_switch_carousel_items']) && !empty(this.selected_page_template_data['social_content_switch_carousel_items']))) {
        const social_content_switch_carousel_items = this.selected_page_template_data['social_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(social_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.social_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.social_content_switch_carousel_items) && this.social_content_switch_carousel_items.length > 1) {
          this.socialContentCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.social_content_switch_carousel_next', prevEl: '.social_content_switch_carousel_prev' } }
        }
      }


      //dietary concerns
      if (
        isString(this.selected_page_template_data['dietary_concern_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['dietary_concern_media_group_type_field']))
      ) {
        this.dietary_concern_group_content_type = trim(this.selected_page_template_data['dietary_concern_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['dietary_concern_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['dietary_concern_content_switch_image']))
      ) {
        this.dietary_concern_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['dietary_concern_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['dietary_concern_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['dietary_concern_content_switch_video']))
      ) {
        this.dietary_concern_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['dietary_concern_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['dietary_concern_content_switch_carousel_items']) && !empty(this.selected_page_template_data['dietary_concern_content_switch_carousel_items']))) {
        const dietary_concern_content_switch_carousel_items = this.selected_page_template_data['dietary_concern_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(dietary_concern_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.dietary_concern_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.dietary_concern_content_switch_carousel_items) && this.dietary_concern_content_switch_carousel_items.length > 1) {
          this.dietaryConcernContentCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.dietary_concern_content_switch_carousel_next', prevEl: '.dietary_concern_content_switch_carousel_prev' } }
        }
      }


      //special request
      if (
        isString(this.selected_page_template_data['special_request_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['special_request_media_group_type_field']))
      ) {
        this.special_request_group_content_type = trim(this.selected_page_template_data['special_request_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['special_request_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['special_request_content_switch_image']))
      ) {
        this.special_request_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['special_request_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['special_request_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['special_request_content_switch_video']))
      ) {
        this.special_request_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['special_request_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['special_request_content_switch_carousel_items']) && !empty(this.selected_page_template_data['special_request_content_switch_carousel_items']))) {
        const special_request_content_switch_carousel_items = this.selected_page_template_data['special_request_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(special_request_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.special_request_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.special_request_content_switch_carousel_items) && this.special_request_content_switch_carousel_items.length > 1) {
          this.specialRequestConcernContentCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.special_request_content_switch_carousel_next', prevEl: '.special_request_content_switch_carousel_prev' } }
        }
      }

      //sizing info
      if (
        isString(this.selected_page_template_data['sizing_info_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['sizing_info_media_group_type_field']))
      ) {
        this.sizing_info_group_content_type = trim(this.selected_page_template_data['sizing_info_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['sizing_info_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['sizing_info_content_switch_image']))
      ) {
        this.sizing_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['sizing_info_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['sizing_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['sizing_info_content_switch_video']))
      ) {
        this.sizing_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['sizing_info_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['sizing_info_content_switch_carousel_items']) && !empty(this.selected_page_template_data['sizing_info_content_switch_carousel_items']))) {
        const sizing_info_content_switch_carousel_items = this.selected_page_template_data['sizing_info_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(sizing_info_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.sizing_info_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.sizing_info_content_switch_carousel_items) && this.sizing_info_content_switch_carousel_items.length > 1) {
          this.sizingInfoConcernContentCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.sizing_info_content_switch_carousel_next', prevEl: '.sizing_info_content_switch_carousel_prev' } }
        }
      }

      // additional guest
      if (
        isString(this.selected_page_template_data['additional_guest_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['additional_guest_media_group_type_field']))
      ) {
        this.additional_guest_group_content_type = trim(this.selected_page_template_data['additional_guest_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['additional_guest_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['additional_guest_content_switch_image']))
      ) {
        this.additional_guest_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['additional_guest_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['additional_guest_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['additional_guest_content_switch_video']))
      ) {
        this.additional_guest_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['additional_guest_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['additional_guest_content_switch_carousel_items']) && !empty(this.selected_page_template_data['additional_guest_content_switch_carousel_items']))) {
        const additional_guest_content_switch_carousel_items = this.selected_page_template_data['additional_guest_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(additional_guest_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.additional_guest_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.additional_guest_content_switch_carousel_items) && this.additional_guest_content_switch_carousel_items.length > 1) {
          this.additionalGuestConcernContentCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.additional_guest_content_switch_carousel_next', prevEl: '.additional_guest_content_switch_carousel_prev' } }
        }
      }







      let attendee_fields: Array<AttendeeFieldType> = (this.current_event && this.current_event.attendee_fields) ? this.current_event.attendee_fields : [];
      let enabled_guest_registration = (this.current_event && isString(this.current_event['has_guest_options']) && trim(strtolower(this.current_event['has_guest_options'])) === "yes");
      let all_attendee_fields_reindexed = !empty(attendee_fields) ? reindex(attendee_fields, 'machine_name') : {};
      let $sorted_attendee_fields: AttendeeFieldType[] = this.sortEventAttendeeFields(attendee_fields, 'idx_frontend');
      let guest_number_control_field = null;

      //fetch existing attendee
      const existing_attendee: AttendeeType = {} as AttendeeType;
      const current_session_user: AttendeeType = {} as AttendeeType;
      const existing_guest_attendees: AttendeeType[] = [];

      if (!empty($sorted_attendee_fields)) {
        let event_url_host = this.baseService.urlHostname;
        for (const $field of $sorted_attendee_fields) {
          const index = $sorted_attendee_fields.indexOf($field);
          if (!empty($field)) {
            if (!empty($field['main_attendee_field']) && $field['main_attendee_field'] === 'Yes') {


              let canAddMainAttendeeField = true;
              if (!empty($field['guest_number_control']) && isString($field['guest_number_control']) && $field['guest_number_control'].toUpperCase() === 'YES') {
                if (
                  !(
                    enabled_guest_registration
                  )
                ) {
                  canAddMainAttendeeField = false;
                } else {
                  guest_number_control_field = $field;
                  let max_option_number = 0;
                  if (guest_number_control_field && guest_number_control_field.options && isArray(guest_number_control_field.options)) {
                    (guest_number_control_field.options as string[]).map((option_item) => {
                      if (parseInt(option_item) > max_option_number) {
                        max_option_number = parseInt(option_item);
                      }
                    })
                  }
                  guest_number_control_field['max_option_number'] = max_option_number;
                }
              }

              if (canAddMainAttendeeField) {
                $main_attendee_fields.push($field);
              }

              if (!empty($field['guest_attendee_field']) && $field['guest_attendee_field'] === 'Yes') {
                $guest_attendee_fields.push($field);
              }

              if (!empty($field['type']) && $field['type'] === "image_upload") {

                //for main attendee
                if (!empty(existing_attendee) && !empty(existing_attendee[$field['machine_name']])) {
                  existing_attendee[`${$field['machine_name']}_photo`] = existing_attendee[$field['machine_name']];
                  existing_attendee[`${$field['machine_name']}_uploaded_image`] = existing_attendee[$field['machine_name']];
                  let $photo = existing_attendee[$field['machine_name']];
                  let $http_photo = ($photo.indexOf("http") !== 0 && $photo.indexOf("data:image") !== 0) ? `http://${event_url_host}${$photo}` : $photo;
                  if (!empty($http_photo) && $photo.indexOf("http") === 0) {
                    let base64Image = null;
                    try {
                      base64Image = await this.baseService.getBase64File($http_photo);
                      $http_photo = base64Image;
                    } catch (err) {
                    }
                  }
                  existing_attendee[`${$field['machine_name']}_http_photo`] = $http_photo;
                } else if (!empty(current_session_user) && !empty(current_session_user[$field['machine_name']])) {
                  current_session_user[`${$field['machine_name']}_photo`] = current_session_user[$field['machine_name']];
                  current_session_user[`${$field['machine_name']}_uploaded_image`] = current_session_user[$field['machine_name']];
                  let $photo = current_session_user[$field['machine_name']];
                  let $http_photo = ($photo.indexOf("http") !== 0 && $photo.indexOf("data:image") !== 0) ? `http://${event_url_host}${$photo}` : $photo;
                  if (!empty($http_photo) && $photo.indexOf("http") === 0) {
                    let base64Image = null;
                    try {
                      base64Image = await this.baseService.getBase64File($http_photo);
                      $http_photo = base64Image;
                    } catch (err) {
                    }
                  }
                  current_session_user[`${$field['machine_name']}_http_photo`] = $http_photo;
                }

                //for guest attendees
                if (existing_guest_attendees && Array.isArray(existing_guest_attendees)) {
                  for (const guest_attendee of existing_guest_attendees) {
                    const current_index = existing_guest_attendees.indexOf(guest_attendee);
                    if (!empty(guest_attendee)) {
                      if (!empty(guest_attendee[$field['machine_name']])) {
                        guest_attendee[`${$field['machine_name']}_photo`] = guest_attendee[$field['machine_name']];
                        guest_attendee[`${$field['machine_name']}_uploaded_image`] = guest_attendee[$field['machine_name']];
                        let $photo = guest_attendee[$field['machine_name']];
                        let $http_photo = ($photo.indexOf("http") !== 0 && $photo.indexOf("data:image") !== 0) ? `http://${event_url_host}${$photo}` : $photo;
                        if (!empty($http_photo) && $photo.indexOf("http") === 0) {
                          let base64Image = null;
                          try {
                            base64Image = await this.baseService.getBase64File($http_photo);
                            $http_photo = base64Image;
                          } catch (err) {
                            $http_photo = "";
                          }
                        }
                        guest_attendee[`${$field['machine_name']}_http_photo`] = $http_photo;
                      }
                    }
                    existing_guest_attendees[current_index] = guest_attendee;
                  }
                }
              }
            }
          }
        }

        const default_contact_field_name = ['first_name', 'middle_name', 'last_name', 'email'];
        const personal_info_form_fields_sections = ['Attendee Info', 'contact information', 'Bio', 'Credential Info', 'Socials', 'Dietary Info', 'Dietary Info No', 'Dietary Info Yes', 'Special Request Info', 'Special Request Info No', 'Special Request Info Yes', 'Sizing Preference', 'additional guest']
        let form_fields: AttendeeFieldType[] = [];
        $main_attendee_fields.filter(field => field['section'] === 'personal').forEach(field => {
          const hasFormGroupField = (
            field['attendee_form_group']
            && isArray(field['attendee_form_group'])
          ) ? (field['attendee_form_group'] as string[]).some((formGroup) => (
            (
              formGroup
              && isString(formGroup)
              && inArray(formGroup, personal_info_form_fields_sections)
            )
          )) : false;
          if (hasFormGroupField) {
            personal_info_form_fields_sections.forEach(attendee_form_group_section => {

              if (
                !empty(field)
                && isObject(field)
                && !empty(field['machine_name'])
                && !empty(field.attendee_form_group)
                && isArray(field.attendee_form_group)
                && inArray(attendee_form_group_section, field.attendee_form_group)
              ) {
                const fieldTemp = JSON.parse(JSON.stringify(field));
                fieldTemp.new_attendee_form_group = attendee_form_group_section;
                fieldTemp.display_in_form = true;
                if (attendee_form_group_section === 'Attendee Info') {
                  fieldTemp.new_attendee_form_group = 'contact information';
                }

                form_fields.push(fieldTemp)
              }
            });
          } else if (!empty(field['machine_name'])) {
            field['new_attendee_form_group'] = 'contact information';
            form_fields.push(field)
          }
        })
        form_fields = this.sortEventAttendeeFields(form_fields, 'idx_frontend');
        buildFormFieldsReturnData = this.buildAttendeesEventRegistrationFormFields(form_fields);

      }

      return buildFormFieldsReturnData;

    }

    return buildFormFieldsReturnData;
  }

  buildAttendeesEventRegistrationFormFields($form_fields: Array<AttendeeFieldType>, $section = "main_attendee", index: string | number = ""): buildFormFieldsReturnType {

    let returnData: buildFormFieldsReturnType = {
      attendeeFormFields: [],
      attendeeData: {} as AttendeeType,
      hasAttendeeTypeField: false
    }

    $form_fields = ($form_fields && !empty($form_fields) && isArray($form_fields)) ? $form_fields : [];
    $section = ($section && !empty($section) && isString($section)) ? $section : 'main_attendee';
    index = Number((index && !empty(index) && !isNaN(Number(index))) ? index : '');
    let $attendee_data: AttendeeType = {} as AttendeeType;

    let $existing_attendee: AttendeeType = ((this.existing_attendee && isObject(this.existing_attendee)) ? this.existing_attendee : {}) as AttendeeType;
    let $existing_guest_attendees = (this.existing_guest_attendees && isArray(this.existing_guest_attendees)) ? this.existing_guest_attendees : [];
    let $logged_in_user: AttendeeType = ((this.logged_in_user && isObject(this.logged_in_user)) ? this.logged_in_user : {}) as AttendeeType;
    let is_guest_form = $section === "guest_attendee";

    if ($section === "main_attendee") {
      $attendee_data = {
        ...$existing_attendee
      };
    } else if (!empty(index) && !empty($existing_guest_attendees[index - 1])) {
      $attendee_data = {
        ...$existing_guest_attendees[index - 1]
      };
    }

    let $attendee = $attendee_data;

    let build_html = '<div class="row form_field_row_holder">';
    let counter = 0;
    let has_attendee_type_field = false;
    let formControlFields = {};
    let guestFormControlFields = {};

    for (let $form_field_record of $form_fields) {

      if ($form_field_record && !empty($form_field_record) && !empty($form_field_record['type'])
        && (
          ((!empty($form_field_record['status']) && strtoupper($form_field_record['status']) === "ACTIVE"))
          && ((!empty($form_field_record['include_in_frontend']) && strtoupper($form_field_record['include_in_frontend']) === "YES"))
        )
      ) {

        if (!empty($form_field_record['machine_name']) && typeof $form_field_record['machine_name'] === "string" && $form_field_record['machine_name'].toLowerCase() === 'attendee_type') {
          has_attendee_type_field = true;
        }

        let is_attendee_type_field = (!empty($form_field_record['machine_name']) && strtolower(trim($form_field_record['machine_name'])) === "attendee_type");
        let is_teams_field = (!empty($form_field_record['machine_name']) && strtolower(trim($form_field_record['machine_name'])) === "team");
        let is_company_field = (!empty($form_field_record['machine_name']) && strtolower(trim($form_field_record['machine_name'])) === "company");
        let is_cell_phone_field = (!empty($form_field_record['machine_name']) && strtolower(trim($form_field_record['machine_name'])) === "cell_phone");
        let is_email_field = (!empty($form_field_record['machine_name']) && strtolower(trim($form_field_record['machine_name'])) === "email");
        let is_cc_email_field = (!empty($form_field_record['machine_name']) && strtolower(trim($form_field_record['machine_name'])) === "cc_email");
        let is_name_field = (!empty($form_field_record['machine_name']) && inArray(strtolower(trim($form_field_record['machine_name'])), ["first_name", "last_name"]));
        let is_relationship_field = (!empty($form_field_record['machine_name']) && strtolower(trim($form_field_record['machine_name'])) === "relationship");
        let is_age_group_field = (!empty($form_field_record['machine_name']) && strtolower(trim($form_field_record['machine_name'])) === "age_group");
        let is_guest_number_control_field = (!empty($form_field_record['guest_number_control']) && strtoupper($form_field_record['guest_number_control']) === 'YES');
        let is_pre_populate_user_info = (!empty($form_field_record['pre_populate_user_info']) && strtoupper($form_field_record['pre_populate_user_info']) === 'YES');
        let is_edit_prepopulated_field = !(!empty($form_field_record['edit_prepopulated_field']) && strtoupper($form_field_record['edit_prepopulated_field']) === 'NO');
        let is_required_for_frontend = (!empty($form_field_record['required_for_frontend']) && strtoupper($form_field_record['required_for_frontend']) === "YES")


        if ($section === "main_attendee") {
          if (
            empty($existing_attendee)
            && !empty($logged_in_user)
            && is_pre_populate_user_info
          ) {
            if (!empty($logged_in_user[strtolower(trim($form_field_record['machine_name']))])) {
              $attendee[strtolower(trim($form_field_record['machine_name']))] = $logged_in_user[strtolower(trim($form_field_record['machine_name']))];
            }
            if (is_cc_email_field && !empty($logged_in_user['email'])) {
              // $attendee['cc_email'] = $logged_in_user['email'];
            }
          }
        }

        let age_group_child_fields = ["first_name", "last_name", "relationship", "age_group"];
        let adult_field_class = `${(!empty($form_field_record['machine_name']) && !inArray(strtolower(trim($form_field_record['machine_name'])), age_group_child_fields)) ? 'adult_field' : ''}`;
        let form_field_default_value = (!empty($attendee) && $form_field_record['machine_name'] && isString($form_field_record['machine_name']) && !empty(trim($form_field_record['machine_name'])) && $attendee[$form_field_record['machine_name']] && !empty($attendee[$form_field_record['machine_name']])) ? $attendee[$form_field_record['machine_name']] : "";
        
        // if field is multi option fields and default value or attendee field value is not array, then convert it to array
        if (inArray($form_field_record['type'], ['multi_checkbox', 'multi_select'])){
          if(!isArray(form_field_default_value)){
            form_field_default_value = (
              !(
                form_field_default_value
                && isString(form_field_default_value)
                && !empty(trim(form_field_default_value))
              )? [] : [form_field_default_value]
            );
          }
          if(
            !empty($attendee)
            && !empty($form_field_record['machine_name'])
            && Object.prototype.hasOwnProperty.call($attendee, $form_field_record['machine_name'])
          ){
            if(!isArray($attendee[$form_field_record['machine_name']])){
              $attendee[$form_field_record['machine_name']] = (
                !(
                  $attendee[$form_field_record['machine_name']] 
                  && isString($attendee[$form_field_record['machine_name']])
                  && !empty(trim($attendee[$form_field_record['machine_name']]))
                )? [] : [$attendee[$form_field_record['machine_name']]]
              );
            }
          }
        }

        // if this field is an option field, check if event is configured to use allocated dropdowns
        // if available, limit this field options to a max of the existing attendee value for this field
        const option_field_types = ["radio", "select", "checkbox", "multi_checkbox", "multi_select"];
        let hide_allocated_option_field = false;
        let has_allocated_option_constraint = false;
        if (
          !empty($form_field_record)
          && !empty($form_field_record['options'])
          && isArray($form_field_record['options'])
          && !empty($form_field_record['type'])
          && inArray($form_field_record['type'], option_field_types)
          && !empty($form_field_record['machine_name'])
          && isString($form_field_record['machine_name'])
          && !empty(this.current_event_metadata)
          && !empty(this.current_event_metadata['allocated_constraint_options_fields'])
          && isArray(this.current_event_metadata['allocated_constraint_options_fields'])
          && inArray($form_field_record['machine_name'], this.current_event_metadata['allocated_constraint_options_fields'])
        ) {
          has_allocated_option_constraint = true;
          // check if existing attendee data has this field and value is a number or numeric string and continue if true
          if (
            !empty($attendee)
            && Object.prototype.hasOwnProperty.call($attendee, $form_field_record['machine_name'])
            && $attendee[$form_field_record['machine_name']] == parseFloat($attendee[$form_field_record['machine_name']])
          ) {
            // if value is 0, hide field and use hidden input, else, filter options
            if ($attendee[$form_field_record['machine_name']] == "0") {
              hide_allocated_option_field = true;
            }
          }

        }

        let option_list_items: string[] = [];
        if (inArray($form_field_record['type'], ['checkbox', 'radio', 'multi_checkbox', 'multi_select', 'select'])) {
          if (
            has_allocated_option_constraint
            && inArray($form_field_record['type'], ['multi_checkbox', 'multi_select'])
            && !empty($form_field_record['machine_name'])
            && !empty($attendee[$form_field_record['machine_name']])
            && isArray($attendee[$form_field_record['machine_name']])
            && count($attendee[$form_field_record['machine_name']]) > 0
          ) {
            option_list_items = $attendee[$form_field_record['machine_name']];
          } else if (!empty($form_field_record['options']) && isArray($form_field_record['options'])) {
            option_list_items = $form_field_record['options'] as string[];
          }
        }

        $form_field_record = {
          ...$form_field_record,
          is_attendee_type_field,
          is_teams_field,
          is_company_field,
          is_cell_phone_field,
          is_email_field,
          is_cc_email_field,
          is_name_field,
          is_relationship_field,
          is_age_group_field,
          is_guest_number_control_field,
          is_pre_populate_user_info,
          is_edit_prepopulated_field,
          adult_field_class,
          is_guest_form,
          current_index: !empty(index) ? String(index) : "",
          option_list_items,
          is_required_for_frontend,
          hide_allocated_option_field,
        }

        returnData.attendeeFormFields.push(($form_field_record as FormFieldType));
        
        if (
          !empty($form_field_record['machine_name'])
          && isString($form_field_record['machine_name'])
          && !empty($form_field_record['main_attendee_field'])
          && typeof $form_field_record['main_attendee_field'] === "string"
          && $form_field_record['main_attendee_field'].toLowerCase() === 'yes'
        ) {
          if (
            !empty($form_field_record['type'])
            && inArray(strtolower(trim($form_field_record['type'])), ["multi_select", "multi_checkbox"])
          ) {
            formControlFields = {
              ...formControlFields,
              [$form_field_record['machine_name']]: [form_field_default_value]
            }
          } else if (
            !empty($form_field_record['type'])
            && inArray(strtolower(trim($form_field_record['type'])), ["image_upload"])
          ) {

            formControlFields = {
              ...formControlFields,
              [$form_field_record['machine_name']]: [form_field_default_value],
              [$form_field_record['machine_name'] + '_uploaded_image']:
                ([form_field_default_value]),
            }
          } else {
            if (strtolower($form_field_record['machine_name']).includes("email")) {
              formControlFields = {
                ...formControlFields,
                [$form_field_record['machine_name']]: [form_field_default_value]
              }
            } else {
              formControlFields = {
                ...formControlFields,
                [$form_field_record['machine_name']]: [form_field_default_value]
              }
            }
          }
        }
        if (
          !empty($form_field_record['machine_name'])
          && isString($form_field_record['machine_name'])
          && !empty($form_field_record['guest_attendee_field'])
          && typeof $form_field_record['guest_attendee_field'] === "string"
          && $form_field_record['guest_attendee_field'].toLowerCase() === 'yes'
        ) {
          if (
            !empty($form_field_record['type'])
            && inArray(strtolower(trim($form_field_record['type'])), ["multi_select", "multi_checkbox"])
          ) {
            guestFormControlFields = {
              ...guestFormControlFields,
              [$form_field_record['machine_name']]: [form_field_default_value]
            }
          } else {
            if (strtolower($form_field_record['machine_name']).includes("email")) {
              guestFormControlFields = {
                ...guestFormControlFields,
                [$form_field_record['machine_name']]: [form_field_default_value]
              }
            } else {
              guestFormControlFields = {
                ...guestFormControlFields,
                [$form_field_record['machine_name']]: [form_field_default_value]
              }
            }

          }
        }

      }
    }

    returnData.attendeeData = $attendee;
    returnData.hasAttendeeTypeField = has_attendee_type_field;

    //setting up reactive form controls for form fields
    if (!empty(formControlFields)) {
      if (!empty(guestFormControlFields)) {
        /**
         * @Todo: Activate the line below and update for guests registration
        formControlFields={
          ...formControlFields,
          guest: this.fb.group(guestFormControlFields)
        }
          **/
      }
      this.attendeeForm = this.fb.group({ ...formControlFields, main_attendee_id: this.existing_attendee['id'] });
    }
    return returnData;
  }

  sortEventAttendeeFields($attendee_fields: Array<AttendeeFieldType> = [], $sort_field = 'idx_frontend'): Array<AttendeeFieldType> {
    if ($attendee_fields && !empty($attendee_fields) && isArray($attendee_fields)) {
      $attendee_fields.sort((current, next) => {
        if (current && current[$sort_field] && next && next[$sort_field]) {
          if (parseInt(current[$sort_field]) > parseInt(next[$sort_field])) {
            return 1;
          } else {
            return -1;
          }
        }
        return 0;
      });
    }
    return $attendee_fields;
  }

  protected readonly empty = empty;
  protected readonly inArray = inArray;
  protected readonly strtoupper = strtoupper;
  protected readonly isString = isString;
  protected readonly trim = trim;
  protected readonly isBoolean = isBoolean;
  protected readonly underscore = underscore;
  protected readonly strtolower = strtolower;
  protected readonly FormSubmissionActionType = FormSubmissionActionType;
  protected readonly isArray = isArray;
  protected readonly count = count;
}
