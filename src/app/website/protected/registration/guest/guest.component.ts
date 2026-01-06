import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import {firstValueFrom, Observable, Observer, of, throwError, forkJoin, mergeMap, map} from 'rxjs';
import { fromPromise } from 'rxjs/internal/observable/innerFrom';
import { BaseService } from '@self-config/services/base.service';
import {
  DynamicObjectType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  AttendeeFieldType,
  AttendeeType,
  FormFieldType,
  buildFormFieldsReturnType,
  ActivatedTravelInfoGroups,
  FormSubmissionActionType,
  FileUploadPreSignedUrlType,
  ImageFileTypes,
  FileUploadResponseType,
  ApiResponsePayload,
  ActivatedVisaDietaryAndSpecialRequestInfoGroups,
  RegistrationStatusTypes,
  FormFieldConstraint,
  FormConstraintTravelInfoAllFieldsDataType,
  FormFieldVisibilityConstraintType, FormConstraintAllFieldsDataType,
  BASE_CONTENT_SWITCH_CAROUSEL_CONFIG,
  CarouselMedia,
  DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE,
  CONTENT_SWITCH_CAROUSEL_CONFIG
} from '@self-config/types';
import {
  count,
  empty,
  inArray,
  isArray,
  isBoolean, isNull,
  isNumber,
  isObject,
  isString, isUndefined, makeRandomString,
  reindex, str_replace,
  strtolower,
  strtoupper,
  trim,
  underscore
} from '@self-config/utils/auxiliary';
import {ApiService} from "../../../../services/api.service";
import {MatRadioChange} from "@angular/material/radio";
import {
  RegistrationSavedModalComponent
} from "../../../../shared-platform-components/modals/registration-saved-modal/registration-saved-modal.component";
import {
  RegistrationConfirmedModalComponent
} from "../../../../shared-platform-components/modals/registration-confirmed-modal/registration-confirmed-modal.component";
import { RegistrationUpdatedModalComponent } from 'src/app/shared-platform-components/modals/registration-updated-modal/registration-updated-modal.component';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { EventData } from '@self-config/services/event.class';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { OverlaySpinnerService } from '@self-config/services/overlay-spinner.service';
import { SessionService } from '@self-config/services/session.service';
import {MatSelectChange} from "@angular/material/select";
import FormConstraints, {FormConstraintsGuestProps} from "@self-config/interfaces/form-constraints";
import { LayoutService } from 'src/app/services/layout.service';
import { SwiperOptions } from 'swiper/types';

@Component({
  selector: 'app-guest',
  templateUrl: './guest.component.html',
  styleUrls: ['./guest.component.css']
})
export class GuestComponent implements OnInit, FormConstraints, FormConstraintsGuestProps {
  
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
  save_and_complete_enabled: boolean = false;
  isExpanded: boolean[] = [];

  headShotLabelHtml: SafeHtml = "";
  pageTitle: SafeHtml = "";
  submitButton: SafeHtml = "";
  personal_info_text: SafeHtml = '';
  personal_travel_info_text: SafeHtml = ''
  sizing_heading_text: SafeHtml = '';
  dietary_concern_heading_text: SafeHtml = '';
  special_request_heading_text: SafeHtml = '';
  travel_info_text: SafeHtml = '';
  travel_needs_text: SafeHtml = '';
  ground_transport_text: SafeHtml = '';
  departure_information_heading_text: SafeHtml = '';
  sizing_info_text: SafeHtml = '';
  additional_guest_heading_text: SafeHtml = '';
  departure_travel_heading_text: SafeHtml = '';
  return_travel_heading_text: SafeHtml = '';
  arrival_information_heading_text: SafeHtml = '';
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
  use_default_fonts: boolean = true;
  
  accordionHeaderStyles: DynamicObjectType = {}
  accordionActiveHeaderStyles: DynamicObjectType = {}

  back_button_styles: DynamicObjectType = {};
  save_button_styles: DynamicObjectType = {};
  continue_button_styles: DynamicObjectType = {};

  pageBackgroundImage: string = "https://d3bp9g7eptramp.cloudfront.net/self_config/assets/images/nfl_generic_app_only_template_blue_bg.jpg";
  pageBackgroundColor: string = "";
  isPageBackgroundImageType = false;

  existing_attendee: AttendeeType = {} as AttendeeType
  existing_guest_attendees: Array<AttendeeType> = []
  logged_in_user: AttendeeType = {} as AttendeeType
  attendeeForm: FormGroup = this.fb.group({
    attendees: this.fb.array([])
  })

  hasAttendeeTypeField = false;

  mainAttendeeFormFields: Record<number,Array<FormFieldType>> = {};
  mainAttendeeFormFieldsAttendeeData: AttendeeType = {} as AttendeeType;

  protected readonly String = String;

  postErrors: DynamicObjectType = {};
  groupedFields: Record<number, Record<string, FormFieldType[]>> = {};
  mainGroupedFields: Record<string, FormFieldType[]> = {};
  originalGroupedFields:  Record<number, Record<string, FormFieldType[]>> = {};
  number_of_guests = [];
  
  activatedTravelInfoGroups: Array<ActivatedTravelInfoGroups> = [];
  
  activatedVisaDietaryAndSpecialRequestInfoGroups: ActivatedVisaDietaryAndSpecialRequestInfoGroups[] = [];
  activatedTravelNeedFields: Array<{
    [key: string]: boolean;
  }> = [];
  activatedPersonalInfoFields: Array<{
    [key: string]: boolean;
  }> = [];
  uploadFileType: ImageFileTypes = "image/png";
  has_next_page: boolean = false;
  
  hasRenderedForm = false;
  
  activeGuestTabs: {[key: string]: boolean} = {};
  
  guest_travel_info_copy_sections: Array<string> = [];
  form_fields_constraints: Array<FormFieldConstraint> = [];
  isFormConstraintSelectFieldOpened: {[key: number]: boolean} = {};
  isFormConstraintSelectAndRadioFieldsChanged: {[key: number]: boolean} = {};
  default_heading_text_styles: DynamicObjectType = {};

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  personal_info_group_content_type = 'text';
  personal_info_content_switch_image: SafeHtml = '';
  personal_info_content_switch_video: SafeUrl = '';

  dietary_concern_group_content_type = 'text';
  dietary_concern_content_switch_image: SafeHtml = '';
  dietary_concern_content_switch_video: SafeUrl = '';

  special_request_group_content_type = 'text';
  special_request_content_switch_image: SafeHtml = '';
  special_request_content_switch_video: SafeUrl = '';

  sizing_info_group_content_type = 'text';
  sizing_info_content_switch_image: SafeHtml = '';
  sizing_info_content_switch_video: SafeUrl = '';

  travel_info_group_content_type = 'text';
  travel_info_content_switch_image: SafeHtml = '';
  travel_info_content_switch_video: SafeUrl = '';

  travel_needs_group_content_type = 'text';
  travel_needs_content_switch_image: SafeHtml = '';
  travel_needs_content_switch_video: SafeUrl = '';

  personal_travel_info_group_content_type = 'text';
  personal_travel_info_content_switch_image: SafeHtml = '';
  personal_travel_info_content_switch_video: SafeUrl = '';

  departure_travel_group_content_type = 'text';
  departure_travel_content_switch_image: SafeHtml = '';
  departure_travel_content_switch_video: SafeUrl = '';

  return_travel_group_content_type = 'text';
  return_travel_content_switch_image: SafeHtml = '';
  return_travel_content_switch_video: SafeUrl = '';

  arrival_info_group_content_type = 'text';
  arrival_info_content_switch_image: SafeHtml = '';
  arrival_info_content_switch_video: SafeUrl = '';

  departure_info_group_content_type = 'text';
  departure_info_content_switch_image: SafeHtml = '';
  departure_info_content_switch_video: SafeUrl = '';

  guest_travel_info_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  guestTravelInfoHeaderCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  guest_dietary_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  guestDietaryInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  guest_special_request_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  guestSpecialRequestCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  guest_sizing_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  guestSizingCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  guest_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  guestTravelInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  guest_travel_info_needs_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  guestTravelInfoNeedsCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  guest_personal_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  guestPersonalTravelInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  guest_departure_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  guestDepartureTravelInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  guest_return_travel_info_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  guestReturnTravelInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;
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
  ) {
  }

  async ngOnInit() {
    this.has_next_page = await this.appPagesAccessService.hasRegistrationNextPage();
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();
    const current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(current_client_event_template) && !empty(current_client_event_template['lasted_updated_global_styling']) ? current_client_event_template['lasted_updated_global_styling'] : 0;
    this.fetchAttendee();
    this.listenEmittedEventNotifications();
    this.listenToFormFieldsConstraintsChanges();
    this.isExpanded[0] = true;
    this.activeGuestTabs['tab-0'] = true;
  }

  toggleAccordion(index: number): void {
    this.isExpanded[index] = !this.isExpanded[index];
  }

 generateStyles(styleKey: string): SafeStyle | string {
    if (
      !empty(this.selected_page_template_data) &&
      !empty(this.selected_page_template_data['content_styles']) &&
      !empty(this.selected_page_template_data['content_styles'][styleKey])
    ) {
      const contentStyles = { 
        ...this.selected_page_template_data['content_styles'][styleKey],
        ...(this.use_default_fonts ? {} : { 'font-family': this.headline_font })
      };
  
      return this.createObjectStyles(contentStyles);
    } else {
      // Fallback styles
      let fallbackStyles = `color: ${this.primary_color};`;
      if (!this.use_default_fonts) {
        fallbackStyles += `font-family: ${this.headline_font};`;
      }
      return fallbackStyles;
    }
  }

  
  
  listenEmittedEventNotifications() {
    return false;
    this.eventEmitterService.on('radio-field-changed', ({event, formField}: {event: MatRadioChange, formField: FormFieldType}) => {
      const is_require_air_travel_control = (
        formField
        && !empty(formField.require_air_travel_control)
        && isString(formField.require_air_travel_control)
        && strtolower(trim(formField.require_air_travel_control))==='yes'
      );
      const is_travel_mode_control = (
        formField
        && !empty(formField.travel_mode_control)
        && isString(formField.travel_mode_control)
        && strtolower(trim(formField.travel_mode_control))==='yes'
      );
      const is_require_ground_transportation_control = (
        formField
        && !empty(formField.require_ground_transportation_control)
        && isString(formField.require_ground_transportation_control)
        && strtolower(trim(formField.require_ground_transportation_control))==='yes'
      );
      
      const is_traveling_with_main_attendee_control = (
        formField
        && !empty(formField.traveling_with_main_attendee_control)
        && isString(formField.traveling_with_main_attendee_control)
        && strtolower(trim(formField.traveling_with_main_attendee_control))==='yes'
      );

      const is_over_the_age_of_18_control = (
        formField
        && !empty(formField.over_the_age_of_18_control)
        && isString(formField.over_the_age_of_18_control)
        && strtolower(trim(formField.over_the_age_of_18_control)) === 'yes'
      );

      const is_over_the_age_of_13_control = (
        formField
        && !empty(formField.over_the_age_of_13_control)
        && isString(formField.over_the_age_of_13_control)
        && strtolower(trim(formField.over_the_age_of_13_control)) === 'yes'
      );
      
      const currentIndex = (
        formField
        && formField.current_index
        && !empty(formField.current_index)
      ) ? Number(formField.current_index) : 0;
      
      if(
        is_require_ground_transportation_control
        || is_travel_mode_control
        || is_require_air_travel_control
        || is_traveling_with_main_attendee_control
      ){
       return this.checkAndBuildTravelInfoFormGroups(currentIndex);
      }

      if (
        is_over_the_age_of_18_control
        || is_over_the_age_of_13_control
      ) {
        return this.checkAndBuildPersonalInfoFormGroups(currentIndex);
      }
      
      const is_dietary_restrictions_control_control_field = (
        formField
        && !empty(formField.dietary_restrictions_control)
        && isString(formField.dietary_restrictions_control)
        && strtolower(trim(formField.dietary_restrictions_control))==='yes'
      );
      
      const is_special_request_control_control_field = (
        formField
        && !empty(formField.special_request_control)
        && isString(formField.special_request_control)
        && strtolower(trim(formField.special_request_control))==='yes'
      );
      
      const is_current_us_visa_to_travel_control_field = (
        formField
        && !empty(formField.current_us_visa_to_travel_control)
        && isString(formField.current_us_visa_to_travel_control)
        && strtolower(trim(formField.current_us_visa_to_travel_control))==='yes'
      );
      
      if(
        is_dietary_restrictions_control_control_field
        || is_special_request_control_control_field
        || is_current_us_visa_to_travel_control_field
      ){
        return this.checkAndBuildVisaDietaryAndSpecialConcernsForm(currentIndex);
      }
      
      return false;
    });
  }
  
  listenToFormFieldsConstraintsChanges() {
    this.eventEmitterService.on('radio-field-changed', ({ event, formField }: { event: MatRadioChange, formField: FormFieldType }) => {
 
      const currentIndex = (
        formField
        && formField.current_index
        && !empty(formField.current_index)
      ) ? Number(formField.current_index) : 0;
      this.isFormConstraintSelectAndRadioFieldsChanged[currentIndex] = true;
      const matched_form_fields_constraints_control_field = (
        formField
        && !empty(formField.machine_name)
        && isString(formField.machine_name)
        && !empty(this.form_fields_constraints)
      )?this.form_fields_constraints.find((formFieldConstraint) => (
        (
          formFieldConstraint
          && !empty(formFieldConstraint.field)
          && isString(formFieldConstraint.field)
          && strtolower(trim(formFieldConstraint.field)) === strtolower(trim(formField.machine_name))
        )
      )):null;
      
      const is_traveling_with_main_attendee_travel_control_field = (
        formField
        && !empty(formField.traveling_with_main_attendee_control)
        && isString(formField.traveling_with_main_attendee_control)
        && strtolower(trim(formField.traveling_with_main_attendee_control)) === 'yes'
      );
      
      if(
        (
          matched_form_fields_constraints_control_field
          && !empty(matched_form_fields_constraints_control_field)
        )
        || is_traveling_with_main_attendee_travel_control_field
      ){
        return this.checkAndBuildFormFieldsConstraintsControlFieldsForm(currentIndex);
      }
      
    });
    
    this.eventEmitterService.on('select-field-changed', ({ event, formField }: { event: MatSelectChange, formField: FormFieldType }) => {
      const currentIndex = (
        formField
        && formField.current_index
        && !empty(formField.current_index)
      ) ? Number(formField.current_index) : 0;
      
      if(this.isFormConstraintSelectFieldOpened[currentIndex]) {
        this.isFormConstraintSelectAndRadioFieldsChanged[currentIndex] = true;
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
          return this.checkAndBuildFormFieldsConstraintsControlFieldsForm(currentIndex);
        }
      }
    });
    
    this.eventEmitterService.on('select-field-opened', ({ event, formField }: { event: MatSelectChange, formField: FormFieldType }) => {
      const currentIndex = (
        formField
        && formField.current_index
        && !empty(formField.current_index)
      ) ? Number(formField.current_index) : 0;
      
      this.isFormConstraintSelectFieldOpened[currentIndex] = true;
    });
  }
  
  
  checkAndBuildFormFieldsConstraintsControlFieldsForm(currentIndex:number, is_initial_load: boolean = false) {
    if((
      this.groupedFields[currentIndex]
      && !empty(this.groupedFields[currentIndex])
      && this.originalGroupedFields[currentIndex]
      && !empty(this.originalGroupedFields[currentIndex])
    )) {
      const allFieldsData: FormConstraintAllFieldsDataType = {
        allCurrentUSVisaFields: [],
        allCurrentUSVisaYesFields: [],
        allCurrentUSVisaNoFields: [],
        allTravelNeedsFields: [],
        allPersonalTravelInfoFields: [],
        allDepartureTravelFields: [],
        allReturnTravelFields: [],
        allPlaneArrivalInfoFields: [],
        allArrivalInfoFields: [],
        allCarArrivalInfoFields: [],
        allTrainArrivalInfoFields: [],
        allDepartureInfoFields: [],
        allPlaneDepartureInfoFields: [],
        allCarDepartureInfoFields: [],
        allTrainDepartureInfoFields: [],
        allSpecialRequestsInfoFields: [],
        allSpecialRequestsInfoYesFields: [],
        allSpecialRequestsInfoNoFields: [],
        allDietaryRestrictionsInfoFields: [],
        allDietaryRestrictionsInfoNoFields: [],
        allDietaryRestrictionsInfoYesFields: [],
        allContactInfoFields: [],
        allSizingPreferenceFields: [],
        allSocialsFields: [],
        allAttendeeInfoFields: [],
        allBioFields: [],
        allCredentialInfoFields: [],
        allAdditionalGuestFields: [],
        allGeneralTravelInfoFields: [],
      }
      
      if (!empty(this.originalGroupedFields[currentIndex]['Special Request Info'])) {
        allFieldsData.allSpecialRequestsInfoFields = this.originalGroupedFields[currentIndex]['Special Request Info'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['Special Request Info No'])) {
        allFieldsData.allSpecialRequestsInfoNoFields = this.originalGroupedFields[currentIndex]['Special Request Info No'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['Special Request Info Yes'])) {
        allFieldsData.allSpecialRequestsInfoYesFields = this.originalGroupedFields[currentIndex]['Special Request Info Yes'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['Dietary Info'])) {
        allFieldsData.allDietaryRestrictionsInfoFields = this.originalGroupedFields[currentIndex]['Dietary Info'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['Dietary Info No'])) {
        allFieldsData.allDietaryRestrictionsInfoNoFields = this.originalGroupedFields[currentIndex]['Dietary Info No'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['Dietary Info Yes'])) {
        allFieldsData.allDietaryRestrictionsInfoYesFields = this.originalGroupedFields[currentIndex]['Dietary Info Yes'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['personal information'])) {
        allFieldsData.allBioFields = this.originalGroupedFields[currentIndex]['personal information'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['Sizing Preference'])) {
        allFieldsData.allSizingPreferenceFields = this.originalGroupedFields[currentIndex]['Sizing Preference'];
      }
      
      if (!empty(this.originalGroupedFields[currentIndex]['Current us visa'])) {
        allFieldsData.allCurrentUSVisaFields = this.originalGroupedFields[currentIndex]['Current us visa'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['Current us visa yes'])) {
        allFieldsData.allCurrentUSVisaYesFields = this.originalGroupedFields[currentIndex]['Current us visa yes'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['Current us visa no'])) {
        allFieldsData.allCurrentUSVisaNoFields = this.originalGroupedFields[currentIndex]['Current us visa no'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['travel needs'])) {
        allFieldsData.allTravelNeedsFields = this.originalGroupedFields[currentIndex]['travel needs'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['personal travel information'])) {
        allFieldsData.allPersonalTravelInfoFields = this.originalGroupedFields[currentIndex]['personal travel information'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['departure travel'])) {
        allFieldsData.allDepartureTravelFields = this.originalGroupedFields[currentIndex]['departure travel'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['return travel'])) {
        allFieldsData.allReturnTravelFields = this.originalGroupedFields[currentIndex]['return travel'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['arrival information'])) {
        allFieldsData.allArrivalInfoFields = this.originalGroupedFields[currentIndex]['arrival information'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['plane arrival information'])) {
        allFieldsData.allPlaneArrivalInfoFields = this.originalGroupedFields[currentIndex]['plane arrival information'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['departure information'])) {
        allFieldsData.allDepartureInfoFields = this.originalGroupedFields[currentIndex]['departure information'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['plane departure information'])) {
        allFieldsData.allPlaneDepartureInfoFields = this.originalGroupedFields[currentIndex]['plane departure information'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['train arrival information'])) {
        allFieldsData.allTrainArrivalInfoFields = this.originalGroupedFields[currentIndex]['train arrival information'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['train departure information'])) {
        allFieldsData.allTrainArrivalInfoFields = this.originalGroupedFields[currentIndex]['train departure information'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['car arrival information'])) {
        allFieldsData.allCarArrivalInfoFields = this.originalGroupedFields[currentIndex]['car arrival information'];
      }
      if (!empty(this.originalGroupedFields[currentIndex]['car departure information'])) {
        allFieldsData.allCarArrivalInfoFields = this.originalGroupedFields[currentIndex]['car departure information'];
      }
      
      const allPostData = (this.attendeeForm as FormGroup).value?.attendees;
      const postData: AttendeeType = (
        allPostData
        && isArray(allPostData)
        && (currentIndex || currentIndex == 0)
        && allPostData[currentIndex]
      ) ? allPostData[currentIndex] : {};
      const index = currentIndex;
      
      const currentIndexFormControls = (this.attendees.controls[index]) ? this.attendees.controls[index] : null;
      
      if (!empty(this.form_fields_constraints)) {
        this.form_fields_constraints.forEach((formFieldsConstraintControlField) => {
          
          const pageHasConstraintField = (
          this.mainAttendeeFormFields
          && this.mainAttendeeFormFields[currentIndex]
          && isArray(this.mainAttendeeFormFields[currentIndex])
          && !empty(this.mainAttendeeFormFields[currentIndex])
          )?this.mainAttendeeFormFields[currentIndex].find((formField)=>(
            (
              formField
              && formField.machine_name
              && formField.machine_name === formFieldsConstraintControlField.field
            )
          )): null;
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
                  !empty(postData)
                  && Object.prototype.hasOwnProperty.call(postData, formFieldsConstraintControlField.field)
                  && visibilityConstraint.value === postData[formFieldsConstraintControlField.field]
                );
                allFieldsData.allCurrentUSVisaFields = this.formFieldsFilterHandler(allFieldsData.allCurrentUSVisaFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allCurrentUSVisaNoFields = this.formFieldsFilterHandler(allFieldsData.allCurrentUSVisaNoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allCurrentUSVisaYesFields = this.formFieldsFilterHandler(allFieldsData.allCurrentUSVisaYesFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allReturnTravelFields = this.formFieldsFilterHandler(allFieldsData.allReturnTravelFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allDepartureTravelFields = this.formFieldsFilterHandler(allFieldsData.allDepartureTravelFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allTravelNeedsFields = this.formFieldsFilterHandler(allFieldsData.allTravelNeedsFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allPersonalTravelInfoFields = this.formFieldsFilterHandler(allFieldsData.allPersonalTravelInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allDepartureInfoFields = this.formFieldsFilterHandler(allFieldsData.allDepartureInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allPlaneDepartureInfoFields = this.formFieldsFilterHandler(allFieldsData.allPlaneDepartureInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allArrivalInfoFields = this.formFieldsFilterHandler(allFieldsData.allArrivalInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allPlaneArrivalInfoFields = this.formFieldsFilterHandler(allFieldsData.allPlaneArrivalInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allCarArrivalInfoFields = this.formFieldsFilterHandler(allFieldsData.allCarArrivalInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allCarDepartureInfoFields = this.formFieldsFilterHandler(allFieldsData.allCarDepartureInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allTrainArrivalInfoFields = this.formFieldsFilterHandler(allFieldsData.allTrainArrivalInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allTrainDepartureInfoFields = this.formFieldsFilterHandler(allFieldsData.allTrainDepartureInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allSpecialRequestsInfoFields = this.formFieldsFilterHandler(allFieldsData.allSpecialRequestsInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allSpecialRequestsInfoYesFields = this.formFieldsFilterHandler(allFieldsData.allSpecialRequestsInfoYesFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allSpecialRequestsInfoNoFields = this.formFieldsFilterHandler(allFieldsData.allSpecialRequestsInfoNoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allDietaryRestrictionsInfoFields = this.formFieldsFilterHandler(allFieldsData.allDietaryRestrictionsInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allDietaryRestrictionsInfoYesFields = this.formFieldsFilterHandler(allFieldsData.allDietaryRestrictionsInfoYesFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allDietaryRestrictionsInfoNoFields = this.formFieldsFilterHandler(allFieldsData.allDietaryRestrictionsInfoNoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allSizingPreferenceFields = this.formFieldsFilterHandler(allFieldsData.allSizingPreferenceFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
                allFieldsData.allBioFields = this.formFieldsFilterHandler(allFieldsData.allBioFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
              }
              
            })
          }
        });
        
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Current us visa')) {
          this.groupedFields[currentIndex]['Current us visa'] = allFieldsData.allCurrentUSVisaFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Current us visa yes')) {
          this.groupedFields[currentIndex]['Current us visa yes'] = allFieldsData.allCurrentUSVisaYesFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Current us visa no')) {
          this.groupedFields[currentIndex]['Current us visa no'] = allFieldsData.allCurrentUSVisaNoFields;
        }
        if ( Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'travel needs')) {
          this.groupedFields[currentIndex]['travel needs'] = allFieldsData.allTravelNeedsFields;
        }
        
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'personal travel information')) {
          this.groupedFields[currentIndex]['personal travel information'] = allFieldsData.allPersonalTravelInfoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'departure travel')) {
          this.groupedFields[currentIndex]['departure travel'] = allFieldsData.allDepartureTravelFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'return travel')) {
          this.groupedFields[currentIndex]['return travel'] = allFieldsData.allReturnTravelFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'arrival information')) {
          this.groupedFields[currentIndex]['arrival information'] = allFieldsData.allArrivalInfoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'plane arrival information')) {
          this.groupedFields[currentIndex]['plane arrival information'] = allFieldsData.allPlaneArrivalInfoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'car arrival information')) {
          this.groupedFields[currentIndex]['car arrival information'] = allFieldsData.allCarArrivalInfoFields
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'train arrival information')) {
          this.groupedFields[currentIndex]['train arrival information'] = allFieldsData.allTrainArrivalInfoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'departure information')) {
          this.groupedFields[currentIndex]['departure information'] = allFieldsData.allDepartureInfoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'plane departure information')) {
          this.groupedFields[currentIndex]['plane departure information'] = allFieldsData.allPlaneDepartureInfoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'car departure information')) {
          this.groupedFields[currentIndex]['car departure information'] = allFieldsData.allCarDepartureInfoFields;
        }
        if ( Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'train departure information')) {
          this.groupedFields[currentIndex]['train departure information'] = allFieldsData.allTrainDepartureInfoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'general travel information')) {
          this.groupedFields[currentIndex]['general travel information'] = allFieldsData.allGeneralTravelInfoFields;
        }
        
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Sizing Preference')) {
          this.groupedFields[currentIndex]['Sizing Preference'] = allFieldsData.allSizingPreferenceFields;
        }
        
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Special Request Info')) {
          this.groupedFields[currentIndex]['Special Request Info'] = allFieldsData.allSpecialRequestsInfoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Special Request Info No')) {
          this.groupedFields[currentIndex]['Special Request Info No'] = allFieldsData.allSpecialRequestsInfoNoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Special Request Info Yes')) {
          this.groupedFields[currentIndex]['Special Request Info Yes'] = allFieldsData.allSpecialRequestsInfoYesFields;
        }
        if ( Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Dietary Info Yes')) {
          this.groupedFields[currentIndex]['Dietary Info Yes'] = allFieldsData.allDietaryRestrictionsInfoYesFields;
        }
        if ( Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Dietary Info')) {
          this.groupedFields[currentIndex]['Dietary Info'] = allFieldsData.allDietaryRestrictionsInfoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'Dietary Info No')) {
          this.groupedFields[currentIndex]['Dietary Info No'] = allFieldsData.allDietaryRestrictionsInfoNoFields;
        }
        if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], 'personal information')) {
          this.groupedFields[currentIndex]['personal information'] = allFieldsData.allBioFields;
        }
     
        // if guest travel copy sections are not empty, remove any of the copy sections from the form
        // info for these sections will be copied from the primary attendee's record
        const traveling_with_main_attendee_travel_control_field =  (
          this.mainAttendeeFormFields
          && this.mainAttendeeFormFields[currentIndex]
          && isArray(this.mainAttendeeFormFields[currentIndex])
          && !empty(this.mainAttendeeFormFields[currentIndex])
        )?this.mainAttendeeFormFields[currentIndex]
          .find((formField) => (
            ( formField
              && !empty(formField.traveling_with_main_attendee_control)
              && isString(formField.traveling_with_main_attendee_control)
              && strtolower(trim(formField.traveling_with_main_attendee_control)) === 'yes'
            )
          )): null;
        if(
          traveling_with_main_attendee_travel_control_field
          && traveling_with_main_attendee_travel_control_field.machine_name
          && postData
          && postData.hasOwnProperty(traveling_with_main_attendee_travel_control_field.machine_name)
          && !empty(postData[traveling_with_main_attendee_travel_control_field.machine_name])
          && isString(postData[traveling_with_main_attendee_travel_control_field.machine_name])
          && strtolower(trim(postData[traveling_with_main_attendee_travel_control_field.machine_name])) === 'yes'
        ){
          if(
            !empty(this.guest_travel_info_copy_sections)
            && isArray(this.guest_travel_info_copy_sections)
          ){
            this.guest_travel_info_copy_sections.forEach((copySection)=>{
              if (Object.prototype.hasOwnProperty.call(this.groupedFields[currentIndex], copySection)) {
                if(!empty(this.groupedFields[currentIndex][copySection])) {
                  this.groupedFields[currentIndex][copySection].forEach((copySectionField) => {
                    if (
                      copySectionField
                      && copySectionField.machine_name
                      && Object.prototype.hasOwnProperty.call(postData, copySectionField.machine_name)
                    ) {
                      currentIndexFormControls!.get(copySectionField.machine_name)?.reset();
                    }
                  });
                }
                this.groupedFields[currentIndex][copySection] = [];
              }
            })
          }
        }
        
        // Do this to make sure templates is always updated/reloaded for fields changes
        this.groupedFields[currentIndex] = JSON.parse(JSON.stringify(this.groupedFields[currentIndex]));
        this.groupedFields = JSON.parse(JSON.stringify(this.groupedFields));
        
        this.buildOtherTemplateFormFields(currentIndex);
      }
      this.isFormConstraintSelectFieldOpened[currentIndex] = false;
      this.isFormConstraintSelectAndRadioFieldsChanged[currentIndex] = false;
    }
  }
  
  formFieldsFilterHandler = (
    formFields: FormFieldType[],
    visibilityConstraint: FormFieldVisibilityConstraintType,
    postDataMatchesConstraintFieldValueParam: boolean = false,
    currentIndex: number,
    is_initial_load: boolean = false,
  ) : FormFieldType[]=> {
    const allPostData = (this.attendeeForm as FormGroup).value?.attendees;
    const postData: AttendeeType = (
      allPostData
      && isArray(allPostData)
      && (currentIndex || currentIndex===0)
      && allPostData[currentIndex]
    )?allPostData[currentIndex]: {};
    
    const currentIndexFormControls = (this.attendees.controls[currentIndex]) ? this.attendees.controls[currentIndex] : null;
    
    const filteredFormFields: FormFieldType[] = [];
    const postDataMatchesConstraintFieldValue = (isBoolean(postDataMatchesConstraintFieldValueParam) && postDataMatchesConstraintFieldValueParam);
    if(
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
            }else{
              if (!is_initial_load && Object.prototype.hasOwnProperty.call(postData, formFieldItem.machine_name)) {
                currentIndexFormControls!.get(formFieldItem.machine_name)?.reset();
              }
              if(this.isFormConstraintSelectAndRadioFieldsChanged[currentIndex]) {
                this.isFormConstraintSelectAndRadioFieldsChanged[currentIndex] = false;
                this.checkAndBuildFormFieldsConstraintsControlFieldsForm(currentIndex);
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
  ){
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
                if(!empty(matchedVisibilityConstraintField)){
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
  
  checkAndBuildVisaDietaryAndSpecialConcernsForm(currentIndex: number) {
    return false;
    const allPostData = (this.attendeeForm as FormGroup).value?.attendees;
    const postData: AttendeeType = (
      allPostData
      && isArray(allPostData)
      && currentIndex
      && !empty(currentIndex)
      && allPostData[(currentIndex-1)]
    )?allPostData[(currentIndex-1)]: {};
    const index = currentIndex - 1;
    
    const currentIndexFormControls = (this.attendees.controls[index])?this.attendees.controls[index]:null;
    
    if(
      currentIndexFormControls
      && this.activatedVisaDietaryAndSpecialRequestInfoGroups
      && this.activatedVisaDietaryAndSpecialRequestInfoGroups[index]
    ) {
      
      let dietary_restrictions_control_control_field = null;
      dietary_restrictions_control_control_field = (
        this.groupedFields[index]
        && this.groupedFields[index]['Dietary Info No']
        && isArray(this.groupedFields[index]['Dietary Info No'])
        && !empty(this.groupedFields[index]['Dietary Info No'])
      )?this.groupedFields[index]['Dietary Info No']
        .find((formField) => (
          (formField
            && !empty(formField.dietary_restrictions_control)
            && isString(formField.dietary_restrictions_control)
            && strtolower(trim(formField.dietary_restrictions_control)) === 'yes'
          )
        )): null;
      
      let special_request_control_control_field = null;
      special_request_control_control_field = (
        this.groupedFields[index]
        && this.groupedFields[index]['Special Request Info No']
        && isArray(this.groupedFields[index]['Special Request Info No'])
        && !empty(this.groupedFields[index]['Special Request Info No'])
      )?this.groupedFields[index]['Special Request Info No']
        .find((formField) => (
          (formField
            && !empty(formField.special_request_control)
            && isString(formField.special_request_control)
            && strtolower(trim(formField.special_request_control)) === 'yes'
          )
        )): null;
      let current_us_visa_to_travel_control_field = null;
      current_us_visa_to_travel_control_field = (
        this.groupedFields[index]
        && this.groupedFields[index]['Current us visa no']
        && isArray(this.groupedFields[index]['Current us visa no'])
        && !empty(this.groupedFields[index]['Current us visa no'])
      )?this.groupedFields[index]['Current us visa no']
        .find((formField) => (
          (formField
            && !empty(formField.current_us_visa_to_travel_control)
            && isString(formField.current_us_visa_to_travel_control)
            && strtolower(trim(formField.current_us_visa_to_travel_control)) === 'yes'
          )
        )): null;
      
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
          this.activatedVisaDietaryAndSpecialRequestInfoGroups[index].dietaryRestrictionInfoGroup = true;
        } else {
          this.activatedVisaDietaryAndSpecialRequestInfoGroups[index].dietaryRestrictionInfoGroup = false;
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
          this.activatedVisaDietaryAndSpecialRequestInfoGroups[index].specialRequestInfoGroup = true;
        } else {
          this.activatedVisaDietaryAndSpecialRequestInfoGroups[index].specialRequestInfoGroup = false;
        }
      }
      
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
          this.activatedVisaDietaryAndSpecialRequestInfoGroups[index].visaTravelInfoGroup = true;
        } else {
          this.activatedVisaDietaryAndSpecialRequestInfoGroups[index].visaTravelInfoGroup = false;
        }
      }
    }
    
  }

  checkAndBuildPersonalInfoFormGroups(currentIndex: number) {
    return false;
    const allPostData = (this.attendeeForm as FormGroup).value?.attendees;
    const postData: AttendeeType = (
      allPostData
      && isArray(allPostData)
      && currentIndex
      && !empty(currentIndex)
      && allPostData[(currentIndex - 1)]
    ) ? allPostData[(currentIndex - 1)]: {};
    const index = currentIndex - 1 > 0? currentIndex : 0;

    if (
      this.groupedFields[index]
      && this.groupedFields[index]['personal information']
      && !empty(this.groupedFields[index]['personal information'])
      && isArray(this.groupedFields[index]['personal information'])
    ) {
      for (let group_index = 0; group_index < this.groupedFields[index]['personal information'].length; group_index++) {
        const personal_info_field = this.groupedFields[index]['personal information'][group_index];
        if (
          personal_info_field
          && !empty(personal_info_field)
          && !empty(personal_info_field.machine_name)
          && this.activatedPersonalInfoFields
        ) {
          if (!this.activatedPersonalInfoFields[index]) {
            this.activatedPersonalInfoFields[index] = {};
          }          
          this.activatedPersonalInfoFields[index][personal_info_field.machine_name] = true;
        }
      }
    }
    
    if (
      this.activatedPersonalInfoFields
      && this.activatedPersonalInfoFields[index]
    ) {
      let is_minor_guest_control_field = null;
      is_minor_guest_control_field = (
        this.groupedFields[index]
        && this.groupedFields[index]['personal information']
        && !empty(this.groupedFields[index]['personal information'])
        && isArray(this.groupedFields[index]['personal information'])
      ) ? this.groupedFields[index]['personal information']
        .find((formField) => (
          (
            formField
            && (
              (!empty(formField.over_the_age_of_18_control)
              && isString(formField.over_the_age_of_18_control)
              && strtolower(trim(formField.over_the_age_of_18_control)) === 'yes')
              || (!empty(formField.over_the_age_of_13_control)
              && isString(formField.over_the_age_of_13_control)
              && strtolower(trim(formField.over_the_age_of_13_control)) === 'yes')
            )
          )
        )) : null;

      if (
        is_minor_guest_control_field
        && is_minor_guest_control_field.machine_name
        && postData[is_minor_guest_control_field.machine_name]
        && isString(postData[is_minor_guest_control_field.machine_name])
      ) {
        if (strtolower(trim(postData[is_minor_guest_control_field.machine_name])) === "yes") {
          this.activatedPersonalInfoFields[index]['email'] = true;
        } else if (strtolower(trim(postData[is_minor_guest_control_field.machine_name])) === "no") {
          this.activatedPersonalInfoFields[index]['email'] = false;
        }
      }
    }
  }
  
  checkAndBuildTravelInfoFormGroups(currentIndex: number){
    return false;
    const allPostData = (this.attendeeForm as FormGroup).value?.attendees;
    const postData: AttendeeType = (
      allPostData
      && isArray(allPostData)
      && currentIndex
      && !empty(currentIndex)
      && allPostData[(currentIndex-1)]
    )?allPostData[(currentIndex-1)]: {};
    const index = currentIndex - 1;
    
    const currentIndexFormControls = (this.attendees.controls[index])?this.attendees.controls[index]:null;
    
    if(
      currentIndexFormControls
      && this.activatedTravelInfoGroups
      && this.activatedTravelInfoGroups[index]
    ) {
      
      let require_how_will_you_be_travelling_travel_control_field =  null;
      require_how_will_you_be_travelling_travel_control_field =  (
        this.groupedFields[index]
        && this.groupedFields[index]['travel needs']
        && isArray(this.groupedFields[index]['travel needs'])
        && !empty(this.groupedFields[index]['travel needs'])
      )?this.groupedFields[index]['travel needs']
        .find((formField) => (
          ( formField
            && !empty(formField.travel_mode_control)
            && isString(formField.travel_mode_control)
            && strtolower(trim(formField.travel_mode_control)) === 'yes'
          )
        )): null;
      
      let require_traveling_with_main_attendee_travel_control_field =  null;
      require_traveling_with_main_attendee_travel_control_field =  (
        this.groupedFields[index]
        && this.groupedFields[index]['travel needs']
        && isArray(this.groupedFields[index]['travel needs'])
        && !empty(this.groupedFields[index]['travel needs'])
      )?this.groupedFields[index]['travel needs']
        .find((formField) => (
          ( formField
            && !empty(formField.traveling_with_main_attendee_control)
            && isString(formField.traveling_with_main_attendee_control)
            && strtolower(trim(formField.traveling_with_main_attendee_control)) === 'yes'
          )
        )): null;
      let require_air_travel_control_field =  null;
      require_air_travel_control_field =  (
        this.groupedFields[index]
        && this.groupedFields[index]['travel needs']
        && isArray(this.groupedFields[index]['travel needs'])
        && !empty(this.groupedFields[index]['travel needs'])
      )?this.groupedFields[index]['travel needs'].find((formField) => (
        ( formField
          && !empty(formField.require_air_travel_control)
          && isString(formField.require_air_travel_control)
          && strtolower(trim(formField.require_air_travel_control)) === 'yes'
        )
      )): null;
      
      let require_ground_travel_control_field =  null;
      require_ground_travel_control_field =  (
        this.groupedFields[index]
        && this.groupedFields[index]['travel needs']
        && isArray(this.groupedFields[index]['travel needs'])
        && !empty(this.groupedFields[index]['travel needs'])
      )?this.groupedFields[index]['travel needs'].find((formField) => (
        (
          formField
          && !empty(formField.require_ground_transportation_control)
          && isString(formField.require_ground_transportation_control)
          && strtolower(trim(formField.require_ground_transportation_control))==='yes'
        )
      )): null;
      
      if (
        (
          require_traveling_with_main_attendee_travel_control_field
          && require_traveling_with_main_attendee_travel_control_field.machine_name
          && postData[require_traveling_with_main_attendee_travel_control_field.machine_name]
          && isString(postData[require_traveling_with_main_attendee_travel_control_field.machine_name])
          && strtolower(trim(postData[require_traveling_with_main_attendee_travel_control_field.machine_name])) === "yes"
        )
      ) {
        this.hideHowWillYouBeTravellingTravelControlField(index);
        this.hideAirTravelControlField(index);
        this.hideGroundTravelControlField(index);
        this.activatedTravelInfoGroups[index].carTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].trainTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].planeTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].airTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].travelingWithAttendeeInfoGroup = false;
        
        if (
          require_how_will_you_be_travelling_travel_control_field
          && require_how_will_you_be_travelling_travel_control_field.machine_name
          && this.existing_attendee[require_how_will_you_be_travelling_travel_control_field.machine_name]
          && isString(this.existing_attendee[require_how_will_you_be_travelling_travel_control_field.machine_name])
          && strtolower(trim(this.existing_attendee[require_how_will_you_be_travelling_travel_control_field.machine_name])) === "plane"
        ) {
          if (
            require_air_travel_control_field
            && require_air_travel_control_field.machine_name
            && this.existing_attendee[require_air_travel_control_field.machine_name]
            && isString(this.existing_attendee[require_air_travel_control_field.machine_name])
            && strtolower(trim(this.existing_attendee[require_air_travel_control_field.machine_name])) === "yes"
          ) {
            this.activatedTravelInfoGroups[index].travelingWithAttendeeInfoGroup = true;
          }
        }
        
        if(
          currentIndexFormControls
          && require_air_travel_control_field
          && require_air_travel_control_field.machine_name
          && currentIndexFormControls?.get(require_air_travel_control_field.machine_name)
        ){
          currentIndexFormControls?.get(require_air_travel_control_field.machine_name)?.setValue('');
        }
        if(
          require_how_will_you_be_travelling_travel_control_field
          && require_how_will_you_be_travelling_travel_control_field.machine_name
          && currentIndexFormControls?.get(require_how_will_you_be_travelling_travel_control_field.machine_name)
        ){
          currentIndexFormControls?.get(require_how_will_you_be_travelling_travel_control_field.machine_name)?.setValue('');
        }
        if(
          require_ground_travel_control_field
          && require_ground_travel_control_field.machine_name
          && currentIndexFormControls?.get(require_ground_travel_control_field.machine_name)
        ){
          currentIndexFormControls?.get(require_ground_travel_control_field.machine_name)?.setValue('');
        }
       
      }else if (
        (
          require_traveling_with_main_attendee_travel_control_field
          && require_traveling_with_main_attendee_travel_control_field.machine_name
          && postData[require_traveling_with_main_attendee_travel_control_field.machine_name]
          && isString(postData[require_traveling_with_main_attendee_travel_control_field.machine_name])
          && strtolower(trim(postData[require_traveling_with_main_attendee_travel_control_field.machine_name])) === "no"
        )
      ) {
        this.activatedTravelInfoGroups[index].carTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].trainTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].planeTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].airTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].travelingWithAttendeeInfoGroup = false;
        this.showHowWillYouBeTravellingTravelControlField(index);
        if (
          require_how_will_you_be_travelling_travel_control_field
          && require_how_will_you_be_travelling_travel_control_field.machine_name
          && postData[require_how_will_you_be_travelling_travel_control_field.machine_name]
          && isString(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])
          && strtolower(trim(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])) === "plane"
        ) {
          this.showGroundTravelControlField(index);
          this.showAirTravelControlField(index);
          if (
            require_air_travel_control_field
            && require_air_travel_control_field.machine_name
            && postData[require_air_travel_control_field.machine_name]
            && isString(postData[require_air_travel_control_field.machine_name])
            && strtolower(trim(postData[require_air_travel_control_field.machine_name])) === "yes"
          ) {
            this.activatedTravelInfoGroups[index].airTravelInfoGroup = true;
            this.activatedTravelInfoGroups[index].travelingWithAttendeeInfoGroup = true;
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
              this.activatedTravelInfoGroups[index].planeTravelInfoGroup = true;
            } else if (
              require_ground_travel_control_field
              && require_ground_travel_control_field.machine_name
              && postData[require_ground_travel_control_field.machine_name]
              && isString(postData[require_ground_travel_control_field.machine_name])
              && strtolower(trim(postData[require_ground_travel_control_field.machine_name])) === "no"
            ) {
              this.activatedTravelInfoGroups[index].carTravelInfoGroup = true;
            }
          }else if (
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
          ){
            this.activatedTravelInfoGroups[index].airTravelInfoGroup = true;
            this.activatedTravelInfoGroups[index].travelingWithAttendeeInfoGroup = true;
          }
        } else if (
          require_how_will_you_be_travelling_travel_control_field
          && require_how_will_you_be_travelling_travel_control_field.machine_name
          && postData[require_how_will_you_be_travelling_travel_control_field.machine_name]
          && isString(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])
          && strtolower(trim(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])) === "train"
        ) {
          this.showGroundTravelControlField(index);
          this.hideAirTravelControlField(index);
          
          if (
            require_ground_travel_control_field
            && require_ground_travel_control_field.machine_name
            && postData[require_ground_travel_control_field.machine_name]
            && isString(postData[require_ground_travel_control_field.machine_name])
            && strtolower(trim(postData[require_ground_travel_control_field.machine_name])) === "yes"
          ) {
            this.activatedTravelInfoGroups[index].trainTravelInfoGroup = true;
          } else if (
            require_ground_travel_control_field
            && require_ground_travel_control_field.machine_name
            && postData[require_ground_travel_control_field.machine_name]
            && isString(postData[require_ground_travel_control_field.machine_name])
            && strtolower(trim(postData[require_ground_travel_control_field.machine_name])) === "no"
          ) {
            this.activatedTravelInfoGroups[index].carTravelInfoGroup = true;
          }
          
          if(
            require_air_travel_control_field
            && require_air_travel_control_field.machine_name
            && currentIndexFormControls?.get(require_air_travel_control_field.machine_name)
          ){
            currentIndexFormControls?.get(require_air_travel_control_field.machine_name)?.setValue('');
          }
          
        } else if (
          require_how_will_you_be_travelling_travel_control_field
          && require_how_will_you_be_travelling_travel_control_field.machine_name
          && postData[require_how_will_you_be_travelling_travel_control_field.machine_name]
          && isString(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])
          && strtolower(trim(postData[require_how_will_you_be_travelling_travel_control_field.machine_name])) === "car"
        ) {
          this.hideAirTravelControlField(index);
          this.hideGroundTravelControlField(index);
          this.activatedTravelInfoGroups[index].carTravelInfoGroup = true;
          
          if(
            require_air_travel_control_field
            && require_air_travel_control_field.machine_name
            && currentIndexFormControls?.get(require_air_travel_control_field.machine_name)
          ){
            currentIndexFormControls?.get(require_air_travel_control_field.machine_name)?.setValue('');
          }
          if(
            require_ground_travel_control_field
            && require_ground_travel_control_field.machine_name
            && currentIndexFormControls?.get(require_ground_travel_control_field.machine_name)
          ){
            currentIndexFormControls?.get(require_ground_travel_control_field.machine_name)?.setValue('');
          }
         
        } else {
          this.hideGroundTravelControlField(index);
          this.hideAirTravelControlField(index);
          if(
            require_air_travel_control_field
            && require_air_travel_control_field.machine_name
            && currentIndexFormControls?.get(require_air_travel_control_field.machine_name)
          ){
            currentIndexFormControls?.get(require_air_travel_control_field.machine_name)?.setValue('');
          }
          if(
            require_ground_travel_control_field
            && require_ground_travel_control_field.machine_name
            && currentIndexFormControls?.get(require_ground_travel_control_field.machine_name)
          ){
            currentIndexFormControls?.get(require_ground_travel_control_field.machine_name)?.setValue('');
          }
        }
      }else{
        this.hideHowWillYouBeTravellingTravelControlField(index);
        this.hideAirTravelControlField(index);
        this.hideGroundTravelControlField(index);
        this.activatedTravelInfoGroups[index].carTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].trainTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].planeTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].airTravelInfoGroup = false;
        this.activatedTravelInfoGroups[index].travelingWithAttendeeInfoGroup = false;
        
        if(
          require_air_travel_control_field
          && require_air_travel_control_field.machine_name
          && currentIndexFormControls?.get(require_air_travel_control_field.machine_name)
        ){
          currentIndexFormControls?.get(require_air_travel_control_field.machine_name)?.setValue('');
        }
        if(
          require_ground_travel_control_field
          && require_ground_travel_control_field.machine_name
          && currentIndexFormControls?.get(require_ground_travel_control_field.machine_name)
        ){
          currentIndexFormControls?.get(require_ground_travel_control_field.machine_name)?.setValue('');
        }
        if(
          require_how_will_you_be_travelling_travel_control_field
          && require_how_will_you_be_travelling_travel_control_field.machine_name
          && currentIndexFormControls?.get(require_how_will_you_be_travelling_travel_control_field.machine_name)
        ){
          currentIndexFormControls?.get(require_how_will_you_be_travelling_travel_control_field.machine_name)?.setValue('');
        }
        
      }
    }
  }
  
  hideHowWillYouBeTravellingTravelControlField(currentIndex: number){
    const index = currentIndex;
    if(
      (currentIndex || currentIndex === 0)
      && !empty(this.groupedFields[index])
      && isArray(this.groupedFields[index]['travel needs'])
      && !empty(this.groupedFields[index]['travel needs'])
    ) {
      const require_how_will_you_be_travelling_travel_control_field = this.groupedFields[currentIndex]['travel needs']
        .find((formField) => (
          ( formField
            && !empty(formField.travel_mode_control)
            && isString(formField.travel_mode_control)
            && strtolower(trim(formField.travel_mode_control)) === 'yes'
          )
        ));
      if(
        require_how_will_you_be_travelling_travel_control_field
        && require_how_will_you_be_travelling_travel_control_field.machine_name
      ){
        this.activatedTravelNeedFields[currentIndex][require_how_will_you_be_travelling_travel_control_field.machine_name]= false;
      }
    }
  }
  
  showHowWillYouBeTravellingTravelControlField(currentIndex: number){
    const index = currentIndex;
    
    if(
      (currentIndex || currentIndex === 0)
      && !empty(this.groupedFields[index])
      && isArray(this.groupedFields[index]['travel needs'])
      && !empty(this.groupedFields[index]['travel needs'])
    ) {
      const require_how_will_you_be_travelling_travel_control_field = this.groupedFields[currentIndex]['travel needs']
        .find((formField) => (
          ( formField
            && !empty(formField.travel_mode_control)
            && isString(formField.travel_mode_control)
            && strtolower(trim(formField.travel_mode_control)) === 'yes'
          )
        ));
      if(
        require_how_will_you_be_travelling_travel_control_field
        && require_how_will_you_be_travelling_travel_control_field.machine_name
      ){
        this.activatedTravelNeedFields[currentIndex][require_how_will_you_be_travelling_travel_control_field.machine_name]= true;
      }
    }
  }
  
  hideAirTravelControlField(currentIndex: number){
    if(
      (currentIndex || currentIndex === 0)
      && !empty(this.groupedFields[currentIndex])
      && isArray(this.groupedFields[currentIndex]['travel needs'])
      && !empty(this.groupedFields[currentIndex]['travel needs'])
    ) {
      const require_air_travel_control_field = this.groupedFields[currentIndex]['travel needs'].find((formField) => (
        ( formField
          && !empty(formField.require_air_travel_control)
          && isString(formField.require_air_travel_control)
          && strtolower(trim(formField.require_air_travel_control)) === 'yes'
        )
      ));
      if(require_air_travel_control_field && require_air_travel_control_field.machine_name){
        this.activatedTravelNeedFields[currentIndex][require_air_travel_control_field.machine_name]= false;
      }
    }
  }

  
  showAirTravelControlField(currentIndex: number){
    let eligible_for_air_travel_control = null;
    if (
      this.mainAttendeeFormFields[currentIndex]
      && !empty(this.mainAttendeeFormFields[currentIndex])
    ) {
      if (!empty(this.mainAttendeeFormFields[currentIndex])) {
        eligible_for_air_travel_control = this.mainAttendeeFormFields[currentIndex]
          .find((formField) => (
            (formField
              && !empty(formField['eligible_for_air_travel_control'])
              && isString(formField['eligible_for_air_travel_control'])
              && strtolower(trim(formField['eligible_for_air_travel_control'])) === 'yes'
            )
          ));
      }
    }
    if(
      (currentIndex || currentIndex === 0)
      && !empty(this.groupedFields[currentIndex])
      && isArray(this.groupedFields[currentIndex]['travel needs'])
      && !empty(this.groupedFields[currentIndex]['travel needs'])
    ) {
      if (
        eligible_for_air_travel_control
        && !empty(eligible_for_air_travel_control)
        && eligible_for_air_travel_control.machine_name
      ) {
        if (
          !(
            this.existing_guest_attendees[currentIndex] 
            && !empty(this.existing_guest_attendees[currentIndex])
            && isString(this.existing_guest_attendees[currentIndex][eligible_for_air_travel_control.machine_name])
            && strtolower(trim(this.existing_guest_attendees[currentIndex][eligible_for_air_travel_control.machine_name])) === 'no'
            )
          ) {
          const require_air_travel_control_field = this.groupedFields[currentIndex]['travel needs'].find((formField) => (
            ( formField
              && !empty(formField.require_air_travel_control)
              && isString(formField.require_air_travel_control)
              && strtolower(trim(formField.require_air_travel_control)) === 'yes'
            )
          ));
          if(require_air_travel_control_field && require_air_travel_control_field.machine_name){
            this.activatedTravelNeedFields[currentIndex][require_air_travel_control_field.machine_name]= true;
          }
        }
      }
    }
  }
  
  hideGroundTravelControlField(currentIndex: number){
    if(
      (currentIndex || currentIndex === 0)
      && !empty(this.groupedFields[currentIndex])
      && isArray(this.groupedFields[currentIndex]['travel needs'])
      && !empty(this.groupedFields[currentIndex]['travel needs'])
    ) {
      const require_ground_travel_control_field = this.groupedFields[currentIndex]['travel needs'].find((formField) => (
        (
          formField
          && !empty(formField.require_ground_transportation_control)
          && isString(formField.require_ground_transportation_control)
          && strtolower(trim(formField.require_ground_transportation_control))==='yes'
        )
      ));
      if(require_ground_travel_control_field && require_ground_travel_control_field.machine_name){
        this.activatedTravelNeedFields[currentIndex][require_ground_travel_control_field.machine_name]= false;
      }
    }
  }
  
  showGroundTravelControlField(currentIndex: number){
    let eligible_for_ground_transportation_control = null;
    if (
      this.mainAttendeeFormFields[currentIndex]
      && !empty(this.mainAttendeeFormFields[currentIndex])
    ) {
      if (!empty(this.mainAttendeeFormFields[currentIndex])) {
        eligible_for_ground_transportation_control = this.mainAttendeeFormFields[currentIndex]
          .find((formField) => (
            (formField
              && !empty(formField['eligible_for_ground_transportation_control'])
              && isString(formField['eligible_for_ground_transportation_control'])
              && strtolower(trim(formField['eligible_for_ground_transportation_control'])) === 'yes'
            )
          ));
      }
    }
    if(
      (currentIndex || currentIndex === 0)
      && !empty(this.groupedFields[currentIndex])
      && isArray(this.groupedFields[currentIndex]['travel needs'])
      && !empty(this.groupedFields[currentIndex]['travel needs'])
    ) {
      if (
        eligible_for_ground_transportation_control
        && !empty(eligible_for_ground_transportation_control)
        && eligible_for_ground_transportation_control.machine_name
      ) {
        if (
          !(
            this.existing_guest_attendees[currentIndex][eligible_for_ground_transportation_control.machine_name]
            && isString(this.existing_guest_attendees[currentIndex][eligible_for_ground_transportation_control.machine_name])
            && strtolower(trim(this.existing_guest_attendees[currentIndex][eligible_for_ground_transportation_control.machine_name])) === 'no'
            )
        ) {
          const require_ground_travel_control_field = this.groupedFields[currentIndex]['travel needs'].find((formField) => (
            (
              formField
              && !empty(formField.require_ground_transportation_control)
              && isString(formField.require_ground_transportation_control)
              && strtolower(trim(formField.require_ground_transportation_control))==='yes'
            )
          ));
          if(require_ground_travel_control_field && require_ground_travel_control_field.machine_name){
            this.activatedTravelNeedFields[currentIndex][require_ground_travel_control_field.machine_name]= true;
          }
        }
      }
    }
  }
  
  buildTemplateFromPromise(): void {
    fromPromise(this.buildTemplateData())
      .subscribe({
        next: (responseData: buildFormFieldsReturnType[]) => {
          if (!empty(responseData) && isArray(responseData)) {
            this.hasAttendeeTypeField = (
              responseData[0]
              && responseData[0].hasAttendeeTypeField
            )?responseData[0].hasAttendeeTypeField:false;
            this.mainAttendeeFormFieldsAttendeeData = (
              responseData[0]
              && responseData[0].attendeeData
            )?responseData[0].attendeeData:{} as AttendeeType;
            
            if(this.number_of_guests.length>0) {
              this.number_of_guests.forEach((data, index) => {
                
                this.mainAttendeeFormFields[index] = (
                  responseData[index]
                  && responseData[index].attendeeFormFields
                )?responseData[index].attendeeFormFields:[];
                this.mainGroupedFields = this.groupBy(this.mainAttendeeFormFields[index], 'new_attendee_form_group');
                
                this.groupedFields[index] = this.mainGroupedFields;
                this.originalGroupedFields[index] = !empty(this.groupedFields[index])?JSON.parse(JSON.stringify(this.groupedFields[index])):[];
                
                this.checkAndBuildPersonalInfoFormGroups((index + 1));
                this.checkAndBuildTravelInfoFormGroups((index + 1));
                this.checkAndBuildVisaDietaryAndSpecialConcernsForm((index + 1));
                this.buildOtherTemplateFormFields((index + 1));
                this.checkAndBuildFormFieldsConstraintsControlFieldsForm(index, true);
                
              });
            }
          }
          this.isLoadingForm = false;
        },
        error: () => {
          this.isLoadingForm = false;
        }
      });
  }
  
  buildOtherTemplateFormFields(currentIndex: number) {
    if(this.groupedFields && !empty(this.groupedFields)) {
      // logic here to build other template form fields
    }
  }
  
  fetchAttendee() {
    this.apiService.attendee.subscribe({
      next: async (attendeeData) => {
        if (attendeeData && !empty(attendeeData) && !empty(attendeeData.id) && !this.hasRenderedForm) {
          this.existing_attendee = attendeeData;
          if(
            this.existing_attendee.guest_attendees_data
            && !empty(this.existing_attendee.guest_attendees_data)
            && isArray(this.existing_attendee.guest_attendees_data)
          ){
            this.existing_guest_attendees = this.existing_attendee.guest_attendees_data;
          }
          const currentEvent = await this.baseService.currentEvent();
          const attendeeFields = currentEvent.attendee_fields;
          const guestControlField =  (
            attendeeFields
            && !empty(attendeeFields)
            && isArray(attendeeFields)
          )?attendeeFields.find((attendeeField)=>(
            (
              attendeeField
              && attendeeField.guest_number_control
              && isString(attendeeField.guest_number_control)
              && strtolower(trim(attendeeField.guest_number_control))==="yes"
            )
          )): "";
          
          if(
            guestControlField
            && !empty(guestControlField)
            && guestControlField.machine_name
            && isString(guestControlField.machine_name)
            && attendeeData[guestControlField.machine_name]
            && isNumber(Number(attendeeData[guestControlField.machine_name]))
            && Number(attendeeData[guestControlField.machine_name])>=1
          ){
            this.number_of_guests = Array.from({length: Number(this.existing_attendee[guestControlField.machine_name])})
          }
      
          this.buildTemplateFromPromise();
          
          this.hasRenderedForm = true;
        }
      }
    });
  }
  
  async handleRegistrationFormSubmission(
    formAction: FormSubmissionActionType  = FormSubmissionActionType.submit,
  ) {
    
    const hasImageUploads = this.checkIfPostHasImagesToUpload();
    this.postErrors = {};
    
    //Upload images to s3 if any
    if (hasImageUploads) {
      (await this.uploadLocalImagesToS3())
        .subscribe(
          {
            next: async (returnedGuestsFormControls: DynamicObjectType) => {
              const returnedPostData: DynamicObjectType = {
                main_attendee_id: await this.sessionService.mainAttendeeId(),
                attendee: this.attendees.value,
                form_action: formAction,
              }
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
      const returnedPostData = {
        main_attendee_id: await this.sessionService.mainAttendeeId(),
        attendee: this.attendees.value,
        form_action: formAction,
      }
      this.processRegistrationFormSubmission(returnedPostData, hasImageUploads)
        .subscribe(
          this.processRegistrationSubscriptionHandler(returnedPostData)
        );
    }
  }

  checkAndUpdateInvalidFormControl() {
    Object.values((this.attendeeForm as FormGroup).controls).forEach((control) => {
      control.markAsDirty();
      control.updateValueAndValidity();
    })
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
          }else if (returnedPostData && returnedPostData['form_action'] === FormSubmissionActionType.back) {
            // get the previous page from response. If none, return to homepage
            const previousRegistrationPageRoute = this.appPagesAccessService.getPreviousRegistrationPage(response);
            if(!empty(previousRegistrationPageRoute)){
              return this.router.navigate([previousRegistrationPageRoute])
            }
            return this.router.navigate(['/'])
          
          } else {
            // get the next page from response. If none, display confirmation pop up
            const nextRegistrationPageRoute = this.appPagesAccessService.getNextRegistrationPage(response);
            if(!empty(nextRegistrationPageRoute)){
              return this.router.navigate([nextRegistrationPageRoute])
            }
            if (!empty(main_attendee_already_registered) && isBoolean(main_attendee_already_registered) && main_attendee_already_registered === true) {
              if (
                this.existing_attendee
                && !empty(this.existing_attendee)
                && isObject(this.existing_attendee)
                && !empty(this.existing_attendee['registration_status'])
              ){ 
                this.existing_attendee['registration_status'] = RegistrationStatusTypes.STATUS_REGISTERED
              }
            } else {
              if (
                this.existing_attendee
                && !empty(this.existing_attendee)
                && isObject(this.existing_attendee)
                && !empty(this.existing_attendee['registration_status'])
              ){ 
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
            value: { errors: postErrors, metaData: { postData: returnedPostData, errors: postErrors, isGuestErrors: true }, originalModalRef: null, activeModal: null }
          })
        }
        
      }
    }
  }
  
  checkIfPostHasImagesToUpload(): boolean {
    
    const guestFormsPostData = this.attendees.value as AttendeeType[];
    let hasImagesToUpload = false;
    if (guestFormsPostData && !empty(guestFormsPostData)) {
      
      guestFormsPostData.forEach((postData)=>{
        if (postData && !empty(postData)) {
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
      });
      
    }
    return hasImagesToUpload;
    
  }
  
  getUploadPreSignedUrls(guestFormPostDataControl: FormGroup): Observable<ApiResponsePayload<FileUploadResponseType[]>> {
    let allImageUploadedPresignedUrlFields: FileUploadPreSignedUrlType[] = [];
    if (guestFormPostDataControl && !empty(guestFormPostDataControl)) {
      const postData = guestFormPostDataControl.value;
      if (postData && !empty(postData)) {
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
    }
    
    if(
      allImageUploadedPresignedUrlFields
      && !empty(allImageUploadedPresignedUrlFields)
      && !empty(allImageUploadedPresignedUrlFields[0])
      && !empty(allImageUploadedPresignedUrlFields[0].fileName)
    ) {
      this.overlaySpinnerService.displaySpinnerMessage(`Please wait, we are preparing your image${(!empty(allImageUploadedPresignedUrlFields) && allImageUploadedPresignedUrlFields.length > 1) ? 's' : ''} upload.`);
      
      this.httpRequestService.setHttpHeaders(null, true);
      return this.httpRequestService.post('/s3_uploads/generate_presigned_urls', allImageUploadedPresignedUrlFields)
    }
    return of({success: true, data: []})
  }



async getAllUploadDocuments(guestFormPostDataControl: FormGroup): Promise<DynamicObjectType[]> {
  const files: DynamicObjectType[] = [];

  if (guestFormPostDataControl && !empty(guestFormPostDataControl)) {
    const postData = guestFormPostDataControl.value;

    if (!empty(postData)) {
      const postDataKeys = Object.keys(postData);

      for (let key of postDataKeys) {
        if (
          isString(key) &&
          key.includes('_uploaded_image') &&
          postData[key] &&
          postData.hasOwnProperty(key) &&
          !empty(postData[key]) &&
          isString(postData[key]) &&
          (postData[key].startsWith("blob:") || postData[key].startsWith("data:"))
        ) {
          const file = await this.baseService.dataURItoBlobToFile(postData[key], makeRandomString());
          const headshot_first_name = !empty(postData.first_name) ? postData.first_name : makeRandomString();
          const headshot_last_name = !empty(postData.last_name) ? postData.last_name : makeRandomString();
          const filename = str_replace(/\W/g, '', headshot_first_name) + '_' + str_replace(/\W/g, '', headshot_last_name) + '_' + makeRandomString() + '.png';
          const eventCollectionName = !empty(this.current_event.attendee_collection) ? this.current_event.attendee_collection : '';
          const fileKey = `${!empty(eventCollectionName) ? `${eventCollectionName}/` : ''}images/headshot/${filename}`;

          if (file) {
            files.push({
              file,
              fieldName: str_replace('_uploaded_image', '', key),
              key,
              fileKey
            });
          }
        }
      }
    }
  }

  return files;
}

 

  
  async uploadImagesToS3(): Promise<Observable<DynamicObjectType>> {
    const guestFormsPostData = this.attendees.controls as FormGroup[];
    if (guestFormsPostData && !empty(guestFormsPostData)) {
      
      for (const guestFormPostDataControl of guestFormsPostData){
        const generatedPresignedUrls  = await firstValueFrom(this.getUploadPreSignedUrls(guestFormPostDataControl));
        
        if(generatedPresignedUrls.success) {
          if(
            generatedPresignedUrls.data
            && generatedPresignedUrls.data[0]
            && generatedPresignedUrls.data[0].fileS3Url
          ) {
            const uploadedGuestImagePostData = await firstValueFrom(await this.uploadGuestImagesToS3(
              generatedPresignedUrls.data,
              guestFormPostDataControl,
            ));
          }
        }else{
          return throwError(() => `We could not initiate your image(s) upload at the moment. Please try again`)
        }
       
       
      }
    }
    
    return of(guestFormsPostData);
  }

  uploadImagesToServerLocally(fileItems: DynamicObjectType[]): Observable<DynamicObjectType[]> {
  const formData = new FormData();

  for (const item of fileItems) {
    formData.append('files', item['file']);
    formData.append('fieldName', item['fieldName']);
    formData.append('fileKey', item['fileKey']);
  }
  this.httpRequestService.setHttpHeaders(null)
  return this.httpRequestService.post('/registration/upload-image', formData).pipe(
    map((response: any) => {
      if (!empty(response?.success) && isArray(response.data)) {
        return response.data.map((fileUrl: any, index: number) => ({
          fileUrl,
          ...fileItems[index]
        }));
      }
      return [];
    })
  );
}


async uploadLocalImagesToS3(): Promise<Observable<any[]>> {
  const guestFormsPostData = this.attendees.controls as FormGroup[];
  const allFileItems: DynamicObjectType[] = [];
  const formToFileMap = new Map<FormGroup, DynamicObjectType[]>();
  for (const guestForm of guestFormsPostData) {
    const fileItems = await this.getAllUploadDocuments(guestForm);

    if (fileItems.length > 0) {
      allFileItems.push(...fileItems);
      formToFileMap.set(guestForm, fileItems);
    }
  }
  if (allFileItems.length === 0) {
    return Promise.resolve(of(guestFormsPostData));
  }

  return Promise.resolve(
    this.uploadImagesToServerLocally(allFileItems).pipe(
      mergeMap((uploadResults) => {
        const uploadObservables: Observable<any>[] = [];
        formToFileMap.forEach((originalFileItems, formGroup) => {
          const formUploadItems: DynamicObjectType[] = [];

          for (const fileItem of originalFileItems) {
            const matched = uploadResults.find(
              (result) => result['fileKey'] === fileItem['fileKey']
            );
            if (matched) {
              formUploadItems.push(matched);
            }
          }

          uploadObservables.push(
            this.uploadGuestImagesToS3Locally(formUploadItems, formGroup)
          );
        });

        return forkJoin(uploadObservables).pipe(
          map(() => {
            return guestFormsPostData;
          })
        );
      })
    )
  );
}




  
  async uploadGuestImagesToS3(
    generatedPresignedUrls: FileUploadResponseType[],
    guestFormPostDataControl: FormGroup,
  ): Promise<Observable<AttendeeType | null>> {
    
    let hasErrorDuringUploads = false;
    if (
      generatedPresignedUrls
      && !empty(generatedPresignedUrls)
      && isArray(generatedPresignedUrls)
      && guestFormPostDataControl
      && !empty(guestFormPostDataControl)
    ) {
        for (const generatedPresignedUrl of generatedPresignedUrls) {
          if (
            !empty(generatedPresignedUrl)
            && isObject(generatedPresignedUrl)
            && !empty(generatedPresignedUrl.signedUrl)
            && !empty(generatedPresignedUrl.fileName)
            && !empty(generatedPresignedUrl.fileType)
            && !empty(generatedPresignedUrl.fileFieldName)
            && !empty(generatedPresignedUrl.fileS3Url)
            && guestFormPostDataControl.get([generatedPresignedUrl.fileFieldName])
          ) {
            
            const file = await this.baseService.dataURItoBlobToFile(guestFormPostDataControl.get([generatedPresignedUrl.fileFieldName])?.value, makeRandomString());
            
            if (file) {
              try {
                const headers = {'Content-Type': generatedPresignedUrl['fileType']};
                this.httpRequestService.setHttpHeaders(headers);
                this.eventEmitterService.emit(new EventData('use-authorization-header', false));
                this.overlaySpinnerService.displaySpinnerMessage(`Please wait, your image${(generatedPresignedUrls.length > 1) ? 's are' : ' is'} being uploaded.`);
                const response = await firstValueFrom(this.httpRequestService.put(
                  generatedPresignedUrl['signedUrl'],
                  file,
                  true
                ))
                this.eventEmitterService.emit(new EventData('use-authorization-header', true));
                guestFormPostDataControl.get([generatedPresignedUrl.fileFieldName])?.setValue(generatedPresignedUrl.fileS3Url)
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
      return of(guestFormPostDataControl.value);
    }
    
  }

  uploadGuestImagesToS3Locally(
    generatedPresignedUrls: DynamicObjectType[],
    guestFormPostDataControl: FormGroup,
  ): Observable<DynamicObjectType | null> {
    if (
      generatedPresignedUrls
      && !empty(generatedPresignedUrls)
      && isArray(generatedPresignedUrls)
      && guestFormPostDataControl
      && !empty(guestFormPostDataControl)
    ) {
        for (const generatedPresignedUrl of generatedPresignedUrls) {
          if (
            !empty(generatedPresignedUrl)
            && isObject(generatedPresignedUrl)
            && !empty(generatedPresignedUrl['key'])
            && !empty(generatedPresignedUrl['fieldName'])
            && !empty(generatedPresignedUrl['fileUrl'])
            && guestFormPostDataControl.get([generatedPresignedUrl['fieldName']])
          ) {
              guestFormPostDataControl.get([generatedPresignedUrl['fieldName']])?.setValue(generatedPresignedUrl['fileUrl'])
          }
        }
      
    }
    
   return of(guestFormPostDataControl.value);
    
  }
  
  groupBy(array: any[], property: string | number): { [key: string]: any[] } {
    return array.reduce((memo, x) => {
      memo[x[property]] ||= [];
      memo[x[property]].push(x);
      return memo;
    }, {});
  }
  
  processRegistrationFormSubmission(returnedPostData: DynamicObjectType, hasImageUploads: boolean) {
    hasImageUploads = (isBoolean(hasImageUploads) && hasImageUploads);
    if (returnedPostData && isObject(returnedPostData)) {
      this.overlaySpinnerService.displaySpinnerMessage(`${hasImageUploads ? 'Please wait, we are now processing your registration.' : 'Please wait, we are processing your registration.'}`);
      this.httpRequestService.setHttpHeaders(null, true)
      return this.httpRequestService.post('/registration/register-guest', returnedPostData)
    }
    return throwError(() => ({ error: `We could not complete your registration at the moment. Please make sure to provide all information to continue`, displayError: true }))
  }

  removeControl(index: number) {
    this.attendees.removeAt(index)
  }

  async buildTemplateData(): Promise<Array<buildFormFieldsReturnType>> {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();
    this.current_event_metadata =  this.current_event.metadata || {};
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};
    this.form_fields_constraints = (
      !empty(this.current_event_metadata)
      && !empty(this.current_event_metadata['form_fields_constraints'])
      && isArray(this.current_event_metadata['form_fields_constraints'])
    )?this.current_event_metadata['form_fields_constraints']:[{}];
    this.guest_travel_info_copy_sections = (
      !empty(this.current_event_metadata)
      && !empty(this.current_event_metadata['guest_travel_info_copy_sections'])
      && isArray(this.current_event_metadata['guest_travel_info_copy_sections'])
    )?this.current_event_metadata['guest_travel_info_copy_sections']:[];
    let $guest_attendee_fields = [];
    let buildFormFieldsReturnData: buildFormFieldsReturnType[] = [];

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
      
      if (!empty(content_styles['active_attendee_header'])) {
        this.accordionActiveHeaderStyles = content_styles['active_attendee_header'];
      }
      if (!empty(content_styles['attendee_header'])) {
        this.accordionHeaderStyles = content_styles['attendee_header'];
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
        isString(this.selected_page_template_data['submit_button'])
        && !empty(trim(this.selected_page_template_data['submit_button']))
      ) {
        this.submitButton = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['submit_button']))
      }
      if (
        isString(this.selected_page_template_data['personal_info_text'])
        && !empty(trim(this.selected_page_template_data['personal_info_text']))
      ) {
        this.personal_info_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['personal_info_text']))
      }
      if (
        isString(this.selected_page_template_data['personal_travel_info_text'])
        && !empty(trim(this.selected_page_template_data['personal_travel_info_text']))
      ) {
        this.personal_travel_info_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['personal_travel_info_text']))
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
        isString(this.selected_page_template_data['travel_info_text'])
        && !empty(trim(this.selected_page_template_data['travel_info_text']))
      ) {
        this.travel_info_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['travel_info_text']))
      }
      if (
        isString(this.selected_page_template_data['travel_needs_text'])
        && !empty(trim(this.selected_page_template_data['travel_needs_text']))
      ) {
        this.travel_needs_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['travel_needs_text']))
      }
      if (
        isString(this.selected_page_template_data['ground_transport_text'])
        && !empty(trim(this.selected_page_template_data['ground_transport_text']))
      ) {
        this.ground_transport_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['ground_transport_text']))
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
        isString(this.selected_page_template_data['departure_travel_heading_text'])
        && !empty(trim(this.selected_page_template_data['departure_travel_heading_text']))
      ) {
        this.departure_travel_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['departure_travel_heading_text']))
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


      //departure travel
      if (
        isString(this.selected_page_template_data['guest_departure_travel_media_group_type'])
        && !empty(trim(this.selected_page_template_data['guest_departure_travel_media_group_type']))
      ) {
        this.departure_travel_group_content_type = trim(this.selected_page_template_data['guest_departure_travel_media_group_type'])
      }
      if (
        isString(this.selected_page_template_data['guest_departure_travel_info_image_content_html'])
        && !empty(trim(this.selected_page_template_data['guest_departure_travel_info_image_content_html']))
      ) {
        this.departure_travel_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['guest_departure_travel_info_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['guest_departure_travel_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['guest_departure_travel_content_switch_video']))
      ) {
        this.departure_travel_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['guest_departure_travel_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['guest_departure_travel_info_carousel_items']) && !empty(this.selected_page_template_data['guest_departure_travel_info_carousel_items']))) {
        const guest_departure_travel_info_carousel_items = this.selected_page_template_data['guest_departure_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(guest_departure_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.guest_departure_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.guest_departure_travel_info_carousel_items) && this.guest_departure_travel_info_carousel_items.length > 1) {
          this.guestDepartureTravelInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //return travel
      if (
        isString(this.selected_page_template_data['guest_return_travel_media_group_type'])
        && !empty(trim(this.selected_page_template_data['guest_return_travel_media_group_type']))
      ) {
        this.return_travel_group_content_type = trim(this.selected_page_template_data['guest_return_travel_media_group_type'])
      }
      if (
        isString(this.selected_page_template_data['guest_return_travel_info_image_content_html'])
        && !empty(trim(this.selected_page_template_data['guest_return_travel_info_image_content_html']))
      ) {
        this.return_travel_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['guest_return_travel_info_image_content_html']))
      }
      if (
        isString(this.selected_page_template_data['guest_return_travel_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['guest_return_travel_content_switch_video']))
      ) {
        this.return_travel_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['guest_return_travel_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['guest_return_travel_info_carousel_items']) && !empty(this.selected_page_template_data['guest_return_travel_info_carousel_items']))) {
        const guest_return_travel_info_carousel_items = this.selected_page_template_data['guest_return_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(guest_return_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.guest_return_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.guest_return_travel_info_carousel_items) && this.guest_return_travel_info_carousel_items.length > 1) {
          this.guestReturnTravelInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }

      //personal information;
      if (
        isString(this.selected_page_template_data['guest_travel_info_header_group_type_field'])
        && !empty(trim(this.selected_page_template_data['guest_travel_info_header_group_type_field']))
      ) {
        this.personal_info_group_content_type = trim(this.selected_page_template_data['guest_travel_info_header_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['guest_travel_info_image_header_html'])
        && !empty(trim(this.selected_page_template_data['guest_travel_info_image_header_html']))
      ) {
        this.personal_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['guest_travel_info_image_header_html']))
      }

      if (
        isString(this.selected_page_template_data['guest_travel_info_header_switch_video'])
        && !empty(trim(this.selected_page_template_data['guest_travel_info_header_switch_video']))
      ) {
        this.personal_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['guest_travel_info_header_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['guest_travel_info_header_carousel_items']) && !empty(this.selected_page_template_data['guest_travel_info_header_carousel_items']))) {
        const guest_travel_info_header_carousel_items = this.selected_page_template_data['guest_travel_info_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(guest_travel_info_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.guest_travel_info_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.guest_travel_info_header_carousel_items) && this.guest_travel_info_header_carousel_items.length > 1) {
          this.guestTravelInfoHeaderCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //dietary concerns
      if (
        isString(this.selected_page_template_data['guest_dietary_travel_media_group_type'])
        && !empty(trim(this.selected_page_template_data['guest_dietary_travel_media_group_type']))
      ) {
        this.dietary_concern_group_content_type = trim(this.selected_page_template_data['guest_dietary_travel_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['guest_dietary_info_image_html'])
        && !empty(trim(this.selected_page_template_data['guest_dietary_info_image_html']))
      ) {
        this.dietary_concern_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['guest_dietary_info_image_html']))
      }

      if (
        isString(this.selected_page_template_data['guest_dietary_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['guest_dietary_content_switch_video']))
      ) {
        this.dietary_concern_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['guest_dietary_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['guest_dietary_travel_info_carousel_items']) && !empty(this.selected_page_template_data['guest_dietary_travel_info_carousel_items']))) {
        const guest_dietary_travel_info_carousel_items = this.selected_page_template_data['guest_dietary_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(guest_dietary_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.guest_dietary_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.guest_dietary_travel_info_carousel_items) && this.guest_dietary_travel_info_carousel_items.length > 1) {
          this.guestDietaryInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }

      //special request
      if (
        isString(this.selected_page_template_data['guest_special_request_travel_media_group_type'])
        && !empty(trim(this.selected_page_template_data['guest_special_request_travel_media_group_type']))
      ) {
        this.special_request_group_content_type = trim(this.selected_page_template_data['guest_special_request_travel_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['guest_special_request_info_image_content_html'])
        && !empty(trim(this.selected_page_template_data['guest_special_request_info_image_content_html']))
      ) {
        this.special_request_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['guest_special_request_info_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['guest_special_request_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['guest_special_request_content_switch_video']))
      ) {
        this.special_request_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['guest_special_request_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['guest_special_request_travel_info_carousel_items']) && !empty(this.selected_page_template_data['guest_special_request_travel_info_carousel_items']))) {
        const guest_special_request_travel_info_carousel_items = this.selected_page_template_data['guest_special_request_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(guest_special_request_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.guest_special_request_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.guest_special_request_travel_info_carousel_items) && this.guest_special_request_travel_info_carousel_items.length > 1) {
          this.guestSpecialRequestCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }

      //sizing info
      if (
        isString(this.selected_page_template_data['guest_sizing_travel_media_group_type'])
        && !empty(trim(this.selected_page_template_data['guest_sizing_travel_media_group_type']))
      ) {
        this.sizing_info_group_content_type = trim(this.selected_page_template_data['guest_sizing_travel_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['guest_sizing_info_image_content_html'])
        && !empty(trim(this.selected_page_template_data['guest_sizing_info_image_content_html']))
      ) {
        this.sizing_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['guest_sizing_info_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['guest_sizing_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['guest_sizing_content_switch_video']))
      ) {
        this.sizing_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['guest_sizing_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['guest_sizing_travel_info_carousel_items']) && !empty(this.selected_page_template_data['guest_sizing_travel_info_carousel_items']))) {
        const guest_sizing_travel_info_carousel_items = this.selected_page_template_data['guest_sizing_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(guest_sizing_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.guest_sizing_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.guest_sizing_travel_info_carousel_items) && this.guest_sizing_travel_info_carousel_items.length > 1) {
          this.guestSizingCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }

      // travel info
      if (
        isString(this.selected_page_template_data['guest_travel_info_media_group_type'])
        && !empty(trim(this.selected_page_template_data['guest_travel_info_media_group_type']))
      ) {
        this.travel_info_group_content_type = trim(this.selected_page_template_data['guest_travel_info_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['guest_travel_info_image_content_html'])
        && !empty(trim(this.selected_page_template_data['guest_travel_info_image_content_html']))
      ) {
        this.travel_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['guest_travel_info_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['guest_travel_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['guest_travel_content_switch_video']))
      ) {
        this.travel_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['guest_travel_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['guest_travel_info_carousel_items']) && !empty(this.selected_page_template_data['guest_travel_info_carousel_items']))) {
        const guest_travel_info_carousel_items = this.selected_page_template_data['guest_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(guest_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.guest_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.guest_travel_info_carousel_items) && this.guest_travel_info_carousel_items.length > 1) {
          this.guestTravelInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }

      //travel needs
      if (
        isString(this.selected_page_template_data['guest_travel_needs_media_group_type'])
        && !empty(trim(this.selected_page_template_data['guest_travel_needs_media_group_type']))
      ) {
        this.travel_needs_group_content_type = trim(this.selected_page_template_data['guest_travel_needs_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['guest_travel_needs_info_image_content_html'])
        && !empty(trim(this.selected_page_template_data['guest_travel_needs_info_image_content_html']))
      ) {
        this.travel_needs_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['guest_travel_needs_info_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['guest_travel_needs_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['guest_travel_needs_info_content_switch_video']))
      ) {
        this.travel_needs_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['guest_travel_needs_info_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['guest_travel_info_needs_carousel_items']) && !empty(this.selected_page_template_data['guest_travel_info_needs_carousel_items']))) {
        const guest_travel_info_needs_carousel_items = this.selected_page_template_data['guest_travel_info_needs_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(guest_travel_info_needs_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.guest_travel_info_needs_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.guest_travel_info_needs_carousel_items) && this.guest_travel_info_needs_carousel_items.length > 1) {
          this.guestTravelInfoNeedsCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //personal info travel information
      if (
        isString(this.selected_page_template_data['guest_personal_travel_info_media_group_type'])
        && !empty(trim(this.selected_page_template_data['guest_personal_travel_info_media_group_type']))
      ) {
        this.personal_travel_info_group_content_type = trim(this.selected_page_template_data['guest_personal_travel_info_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['guest_personal_travel_info_image_content_html'])
        && !empty(trim(this.selected_page_template_data['guest_personal_travel_info_image_content_html']))
      ) {
        this.personal_travel_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['guest_personal_travel_info_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['guest_personal_travel_info_video'])
        && !empty(trim(this.selected_page_template_data['guest_personal_travel_info_video']))
      ) {
        this.personal_travel_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['guest_personal_travel_info_video']))
      }
      if ((!empty(this.selected_page_template_data['guest_personal_travel_info_carousel_items']) && !empty(this.selected_page_template_data['guest_personal_travel_info_carousel_items']))) {
        const guest_personal_travel_info_carousel_items = this.selected_page_template_data['guest_personal_travel_info_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(guest_personal_travel_info_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.guest_personal_travel_info_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.guest_personal_travel_info_carousel_items) && this.guest_personal_travel_info_carousel_items.length > 1) {
          this.guestPersonalTravelInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }


      //arrival travel
      if (
        isString(this.selected_page_template_data['arrival_info_media_group_type'])
        && !empty(trim(this.selected_page_template_data['arrival_info_media_group_type']))
      ) {
        this.arrival_info_group_content_type = trim(this.selected_page_template_data['arrival_info_media_group_type'])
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


      //departure info
      if (
        isString(this.selected_page_template_data['departure_info_media_group_type'])
        && !empty(trim(this.selected_page_template_data['departure_info_media_group_type']))
      ) {
        this.departure_info_group_content_type = trim(this.selected_page_template_data['departure_info_media_group_type'])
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


      let attendee_fields: Array<AttendeeFieldType> = (this.current_event && this.current_event.attendee_fields) ? this.current_event.attendee_fields : [];
      let $sorted_attendee_fields: AttendeeFieldType[] = this.sortEventAttendeeFields(attendee_fields, 'idx_frontend');

      //fetch existing attendee
      const existing_guest_attendees: AttendeeType[] = this.existing_guest_attendees;

      if (!empty($sorted_attendee_fields)) {
        let event_url_host = this.baseService.urlHostname;
        for (const $field of $sorted_attendee_fields) {
          if (!empty($field)) {
            if (
              (
                !empty($field['guest_attendee_field'])
                && $field['guest_attendee_field'] === 'Yes'
                && $field.section
                && isString($field.section)
                && inArray($field.section, ['personal','air-travel'])
              )
              || (
                $field.machine_name
                && $field.machine_name === 'unique_hash'
              )
            ) {
              $guest_attendee_fields.push($field);
            }
            if (!empty($field['type']) && $field['type'] === "image_upload") {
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
      // const personal_info_form_fields_sections = [ 'Dietary Info', 'Sizing Preference', 'personal information', 'travel information', 'travel needs', 'personal travel information', 'departure travel', 'return travel', 'plane arrival information', 'car arrival information', 'train arrival information', 'plane departure information', 'car departure information', 'train departure information']
      const personal_info_form_fields_sections = [
        'personal information',
        'Dietary Info',
        'Dietary Info No',
        'Dietary Info Yes',
        'Special Request Info',
        'Special Request Info No',
        'Special Request Info Yes',
        'Sizing Preference',
        'Current us visa',
        'Current us visa yes',
        'Current us visa no',
        'travel needs',
        'personal travel information',
        'departure travel',
        'return travel',
        'arrival information',
        'plane arrival information',
        'car arrival information',
        'train arrival information',
        'departure information',
        'plane departure information',
        'car departure information',
        'train departure information',
      ]
      let form_fields:any = [];
      
      $guest_attendee_fields.forEach(field => {
        const hasFormGroupField = (
          field['attendee_form_group']
          && isArray(field['attendee_form_group'])
        )? (field['attendee_form_group'] as string[]).some((formGroup)=>(
          (
            formGroup
            && isString(formGroup)
            && inArray(formGroup, personal_info_form_fields_sections)
          )
          )): false;
        if(hasFormGroupField) {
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
              
              form_fields.push(fieldTemp)
            }
          })
        }else if(!empty(field['machine_name'])) {
          const fieldTemp = JSON.parse(JSON.stringify(field));
          fieldTemp['attendee_form_group'] = 'personal information';
          fieldTemp['new_attendee_form_group'] = fieldTemp['attendee_form_group'];
          form_fields.push(fieldTemp)
        }
      })
      form_fields = this.sortEventAttendeeFields(form_fields, 'idx_frontend');
      buildFormFieldsReturnData = this.buildGuestAttendeesFormFields(form_fields);
    }
    return buildFormFieldsReturnData;
    
  }
  
  buildGuestAttendeesFormFields(form_fields: AttendeeFieldType[]){
    const existingGuestAttendees = this.existing_guest_attendees;
    let returnData: buildFormFieldsReturnType[] = [];
    this.number_of_guests.forEach((data, index) => {
      this.activatedTravelInfoGroups[index] = {
        carTravelInfoGroup: false,
        trainTravelInfoGroup: false,
        planeTravelInfoGroup: false,
        airTravelInfoGroup: false,
        travelingWithAttendeeInfoGroup: false,
      }
      this.activatedVisaDietaryAndSpecialRequestInfoGroups[index] = {
        specialRequestInfoGroup: false,
        dietaryRestrictionInfoGroup: false,
        visaTravelInfoGroup: false,
      }
      this.activatedTravelNeedFields[index] = {};
     
      returnData.push(
        this.buildAttendeesEventRegistrationFormFields(
        form_fields,
        index,
        )
      );
    });

    return returnData;
  }

  buildAttendeesEventRegistrationFormFields($form_fields: Array<AttendeeFieldType>, index: string | number = ""): buildFormFieldsReturnType {
    let returnData: buildFormFieldsReturnType = {
      attendeeFormFields: [],
      attendeeData: {} as AttendeeType,
      hasAttendeeTypeField: false
    }

    $form_fields = ($form_fields && !empty($form_fields) && isArray($form_fields)) ? $form_fields : [];
    const $section = 'guest_attendee';
    index = Number((index && !empty(index) && !isNaN(Number(index))) ? index : '');
    let $attendee_data: AttendeeType = {} as AttendeeType;

    let $existing_attendee: AttendeeType = ((this.existing_attendee && isObject(this.existing_attendee)) ? this.existing_attendee : {}) as AttendeeType;
    let $existing_guest_attendees = (this.existing_guest_attendees && isArray(this.existing_guest_attendees)) ? this.existing_guest_attendees : [];
    let $logged_in_user: AttendeeType = ((this.logged_in_user && isObject(this.logged_in_user)) ? this.logged_in_user : {}) as AttendeeType;
    let is_guest_form = $section === "guest_attendee";
    if (!isUndefined(index) && !isNull(index) && !empty($existing_guest_attendees[index])) {
      $attendee_data = $existing_guest_attendees[index];
    }
    let $attendee = $attendee_data;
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

        let age_group_child_fields = ["first_name", "last_name", "relationship", "age_group"];
        let adult_field_class = `${(!empty($form_field_record['machine_name']) && !inArray(strtolower(trim($form_field_record['machine_name'])), age_group_child_fields)) ? 'adult_field' : ''}`;
        let form_field_default_value: string | string[] = '';
        if(
          $form_field_record['machine_name']
          && Object.prototype.hasOwnProperty.call($attendee, $form_field_record['machine_name'])
          && isArray($attendee[$form_field_record['machine_name']])
        ){
          form_field_default_value = !empty(
            $attendee[$form_field_record['machine_name']]
          )?$attendee[$form_field_record['machine_name']]:[];
        }else if(
          $form_field_record['machine_name']
          && Object.prototype.hasOwnProperty.call($attendee, $form_field_record['machine_name'])
          && isString($attendee[$form_field_record['machine_name']])
        ){
          form_field_default_value = !empty(
            $attendee[$form_field_record['machine_name']]
          )?$attendee[$form_field_record['machine_name']]:'';
        }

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

        returnData.attendeeFormFields.push(($form_field_record as FormFieldType));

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

            formControlFields = {
              ...formControlFields,
              [$form_field_record['machine_name']]:[form_field_default_value]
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
                [$form_field_record['machine_name']]:[form_field_default_value]
              }
            } else {
              formControlFields = {
                ...formControlFields,
                [$form_field_record['machine_name']]:[form_field_default_value]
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
      this.attendees.push(this.fb.group(formControlFields));
      
    }
    return returnData;
  }

  get attendees(){
    return this.attendeeForm.get('attendees') as FormArray;
  }
  

  buildFormArray(controls: DynamicObjectType) {
    this.attendees.push(this.fb.group(controls));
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
  
  handleAccordionHeaderToggle ($event: MouseEvent, currentIndex: number, toggle: Function) {
    if(typeof toggle === 'function'){
      toggle();
    }
    this.toggleAccordion(currentIndex);
    if(isBoolean(this.activeGuestTabs[`tab-${currentIndex}`])){
      this.activeGuestTabs[`tab-${currentIndex}`] = !this.activeGuestTabs[`tab-${currentIndex}`]
    }else{
      this.activeGuestTabs[`tab-${currentIndex}`] = true;
    }
  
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
  protected readonly FormSubmissionActionType = FormSubmissionActionType;
  protected readonly createObjectStyles = this.baseService.createObjectStyles;
  
}
