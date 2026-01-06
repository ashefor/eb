import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Observer, throwError } from 'rxjs';
import { fromPromise } from 'rxjs/internal/observable/innerFrom';
import { BaseService } from '@self-config/services/base.service';
import {
  ActivatedTravelInfoGroups, ActivatedVisaDietaryAndSpecialRequestInfoGroups,
  ApiResponsePayload,
  AttendeeFieldType,
  AttendeeFormField,
  AttendeeType,
  buildFormFieldsReturnType,
  CurrentClientEventTemplateType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DynamicObjectType,
  FormFieldType,
  FormSubmissionActionType,
  RegistrationStatusTypes,
  FormFieldConstraint,
  FormFieldVisibilityConstraintType,
  FormConstraintAllFieldsDataType,
  FormConstraintPersonalInfoAllFieldsDataType, FormConstraintTravelInfoAllFieldsDataType,
  CarouselMedia,
  BASE_CONTENT_SWITCH_CAROUSEL_CONFIG,
  DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE,
  CONTENT_SWITCH_CAROUSEL_CONFIG,
} from '@self-config/types';
import {
  count,
  empty,
  inArray,
  isArray,
  isBoolean,
  isObject,
  isString,
  reindex,
  strtolower,
  strtoupper,
  trim,
  underscore
} from '@self-config/utils/auxiliary';
import { MatRadioChange } from "@angular/material/radio";
import { ApiService } from "../../../../services/api.service";
import {
  RegistrationConfirmedModalComponent
} from "../../../../shared-platform-components/modals/registration-confirmed-modal/registration-confirmed-modal.component";
import {
  RegistrationSavedModalComponent
} from "../../../../shared-platform-components/modals/registration-saved-modal/registration-saved-modal.component";
import { RegistrationUpdatedModalComponent } from 'src/app/shared-platform-components/modals/registration-updated-modal/registration-updated-modal.component';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { OverlaySpinnerService } from '@self-config/services/overlay-spinner.service';
import { SessionService } from '@self-config/services/session.service';
import { MatSelectChange } from "@angular/material/select";
import FormConstraints, { FormConstraintsProps } from "@self-config/interfaces/form-constraints";
import { LayoutService } from 'src/app/services/layout.service';
import { SwiperOptions } from 'swiper/types';

@Component({
  selector: 'app-travel',
  templateUrl: './travel.component.html',
  styleUrls: ['./travel.component.css']
})
export class TravelComponent implements FormConstraints, FormConstraintsProps {

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  current_event_metadata: DynamicObjectType = {} as DynamicObjectType;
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
  current_template_data: DynamicObjectType = {};

  headShotLabelHtml: SafeHtml = "";
  pageTitle: SafeHtml = "";
  submitButton: SafeHtml = "";
  travel_info_text: SafeHtml = '';
  ground_transport_text: SafeHtml = '';
  personal_info_text: SafeHtml = '';
  departure_travel_heading_text: SafeHtml = '';
  travel_needs_text: SafeHtml = '';
  return_travel_heading_text: SafeHtml = '';
  arrival_information_heading_text: SafeHtml = '';
  departure_information_heading_text: SafeHtml = '';
  sizing_info_text: SafeHtml = '';
  additional_guest_heading_text: SafeHtml = '';
  social_sub_text: SafeHtml = '';
  submitButtonStyles: string = "";
  contentContainerStyles: string = "";
  contentHeadshotButtonStyles: string = "";
  contentHeaderDividerStyles: string = "";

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
  attendeeForm: any = FormGroup;
  isMainAttendee = false;

  hasAttendeeTypeField = false;

  mainAttendeeFormFields: Array<FormFieldType> = [];
  mainAttendeeFormFieldsAttendeeData: AttendeeType = {} as AttendeeType;

  postErrors: DynamicObjectType = {};
  groupedFields!: Record<string, FormFieldType[]>;
  originalGroupedFields!: { [key: string]: any[]; };
  save_and_complete_enabled: boolean = false;

  activatedTravelInfoGroups: ActivatedTravelInfoGroups = {
    carTravelInfoGroup: false,
    trainTravelInfoGroup: false,
    planeTravelInfoGroup: false,
    airTravelInfoGroup: false,
  };

  activatedVisaDietaryAndSpecialRequestInfoGroups: ActivatedVisaDietaryAndSpecialRequestInfoGroups = {
    visaTravelInfoGroup: false,
    dietaryRestrictionInfoGroup: false,
    specialRequestInfoGroup: false,
  };

  current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  has_next_page: boolean = false;
  $main_attendee_fields: AttendeeFieldType[] | FormFieldType[] = [];

  form_fields_constraints: Array<FormFieldConstraint> = [];
  isFormConstraintSelectFieldOpened: boolean = false;
  isFormConstraintSelectAndRadioFieldsChanged: boolean = false;
  use_default_fonts: boolean = true;
  default_heading_text_styles: DynamicObjectType = {};

  travel_info_group_content_type = 'carousel';
  travel_info_content_switch_image: SafeHtml = '';
  travel_info_content_switch_video: SafeUrl = '';

  travel_needs_group_content_type = 'carousel';
  travel_needs_content_switch_image: SafeHtml = '';
  travel_needs_content_switch_video: SafeUrl = '';

  personal_travel_info_group_content_type = 'carousel';
  personal_travel_info_content_switch_image: SafeHtml = '';
  personal_travel_info_content_switch_video: SafeUrl = '';

  departure_travel_group_content_type = 'carousel';
  departure_travel_content_switch_image: SafeHtml = '';
  departure_travel_content_switch_video: SafeUrl = '';

  return_travel_group_content_type = 'carousel';
  return_travel_content_switch_image: SafeHtml = '';
  return_travel_content_switch_video: SafeUrl = '';

  arrival_info_group_content_type = 'carousel';
  arrival_info_content_switch_image: SafeHtml = '';
  arrival_info_content_switch_video: SafeUrl = '';

  departure_info_group_content_type = 'carousel';
  departure_info_content_switch_image: SafeHtml = '';
  departure_info_content_switch_video: SafeUrl = '';

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  travel_info_heading_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  travelInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  travel_info_needs_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  travelNeedsCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  personal_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  personalTravelInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  departure_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  departureTravelInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  return_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  returnTravelInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  arrival_information_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  arrivalInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  departure_information_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  departureInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;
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
    private modalService: NgbModal,
    private router: Router,
    private sessionService: SessionService,
    private apiService: ApiService,
    private appPagesAccessService: AppPagesAccessService,
    private layoutService: LayoutService
  ) {}

  async ngOnInit() {
    this.current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();
    this.has_next_page = await this.appPagesAccessService.hasRegistrationNextPage();
    this.lastedUpdatedGlobalStyling = !empty(this.current_client_event_template) && !empty(this.current_client_event_template['lasted_updated_global_styling']) ? this.current_client_event_template['lasted_updated_global_styling'] : 0;

    this.fetchAttendee();

    this.listenEmittedEventNotifications();
    this.listenToFormFieldsConstraintsChanges();
  }

  fetchAttendee() {
    this.apiService.attendee.subscribe({
      next: (attendeeData) => {
        if (attendeeData && !empty(attendeeData) && !empty(attendeeData.id)) {
          this.existing_attendee = attendeeData;
          this.buildTemplateFromPromise();
          if (!empty(attendeeData)) {
            if (empty(attendeeData['invitation_id'])) {
              this.isMainAttendee = true;
            } else {
              this.isMainAttendee = false;
            }
          } else {
            this.isMainAttendee = false;
          }
        }
      }
    });
  }

  listenEmittedEventNotifications() {
    return false;
    this.eventEmitterService.on('radio-field-changed', ({ event, formField }: { event: MatRadioChange, formField: FormFieldType }) => {
      const is_require_air_travel_control = (
        formField
        && !empty(formField.require_air_travel_control)
        && isString(formField.require_air_travel_control)
        && strtolower(trim(formField.require_air_travel_control)) === 'yes'
      );
      const is_travel_mode_control = (
        formField
        && !empty(formField.travel_mode_control)
        && isString(formField.travel_mode_control)
        && strtolower(trim(formField.travel_mode_control)) === 'yes'
      );
      const is_require_ground_transportation_control = (
        formField
        && !empty(formField.require_ground_transportation_control)
        && isString(formField.require_ground_transportation_control)
        && strtolower(trim(formField.require_ground_transportation_control)) === 'yes'
      );
      if (
        is_require_ground_transportation_control
        || is_travel_mode_control
        || is_require_air_travel_control
      ) {
        return this.checkAndBuildTravelInfoFormGroups();
      }

      const is_current_us_visa_to_travel_control_field = (
        formField
        && !empty(formField.current_us_visa_to_travel_control)
        && isString(formField.current_us_visa_to_travel_control)
        && strtolower(trim(formField.current_us_visa_to_travel_control)) === 'yes'
      );

      if (is_current_us_visa_to_travel_control_field) {
        return this.checkAndBuildVisaDietaryAndSpecialConcernsForm();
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
    });

    this.eventEmitterService.on('select-field-opened', ({ event, formField }: { event: MatSelectChange, formField: FormFieldType }) => {
      this.isFormConstraintSelectFieldOpened = true;
    });
  }

  buildTemplateFromPromise() {
    fromPromise(this.buildTemplateData())
      .subscribe({
        next: (responseData: buildFormFieldsReturnType) => {
          if (!empty(responseData) && isObject(responseData)) {
            this.mainAttendeeFormFields = responseData.attendeeFormFields;
            this.groupedFields = this.groupBy(this.mainAttendeeFormFields, 'new_attendee_form_group');
            this.hasAttendeeTypeField = responseData.hasAttendeeTypeField;
            this.mainAttendeeFormFieldsAttendeeData = responseData.attendeeData;
            this.originalGroupedFields = !empty(this.groupedFields) ? JSON.parse(JSON.stringify(this.groupedFields)) : [];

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

          this.checkAndBuildVisaDietaryAndSpecialConcernsForm();
          this.checkAndBuildTravelInfoFormGroups();
          this.checkAndBuildFormFieldsConstraintsControlFieldsForm(true);
          this.isLoadingForm = false;
        },
        error: () => {
          this.isLoadingForm = false;
        }
      });
  }

  buildOtherTemplateFormFields() {
    if (this.groupedFields && !empty(this.groupedFields)) {
      // logic here to build other template form fields
    }
  }

  checkAndBuildFormFieldsConstraintsControlFieldsForm(is_initial_load: boolean = false) {
    const allFieldsData: FormConstraintTravelInfoAllFieldsDataType = {
      allCurrentUSVisaYesFields: [],
      allCurrentUSVisaNoFields: [],
      allCurrentUSVisaFields: [],
      allTravelNeedsFields: [],
      allPersonalTravelInfoFields: [],
      allDepartureTravelFields: [],
      allReturnTravelFields: [],
      allArrivalInfoFields: [],
      allPlaneArrivalInfoFields: [],
      allCarArrivalInfoFields: [],
      allTrainArrivalInfoFields: [],
      allDepartureInfoFields: [],
      allPlaneDepartureInfoFields: [],
      allCarDepartureInfoFields: [],
      allTrainDepartureInfoFields: [],
      allGeneralTravelInfoFields: [],
    }

    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Current us visa yes'])) {
      allFieldsData.allCurrentUSVisaYesFields = this.originalGroupedFields['Current us visa yes'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Current us visa no'])) {
      allFieldsData.allCurrentUSVisaNoFields = this.originalGroupedFields['Current us visa no'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['Current us visa'])) {
      allFieldsData.allCurrentUSVisaFields = this.originalGroupedFields['Current us visa'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['travel needs'])) {
      allFieldsData.allTravelNeedsFields = this.originalGroupedFields['travel needs'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['personal travel information'])) {
      allFieldsData.allPersonalTravelInfoFields = this.originalGroupedFields['personal travel information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['departure travel'])) {
      allFieldsData.allDepartureTravelFields = this.originalGroupedFields['departure travel'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['return travel'])) {
      allFieldsData.allReturnTravelFields = this.originalGroupedFields['return travel'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['arrival information'])) {
      allFieldsData.allArrivalInfoFields = this.originalGroupedFields['arrival information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['departure information'])) {
      allFieldsData.allDepartureInfoFields = this.originalGroupedFields['departure information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['plane arrival information'])) {
      allFieldsData.allPlaneArrivalInfoFields = this.originalGroupedFields['plane arrival information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['plane departure information'])) {
      allFieldsData.allPlaneDepartureInfoFields = this.originalGroupedFields['plane departure information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['train arrival information'])) {
      allFieldsData.allTrainArrivalInfoFields = this.originalGroupedFields['train arrival information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['train departure information'])) {
      allFieldsData.allTrainArrivalInfoFields = this.originalGroupedFields['train departure information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['car arrival information'])) {
      allFieldsData.allCarArrivalInfoFields = this.originalGroupedFields['car arrival information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['car departure information'])) {
      allFieldsData.allCarArrivalInfoFields = this.originalGroupedFields['car departure information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['general travel information'])) {
      allFieldsData.allGeneralTravelInfoFields = this.originalGroupedFields['general travel information'];
    }

    if (!empty(this.form_fields_constraints)) {
      this.form_fields_constraints.forEach((formFieldsConstraintControlField) => {

        const pageHasConstraintField = (
          this.mainAttendeeFormFields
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

              allFieldsData.allCurrentUSVisaNoFields = this.formFieldsFilterHandler(allFieldsData.allCurrentUSVisaNoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allCurrentUSVisaYesFields = this.formFieldsFilterHandler(allFieldsData.allCurrentUSVisaYesFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allCurrentUSVisaFields = this.formFieldsFilterHandler(allFieldsData.allCurrentUSVisaFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allReturnTravelFields = this.formFieldsFilterHandler(allFieldsData.allReturnTravelFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allDepartureTravelFields = this.formFieldsFilterHandler(allFieldsData.allDepartureTravelFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allTravelNeedsFields = this.formFieldsFilterHandler(allFieldsData.allTravelNeedsFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allPersonalTravelInfoFields = this.formFieldsFilterHandler(allFieldsData.allPersonalTravelInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allDepartureInfoFields = this.formFieldsFilterHandler(allFieldsData.allDepartureInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allArrivalInfoFields = this.formFieldsFilterHandler(allFieldsData.allArrivalInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allPlaneDepartureInfoFields = this.formFieldsFilterHandler(allFieldsData.allPlaneDepartureInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allPlaneArrivalInfoFields = this.formFieldsFilterHandler(allFieldsData.allPlaneArrivalInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allCarArrivalInfoFields = this.formFieldsFilterHandler(allFieldsData.allCarArrivalInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allCarDepartureInfoFields = this.formFieldsFilterHandler(allFieldsData.allCarDepartureInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allTrainArrivalInfoFields = this.formFieldsFilterHandler(allFieldsData.allTrainArrivalInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allTrainDepartureInfoFields = this.formFieldsFilterHandler(allFieldsData.allTrainDepartureInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allGeneralTravelInfoFields = this.formFieldsFilterHandler(allFieldsData.allGeneralTravelInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
            }

          })
        }
      });

      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Current us visa yes')
      ) {
        this.groupedFields['Current us visa yes'] = allFieldsData.allCurrentUSVisaYesFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Current us visa no')
      ) {
        this.groupedFields['Current us visa no'] = allFieldsData.allCurrentUSVisaNoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'Current us visa')
      ) {
        this.groupedFields['Current us visa'] = allFieldsData.allCurrentUSVisaFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'travel needs')
      ) {
        this.groupedFields['travel needs'] = allFieldsData.allTravelNeedsFields;
      }

      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'personal travel information')
      ) {
        this.groupedFields['personal travel information'] = allFieldsData.allPersonalTravelInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'departure travel')
      ) {
        this.groupedFields['departure travel'] = allFieldsData.allDepartureTravelFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'return travel')
      ) {
        this.groupedFields['return travel'] = allFieldsData.allReturnTravelFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'plane arrival information')
      ) {
        this.groupedFields['plane arrival information'] = allFieldsData.allPlaneArrivalInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'arrival information')
      ) {
        this.groupedFields['arrival information'] = allFieldsData.allArrivalInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'car arrival information')
      ) {
        this.groupedFields['car arrival information'] = allFieldsData.allCarArrivalInfoFields
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'train arrival information')
      ) {
        this.groupedFields['train arrival information'] = allFieldsData.allTrainArrivalInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'departure information')
      ) {
        this.groupedFields['departure information'] = allFieldsData.allDepartureInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'plane departure information')
      ) {
        this.groupedFields['plane departure information'] = allFieldsData.allPlaneDepartureInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'car departure information')
      ) {
        this.groupedFields['car departure information'] = allFieldsData.allCarDepartureInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'train departure information')
      ) {
        this.groupedFields['train departure information'] = allFieldsData.allTrainDepartureInfoFields;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'general travel information')
      ) {
        this.groupedFields['general travel information'] = allFieldsData.allGeneralTravelInfoFields;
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

  checkAndBuildVisaDietaryAndSpecialConcernsForm() {
    return false;
    const postData: FormFieldType = (this.attendeeForm as FormGroup).value;

    if (
      this.activatedVisaDietaryAndSpecialRequestInfoGroups
    ) {

      let current_us_visa_to_travel_control_field = null;

      current_us_visa_to_travel_control_field = (
        this.groupedFields['Current us visa no']
        && isArray(this.groupedFields['Current us visa no'])
        && !empty(this.groupedFields['Current us visa no'])
      ) ? this.groupedFields['Current us visa no']
        .find((formField) => (
          (formField
            && !empty(formField.current_us_visa_to_travel_control)
            && isString(formField.current_us_visa_to_travel_control)
            && strtolower(trim(formField.current_us_visa_to_travel_control)) === 'yes'
          )
        )) : null;

      if (
        current_us_visa_to_travel_control_field
        && !empty(current_us_visa_to_travel_control_field)
        && current_us_visa_to_travel_control_field.machine_name
      ) {
        if (
          postData[current_us_visa_to_travel_control_field.machine_name]
          && isString(postData[current_us_visa_to_travel_control_field.machine_name])
          && strtolower(trim(postData[current_us_visa_to_travel_control_field.machine_name])) === "yes"
        ) {
          this.activatedVisaDietaryAndSpecialRequestInfoGroups.visaTravelInfoGroup = true;
        } else {
          this.activatedVisaDietaryAndSpecialRequestInfoGroups.visaTravelInfoGroup = false;
        }
      }
    }

  }

  checkAndBuildTravelInfoFormGroups() {
    return null;
    let postData: FormFieldType = (this.attendeeForm as FormGroup).value;
    const attendee_fields: Array<AttendeeFieldType> = (this.current_event && this.current_event.attendee_fields) ? this.current_event.attendee_fields : [];

    let require_how_will_you_be_travelling_travel_control_field = null;
    let require_air_travel_control_field = null;
    let require_ground_travel_control_field = null;

    require_how_will_you_be_travelling_travel_control_field = (
      attendee_fields
      && isArray(attendee_fields)
      && !empty(attendee_fields)
    ) ? attendee_fields
      .find((formField) => (
        (formField
          && !empty(formField.travel_mode_control)
          && isString(formField.travel_mode_control)
          && strtolower(trim(formField.travel_mode_control)) === 'yes'
        )
      )) : null;
    require_air_travel_control_field = (
      attendee_fields
      && isArray(attendee_fields)
      && !empty(attendee_fields)
    ) ? attendee_fields.find((formField) => (
      (formField
        && !empty(formField.require_air_travel_control)
        && isString(formField.require_air_travel_control)
        && strtolower(trim(formField.require_air_travel_control)) === 'yes'
      )
    )) : null;
    require_ground_travel_control_field = (
      attendee_fields
      && isArray(attendee_fields)
      && !empty(attendee_fields)
    ) ? attendee_fields.find((formField) => (
      (
        formField
        && !empty(formField.require_ground_transportation_control)
        && isString(formField.require_ground_transportation_control)
        && strtolower(trim(formField.require_ground_transportation_control)) === 'yes'
      )
    )) : null;

    if (
      require_how_will_you_be_travelling_travel_control_field
      && require_how_will_you_be_travelling_travel_control_field.machine_name
      && postData[require_how_will_you_be_travelling_travel_control_field.machine_name]
      && isString(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])
      && strtolower(trim(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])) === "plane"
    ) {
      this.showGroundTravelControlField();
      this.showAirTravelControlField();
      let postData: FormFieldType = (this.attendeeForm as FormGroup).value;
      if (
        require_air_travel_control_field
        && require_air_travel_control_field.machine_name
        && postData[require_air_travel_control_field.machine_name]
        && isString(postData[require_air_travel_control_field.machine_name])
        && strtolower(trim(postData[require_air_travel_control_field.machine_name])) === "yes"
      ) {
        this.activatedTravelInfoGroups.carTravelInfoGroup = false;
        this.activatedTravelInfoGroups.trainTravelInfoGroup = false;
        this.activatedTravelInfoGroups.planeTravelInfoGroup = false;
        this.activatedTravelInfoGroups.airTravelInfoGroup = true;
      } else if (
        require_air_travel_control_field
        && require_air_travel_control_field.machine_name
        && postData[require_air_travel_control_field.machine_name]
        && isString(postData[require_air_travel_control_field.machine_name])
        && strtolower(trim(postData[require_air_travel_control_field.machine_name])) === "no"
      ) {
        if (
          require_ground_travel_control_field
          && require_ground_travel_control_field.machine_name
          && postData[require_ground_travel_control_field.machine_name]
          && isString(postData[require_ground_travel_control_field.machine_name])
          && strtolower(trim(postData[require_ground_travel_control_field.machine_name])) === "yes"
        ) {
          this.activatedTravelInfoGroups.airTravelInfoGroup = false;
          this.activatedTravelInfoGroups.carTravelInfoGroup = false;
          this.activatedTravelInfoGroups.trainTravelInfoGroup = false;
          this.activatedTravelInfoGroups.planeTravelInfoGroup = true;
        } else if (
          require_ground_travel_control_field
          && require_ground_travel_control_field.machine_name
          && postData[require_ground_travel_control_field.machine_name]
          && isString(postData[require_ground_travel_control_field.machine_name])
          && strtolower(trim(postData[require_ground_travel_control_field.machine_name])) === "no"
        ) {
          this.activatedTravelInfoGroups.airTravelInfoGroup = false;
          this.activatedTravelInfoGroups.planeTravelInfoGroup = false;
          this.activatedTravelInfoGroups.trainTravelInfoGroup = false;
          this.activatedTravelInfoGroups.carTravelInfoGroup = true;
        }
      } else if (
        !(
          require_air_travel_control_field
          && require_air_travel_control_field.machine_name
        )
        && !(
          require_ground_travel_control_field
          && require_ground_travel_control_field.machine_name
          && postData[require_ground_travel_control_field.machine_name]
          && isString(postData[require_ground_travel_control_field.machine_name])
          && inArray(strtolower(trim(postData[require_ground_travel_control_field.machine_name])), ['yes', 'no'])
        )
      ) {
        this.activatedTravelInfoGroups.carTravelInfoGroup = false;
        this.activatedTravelInfoGroups.trainTravelInfoGroup = false;
        this.activatedTravelInfoGroups.planeTravelInfoGroup = false;
        this.activatedTravelInfoGroups.airTravelInfoGroup = true;
      } else {
        this.activatedTravelInfoGroups.airTravelInfoGroup = false;
        this.activatedTravelInfoGroups.planeTravelInfoGroup = false;
        this.activatedTravelInfoGroups.trainTravelInfoGroup = false;
        this.activatedTravelInfoGroups.carTravelInfoGroup = false;
      }
    } else if (
      require_how_will_you_be_travelling_travel_control_field
      && require_how_will_you_be_travelling_travel_control_field.machine_name
      && postData[require_how_will_you_be_travelling_travel_control_field.machine_name]
      && isString(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])
      && strtolower(trim(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])) === "train"
    ) {
      this.showGroundTravelControlField();
      this.hideAirTravelControlField();
      let postData: FormFieldType = (this.attendeeForm as FormGroup).value;

      if (
        require_ground_travel_control_field
        && require_ground_travel_control_field.machine_name
        && postData[require_ground_travel_control_field.machine_name]
        && isString(postData[require_ground_travel_control_field.machine_name])
        && strtolower(trim(postData[require_ground_travel_control_field.machine_name])) === "yes"
      ) {
        this.activatedTravelInfoGroups.airTravelInfoGroup = false;
        this.activatedTravelInfoGroups.carTravelInfoGroup = false;
        this.activatedTravelInfoGroups.planeTravelInfoGroup = false;
        this.activatedTravelInfoGroups.trainTravelInfoGroup = true;
      } else if (
        require_ground_travel_control_field
        && require_ground_travel_control_field.machine_name
        && postData[require_ground_travel_control_field.machine_name]
        && isString(postData[require_ground_travel_control_field.machine_name])
        && strtolower(trim(postData[require_ground_travel_control_field.machine_name])) === "no"
      ) {
        this.activatedTravelInfoGroups.airTravelInfoGroup = false;
        this.activatedTravelInfoGroups.planeTravelInfoGroup = false;
        this.activatedTravelInfoGroups.trainTravelInfoGroup = false;
        this.activatedTravelInfoGroups.carTravelInfoGroup = true;
      }
      if (!empty(this.airTravelControlFieldMachineName)) {
        if (
          require_air_travel_control_field
          && require_air_travel_control_field.type
        ) {
          switch (require_air_travel_control_field.type) {
            case 'text':
              (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('N/A');
              break;
            case 'radio':
              if (
                require_air_travel_control_field.options
                && isArray(require_air_travel_control_field.options)
                && inArray('No', require_air_travel_control_field.options)
              ) {
                (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('No');
              } else {
                (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('');
              }
              break;
            default:
              (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('');
              break;
          }
        } else {
          (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('');
        }
      }
    } else if (
      require_how_will_you_be_travelling_travel_control_field
      && require_how_will_you_be_travelling_travel_control_field.machine_name
      && postData[require_how_will_you_be_travelling_travel_control_field.machine_name]
      && isString(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])
      && strtolower(trim(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])) === "car"
    ) {
      this.hideAirTravelControlField();
      this.hideGroundTravelControlField();
      this.activatedTravelInfoGroups.airTravelInfoGroup = false;
      this.activatedTravelInfoGroups.planeTravelInfoGroup = false;
      this.activatedTravelInfoGroups.trainTravelInfoGroup = false;
      this.activatedTravelInfoGroups.carTravelInfoGroup = true;

      if (!empty(this.airTravelControlFieldMachineName)) {
        if (
          require_air_travel_control_field
          && require_air_travel_control_field.type
        ) {
          switch (require_air_travel_control_field.type) {
            case 'text':
              (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('N/A');
              break;
            case 'radio':
              if (
                require_air_travel_control_field.options
                && isArray(require_air_travel_control_field.options)
                && inArray('No', require_air_travel_control_field.options)
              ) {
                (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('No');
              } else {
                (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('');
              }
              break;
            default:
              (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('');
              break;
          }
        } else {
          (this.attendeeForm as FormGroup).get(this.airTravelControlFieldMachineName)?.setValue('');
        }
      }

      if (!empty(this.groundControlFieldMachineName)) {
        if (
          require_ground_travel_control_field
          && require_ground_travel_control_field.type
        ) {
          switch (require_ground_travel_control_field.type) {
            case 'text':
              (this.attendeeForm as FormGroup).get(this.groundControlFieldMachineName)?.setValue('N/A');
              break;
            case 'radio':
              if (
                require_ground_travel_control_field.options
                && isArray(require_ground_travel_control_field.options)
                && inArray('No', require_ground_travel_control_field.options)
              ) {
                (this.attendeeForm as FormGroup).get(this.groundControlFieldMachineName)?.setValue('No');
              } else {
                (this.attendeeForm as FormGroup).get(this.groundControlFieldMachineName)?.setValue('');
              }
              break;
            default:
              (this.attendeeForm as FormGroup).get(this.groundControlFieldMachineName)?.setValue('');
              break;
          }
        } else {
          (this.attendeeForm as FormGroup).get(this.groundControlFieldMachineName)?.setValue('');
        }
      }
    } else {
      this.hideGroundTravelControlField();
      this.hideAirTravelControlField();
    }
  }

  get airTravelControlFieldMachineName() {
    let fieldMachineName = '';
    if (
      isArray(this.groupedFields['travel needs'])
      && !empty(this.groupedFields['travel needs'])
    ) {
      const controlField = this.groupedFields['travel needs'].find((formField) => (
        (
          formField
          && !empty(formField.require_air_travel_control)
          && isString(formField.require_air_travel_control)
          && strtolower(trim(formField.require_air_travel_control)) === 'yes'
        )
      ));
      if (controlField && !empty(controlField) && !empty(controlField.machine_name)) {
        fieldMachineName = controlField.machine_name;
      }
    }

    return fieldMachineName;

  }

  get groundControlFieldMachineName() {
    let fieldMachineName = '';
    if (
      isArray(this.groupedFields['travel needs'])
      && !empty(this.groupedFields['travel needs'])
    ) {
      const controlField = this.groupedFields['travel needs'].find((formField) => (
        (
          formField
          && !empty(formField.require_ground_transportation_control)
          && isString(formField.require_ground_transportation_control)
          && strtolower(trim(formField.require_ground_transportation_control)) === 'yes'
        )
      ));
      if (controlField && !empty(controlField) && !empty(controlField.machine_name)) {
        fieldMachineName = controlField.machine_name;
      }
    }

    return fieldMachineName;

  }

  hideAirTravelControlField() {
    if (
      isArray(this.groupedFields['travel needs'])
      && !empty(this.groupedFields['travel needs'])
    ) {
      this.groupedFields['travel needs'] = this.groupedFields['travel needs'].map((formFieldParam) => {
        const formField = formFieldParam;
        if (
          formField
          && !empty(formField.require_air_travel_control)
          && isString(formField.require_air_travel_control)
          && strtolower(trim(formField.require_air_travel_control)) === 'yes'
        ) {
          formField.hide_travel_need_field = true;
        }

        return formField;

      });
    }
  }

  showAirTravelControlField() {
    let eligible_for_air_travel_control = null;
    if (
      this.$main_attendee_fields
      && !empty(this.$main_attendee_fields)
    ) {
      if (!empty(this.$main_attendee_fields)) {
        eligible_for_air_travel_control = this.$main_attendee_fields
          .find((formField) => (
            (formField
              && !empty(formField['eligible_for_air_travel_control'])
              && isString(formField['eligible_for_air_travel_control'])
              && strtolower(trim(formField['eligible_for_air_travel_control'])) === 'yes'
            )
          ));
      }
    }
    if (
      isArray(this.groupedFields['travel needs'])
      && !empty(this.groupedFields['travel needs'])
    ) {
      if (
        eligible_for_air_travel_control
        && !empty(eligible_for_air_travel_control)
        && eligible_for_air_travel_control.machine_name
      ) {
        if (
          !(
            this.existing_attendee[eligible_for_air_travel_control.machine_name]
            && isString(this.existing_attendee[eligible_for_air_travel_control.machine_name])
            && strtolower(trim(this.existing_attendee[eligible_for_air_travel_control.machine_name])) === 'no'
          )
        ) {
          this.groupedFields['travel needs'] = this.groupedFields['travel needs'].map((formFieldParam) => {
            const formField = formFieldParam;
            if (
              formField
              && !empty(formField.require_air_travel_control)
              && isString(formField.require_air_travel_control)
              && strtolower(trim(formField.require_air_travel_control)) === 'yes'
            ) {
              formField.hide_travel_need_field = false;
            }
            return formField;
          });
        } else {
          (this.attendeeForm as FormGroup).get('require_air_travel')?.setValue('No');
        }
      } else {
        (this.attendeeForm as FormGroup).get('require_air_travel')?.setValue('No');
      }
    }
  }

  hideGroundTravelControlField() {
    if (
      isArray(this.groupedFields['travel needs'])
      && !empty(this.groupedFields['travel needs'])
    ) {
      this.groupedFields['travel needs'] = this.groupedFields['travel needs'].map((formFieldParam) => {
        const formField = formFieldParam;
        if (
          formField
          && !empty(formField.require_ground_transportation_control)
          && isString(formField.require_ground_transportation_control)
          && strtolower(trim(formField.require_ground_transportation_control)) === 'yes'
        ) {
          formField.hide_travel_need_field = true;
        }

        return formField;

      });
    }
  }

  showGroundTravelControlField() {
    let eligible_for_ground_transportation_control = null;
    if (
      this.$main_attendee_fields
      && !empty(this.$main_attendee_fields)
    ) {
      if (!empty(this.$main_attendee_fields)) {
        eligible_for_ground_transportation_control = this.$main_attendee_fields
          .find((formField) => (
            (formField
              && !empty(formField['eligible_for_ground_transportation_control'])
              && isString(formField['eligible_for_ground_transportation_control'])
              && strtolower(trim(formField['eligible_for_ground_transportation_control'])) === 'yes'
            )
          ));
      }
    }
    if (
      isArray(this.groupedFields['travel needs'])
      && !empty(this.groupedFields['travel needs'])
    ) {
      if (
        eligible_for_ground_transportation_control
        && !empty(eligible_for_ground_transportation_control)
        && eligible_for_ground_transportation_control.machine_name
      ) {
        if (
          !(
            this.existing_attendee[eligible_for_ground_transportation_control.machine_name]
            && isString(this.existing_attendee[eligible_for_ground_transportation_control.machine_name])
            && strtolower(trim(this.existing_attendee[eligible_for_ground_transportation_control.machine_name])) === 'no'
          )
        ) {
          this.groupedFields['travel needs'] = this.groupedFields['travel needs'].map((formFieldParam) => {
            const formField = formFieldParam;
            if (
              formField
              && !empty(formField.require_ground_transportation_control)
              && isString(formField.require_ground_transportation_control)
              && strtolower(trim(formField.require_ground_transportation_control)) === 'yes'
            ) {
              formField.hide_travel_need_field = false;
            }
            return formField;
          });
        } else {
          (this.attendeeForm as FormGroup).get('require_ground_transportation')?.setValue('No');
        }
      } else {
        (this.attendeeForm as FormGroup).get('require_ground_transportation')?.setValue('No');
      }
    }
  }

  async handleRegistrationFormSubmission(
    formAction: FormSubmissionActionType = FormSubmissionActionType.submit,
  ) {
    this.postErrors = {};
    const returnedPostData = (this.attendeeForm as FormGroup).value;
    returnedPostData.main_attendee_id = this.existing_attendee.id || ""
    returnedPostData.form_action = formAction;
    this.processRegistrationFormSubmission(returnedPostData)
      .subscribe(
        this.processRegistrationSubscriptionHandler(returnedPostData)
      );
  }

  checkAndUpdateInvalidFormControl() {
    Object.values((this.attendeeForm as FormGroup).controls).forEach((control) => {
      control.markAsDirty();
      control.updateValueAndValidity();
    })
  }

  processRegistrationSubscriptionHandler(returnedPostData: DynamicObjectType): Partial<Observer<any>> {
    return {
      next: async (response: ApiResponsePayload) => {
        this.eventEmitterService.emit({
          name: "crop-images",
          value: {}
        });
        if (response && response.success) {
          const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
          const main_attendee_id = response.data['main_attendee_id'];
          const main_attendee_already_registered = response.data['main_attendee_already_registered'];
          if (!empty(main_attendee_id)) {
            if (!empty(authSessionUser)) {
              if (isObject(authSessionUser)) {
                const newSessionUser = {
                  ...authSessionUser,
                  main_attendee_id
                };
                await this.sessionService.setUser(newSessionUser);
              }
            }
          }
          if (returnedPostData && returnedPostData['form_action'] === FormSubmissionActionType.saveAndCompleteLater) {
            const modalRef: NgbModalRef = this.modalService.open(RegistrationSavedModalComponent, {
              animation: true,
              centered: false,
              backdrop: 'static',
              keyboard: false,
              modalDialogClass: 'custom-modal',
            })
            modalRef.componentInstance.user = this.existing_attendee;
            modalRef.result.then((result) => {
              return this.router.navigate(['/']);
            })
          } else if (returnedPostData && returnedPostData['form_action'] === FormSubmissionActionType.back) {
            // get the previous page from response. If none, return to homepage
            const previousRegistrationPageRoute = this.appPagesAccessService.getPreviousRegistrationPage(response);
            if (!empty(previousRegistrationPageRoute)) {
              return this.router.navigate([previousRegistrationPageRoute])
            }
            return this.router.navigate(['/'])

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
          && error['deleteImagesResult']
          && isArray(error['deleteImagesResult'])
          && !empty(error['deleteImagesResult'])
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

  processRegistrationFormSubmission(returnedPostData: DynamicObjectType) {
    if (returnedPostData && isObject(returnedPostData)) {
      this.overlaySpinnerService.displaySpinnerMessage('Please wait, we are processing your registration.');
      this.httpRequestService.setHttpHeaders(null, true)
      return this.httpRequestService.post('/registration/travel-info', returnedPostData)
    }
    return throwError(() => ({ error: `We could not complete your registration at the moment. Please make sure to provide all information to continue`, displayError: true }))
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
        isString(this.selected_page_template_data['travel_info_text'])
        && !empty(trim(this.selected_page_template_data['travel_info_text']))
      ) {
        this.travel_info_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['travel_info_text']))
      }
      if (
        isString(this.selected_page_template_data['ground_transport_text'])
        && !empty(trim(this.selected_page_template_data['ground_transport_text']))
      ) {
        this.ground_transport_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['ground_transport_text']))
      }
      if (
        isString(this.selected_page_template_data['personal_info_text'])
        && !empty(trim(this.selected_page_template_data['personal_info_text']))
      ) {
        this.personal_info_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['personal_info_text']))
      }
      if (
        isString(this.selected_page_template_data['departure_travel_heading_text'])
        && !empty(trim(this.selected_page_template_data['departure_travel_heading_text']))
      ) {
        this.departure_travel_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['departure_travel_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['travel_needs_text'])
        && !empty(trim(this.selected_page_template_data['travel_needs_text']))
      ) {
        this.travel_needs_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['travel_needs_text']))
      }
      if (
        isString(this.selected_page_template_data['return_travel_heading_text'])
        && !empty(trim(this.selected_page_template_data['return_travel_heading_text']))
      ) {
        this.return_travel_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['return_travel_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['arrival_information_heading_text'])
        && !empty(trim(this.selected_page_template_data['arrival_information_heading_text']))
      ) {
        this.arrival_information_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['arrival_information_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['departure_information_heading_text'])
        && !empty(trim(this.selected_page_template_data['departure_information_heading_text']))
      ) {
        this.departure_information_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['departure_information_heading_text']))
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

      // travel info
      if (
        isString(this.selected_page_template_data['travel_info_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['travel_info_media_group_type_field']))
      ) {
        this.travel_info_group_content_type = trim(this.selected_page_template_data['travel_info_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['travel_info_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['travel_info_content_switch_image']))
      ) {
        this.travel_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['travel_info_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['travel_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['travel_info_content_switch_video']))
      ) {
        this.travel_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['travel_info_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['travel_info_heading_carousel_items']) && !empty(this.selected_page_template_data['travel_info_heading_carousel_items']))) {
        const travel_info_heading_carousel_items = this.selected_page_template_data['travel_info_heading_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(travel_info_heading_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.travel_info_heading_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.travel_info_heading_carousel_items) && this.travel_info_heading_carousel_items.length > 1) {
          this.travelInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //travel needs
      if (
        isString(this.selected_page_template_data['travel_needs_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['travel_needs_media_group_type_field']))
      ) {
        this.travel_needs_group_content_type = trim(this.selected_page_template_data['travel_needs_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['travel_needs_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['travel_needs_content_switch_image']))
      ) {
        this.travel_needs_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['travel_needs_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['travel_needs_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['travel_needs_content_switch_video']))
      ) {
        this.travel_needs_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['travel_needs_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['travel_info_needs_carousel_items']) && !empty(this.selected_page_template_data['travel_info_needs_carousel_items']))) {
        const travel_info_needs_carousel_items = this.selected_page_template_data['travel_info_needs_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(travel_info_needs_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.travel_info_needs_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.travel_info_needs_carousel_items) && this.travel_info_needs_carousel_items.length > 1) {
          this.travelNeedsCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //personal info travel information
      if (
        isString(this.selected_page_template_data['personal_travel_info_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['personal_travel_info_media_group_type_field']))
      ) {
        this.personal_travel_info_group_content_type = trim(this.selected_page_template_data['personal_travel_info_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['personal_travel_info_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['personal_travel_info_content_switch_image']))
      ) {
        this.personal_travel_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['personal_travel_info_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['personal_travel_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['personal_travel_info_content_switch_video']))
      ) {
        this.personal_travel_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['personal_travel_info_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['personal_travel_info_carousel_items']) && !empty(this.selected_page_template_data['personal_travel_info_carousel_items']))) {
        const personal_travel_info_carousel_items = this.selected_page_template_data['personal_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(personal_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.personal_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.personal_travel_info_carousel_items) && this.personal_travel_info_carousel_items.length > 1) {
          this.personalTravelInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //departure travel
      if (
        isString(this.selected_page_template_data['departure_travel_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['departure_travel_media_group_type_field']))
      ) {
        this.departure_travel_group_content_type = trim(this.selected_page_template_data['departure_travel_media_group_type_field'])
      }
      if (
        isString(this.selected_page_template_data['departure_travel_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['departure_travel_content_switch_image']))
      ) {
        this.departure_travel_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['departure_travel_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['departure_travel_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['departure_travel_content_switch_video']))
      ) {
        this.departure_travel_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['departure_travel_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['departure_travel_info_carousel_items']) && !empty(this.selected_page_template_data['departure_travel_info_carousel_items']))) {
        const departure_travel_info_carousel_items = this.selected_page_template_data['departure_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(departure_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.departure_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.departure_travel_info_carousel_items) && this.departure_travel_info_carousel_items.length > 1) {
          this.departureTravelInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //return travel
      if (
        isString(this.selected_page_template_data['return_travel_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['return_travel_media_group_type_field']))
      ) {
        this.return_travel_group_content_type = trim(this.selected_page_template_data['return_travel_media_group_type_field'])
      }
      if (
        isString(this.selected_page_template_data['return_travel_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['return_travel_content_switch_image']))
      ) {
        this.return_travel_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['return_travel_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['return_travel_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['return_travel_content_switch_video']))
      ) {
        this.return_travel_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['return_travel_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['return_travel_info_carousel_items']) && !empty(this.selected_page_template_data['return_travel_info_carousel_items']))) {
        const return_travel_info_carousel_items = this.selected_page_template_data['return_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(return_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.return_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.return_travel_info_carousel_items) && this.return_travel_info_carousel_items.length > 1) {
          this.returnTravelInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //arrival travel
      if (
        isString(this.selected_page_template_data['arrival_info_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['arrival_info_media_group_type_field']))
      ) {
        this.arrival_info_group_content_type = trim(this.selected_page_template_data['arrival_info_media_group_type_field'])
      }
      if (
        isString(this.selected_page_template_data['arrival_info_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['arrival_info_content_switch_image']))
      ) {
        this.arrival_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['arrival_info_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['arrival_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['arrival_info_content_switch_video']))
      ) {
        this.arrival_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['arrival_info_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['arrival_information_info_carousel_items']) && !empty(this.selected_page_template_data['arrival_information_info_carousel_items']))) {
        const arrival_information_info_carousel_items = this.selected_page_template_data['arrival_information_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(arrival_information_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.arrival_information_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.arrival_information_info_carousel_items) && this.arrival_information_info_carousel_items.length > 1) {
          this.arrivalInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //departure info
      if (
        isString(this.selected_page_template_data['departure_info_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['departure_info_media_group_type_field']))
      ) {
        this.departure_info_group_content_type = trim(this.selected_page_template_data['departure_info_media_group_type_field'])
      }
      if (
        isString(this.selected_page_template_data['departure_info_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['departure_info_content_switch_image']))
      ) {
        this.departure_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['departure_info_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['departure_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['departure_info_content_switch_video']))
      ) {
        this.departure_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['departure_info_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['departure_information_info_carousel_items']) && !empty(this.selected_page_template_data['departure_information_info_carousel_items']))) {
        const departure_information_info_carousel_items = this.selected_page_template_data['departure_information_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(departure_information_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.departure_information_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.departure_information_info_carousel_items) && this.departure_information_info_carousel_items.length > 1) {
          this.departureInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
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
              $main_attendee_fields.push($field);
              if (enabled_guest_registration && !empty($field['guest_number_control']) && isString($field['guest_number_control']) && $field['guest_number_control'].toUpperCase() === 'YES') {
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

      const travel_form_sections = [
        'Current us visa yes',
        'Current us visa no',
        'Current us visa',
        'travel needs',
        'personal travel information',
        'departure travel',
        'return travel',
        'plane arrival information',
        'car arrival information',
        'train arrival information',
        'arrival information',
        'plane departure information',
        'car departure information',
        'train departure information',
        'departure information',
      ]
      const airTravelSection = 'air-travel';
      let form_fields: AttendeeFormField[] = [];
      this.$main_attendee_fields = $main_attendee_fields;
      $main_attendee_fields.filter(field => field['section'] === airTravelSection).forEach((field: AttendeeFormField) => {
        const hasFormGroupField = (
          field['attendee_form_group']
          && isArray(field['attendee_form_group'])
        ) ? (field['attendee_form_group'] as string[]).some((formGroup) => (
          (
            formGroup
            && isString(formGroup)
            && inArray(formGroup, travel_form_sections)
          )
        )) : false;
        if (hasFormGroupField) {
          travel_form_sections.forEach(section => {

            if (
              !empty(field)
              && isObject(field)
              && !empty(field.attendee_form_group)
              && isArray(field.attendee_form_group)
              && inArray(section, field.attendee_form_group)
              && !empty(field.section)
              && isString(field.section)
            ) {
              const fieldTemp = JSON.parse(JSON.stringify(field));
              fieldTemp.new_attendee_form_group = section;
              form_fields.push(fieldTemp)
            }
          })
        } else if (!empty(field['machine_name'])) {
          field['new_attendee_form_group'] = 'general travel information';
          form_fields.push(field)
        }
      })
      form_fields = this.sortEventAttendeeFields(form_fields, 'idx_frontend');
      buildFormFieldsReturnData = this.buildAttendeesEventRegistrationFormFields(form_fields);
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
      $attendee_data = $existing_attendee;
    } else if (!empty(index) && !empty($existing_guest_attendees[index - 1])) {
      $attendee_data = $existing_guest_attendees[index - 1];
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

        let is_image_upload_field = (!empty($form_field_record['type']) && strtolower(trim($form_field_record['type'])) === "image_upload");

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

        let age_group_child_fields = ["first_name", "last_name", "relationship", "age_group"];
        let adult_field_class = `${(!empty($form_field_record['machine_name']) && !inArray(strtolower(trim($form_field_record['machine_name'])), age_group_child_fields)) ? 'adult_field' : ''}`;
        let form_field_default_value = (!empty($attendee) && !empty(trim($form_field_record['machine_name'])) && !empty($attendee[$form_field_record['machine_name']])) ? $attendee[$form_field_record['machine_name']] : "";

        let option_list_items: string[] = [];
        if (inArray($form_field_record['type'], ['checkbox', 'radio', 'multi_checkbox', 'multi_select', 'select'])) {
          if (
            inArray($form_field_record['type'], ['multi_checkbox', 'multi_select'])
            && !empty($form_field_record['machine_name'])
            && !empty($attendee[$form_field_record['machine_name']])
            && isArray($attendee[$form_field_record['machine_name']])
            && $attendee[$form_field_record['machine_name']].length > 0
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
          is_required_for_frontend
        }

        if ($section === "main_attendee") {
          if (empty($attendee_data) && !empty($logged_in_user) && is_pre_populate_user_info) {
            $attendee = $logged_in_user;
            if (is_cc_email_field) {
              $attendee['cc_email'] = !empty($attendee['email']) ? $attendee['email'] : '';
            }
          }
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
              [$form_field_record['machine_name'] + '_uploaded_image']: [form_field_default_value],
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
      this.attendeeForm = this.fb.group(formControlFields);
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
  protected readonly isArray = isArray;
  protected readonly count = count;
  protected readonly String = String;
  protected readonly FormSubmissionActionType = FormSubmissionActionType;
}