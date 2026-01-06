import {Component} from '@angular/core';
import {AbstractControl, FormArray, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {SafeHtml, SafeStyle, SafeUrl} from '@angular/platform-browser';
import {Router} from '@angular/router';
import {NgbModal, NgbModalRef} from '@ng-bootstrap/ng-bootstrap';
import moment from 'moment';
import {ToastrService} from 'ngx-toastr';
import {debounceTime, distinctUntilChanged, map, Observer, Subject, takeUntil, throwError} from 'rxjs';
import {fromPromise} from 'rxjs/internal/observable/innerFrom';
import {AppPagesAccessService} from '@self-config/services/app-pages-access.service';
import {BaseService} from '@self-config/services/base.service';
import {EventEmitterService} from '@self-config/services/event.emitter.service';
import {HttpRequestService} from '@self-config/services/http.request.service';
import {OverlaySpinnerService} from '@self-config/services/overlay-spinner.service';
import {SessionService} from '@self-config/services/session.service';
import {ApiService} from 'src/app/services/api.service';
import {
  AlreadySignedWaiverModalComponent
} from 'src/app/shared-platform-components/modals/already-signed-waiver-modal/already-signed-waiver-modal.component';
import {
  RegistrationConfirmedModalComponent
} from 'src/app/shared-platform-components/modals/registration-confirmed-modal/registration-confirmed-modal.component';
import {
  RegistrationUpdatedModalComponent
} from 'src/app/shared-platform-components/modals/registration-updated-modal/registration-updated-modal.component';
import {
  SubmitWaiverResponseModalComponent
} from 'src/app/shared-platform-components/modals/submit-waiver-response-modal/submit-waiver-response-modal.component';
import {
  WaiverSubmittedModalComponent
} from 'src/app/shared-platform-components/modals/waiver-submitted-modal/waiver-submitted-modal.component';
import {
  AttendeeFieldType,
  AttendeeType,
  BASE_CONTENT_SWITCH_CAROUSEL_CONFIG,
  buildFormFieldsReturnType,
  CarouselMedia,
  CONTENT_SWITCH_CAROUSEL_CONFIG,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE,
  DynamicObjectType,
  FormConstraintWaiverInfoAllFieldsDataType,
  FormFieldConstraint,
  FormFieldType,
  FormFieldVisibilityConstraintType, FormSubmissionActionType,
  RegistrationStatusTypes
} from '@self-config/types';
import {
  count,
  empty,
  inArray,
  isArray,
  isBoolean, isNumber,
  isObject,
  isString,
  strtolower,
  strtoupper,
  trim,
  underscore
} from '@self-config/utils/auxiliary';
import FormConstraints, {
  FormConstraintsWaiverProps, FormConstraintsWaiverPropsType
} from "@self-config/interfaces/form-constraints";
import {MatRadioChange} from "@angular/material/radio";
import {MatSelectChange} from "@angular/material/select";
import { LayoutService } from 'src/app/services/layout.service';
import { SwiperOptions } from 'swiper/types';

@Component({
  selector: 'app-main-attendee-waiver',
  templateUrl: './main-attendee-waiver.component.html',
  styleUrls: ['./main-attendee-waiver.component.css']
})
export class MainAttendeeWaiverComponent implements FormConstraints, FormConstraintsWaiverProps{
  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  current_event_metadata: DynamicObjectType = {} as DynamicObjectType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  $general_template_design_settings: DynamicObjectType = {};
  waiver_heading_text: SafeHtml = '';
  waiver_sub_text: SafeHtml = '';
  agree_accept_text: SafeHtml = '';
  reminder_heading_text: SafeHtml = '';
  reminder_text: SafeHtml = '';
  under_18_heading_text: SafeHtml = '';
  under_18_text: SafeHtml = '';
  rules_and_regulation_header: SafeHtml = '';
  page_bottom_text: SafeHtml = ''
  required_text: SafeHtml = '';
  
  templateBody: SafeHtml = "";
  headerLeftLogo: SafeHtml = ``;
  headerRightLogo: SafeHtml = ``;
  headerSubText: SafeHtml = "";
  contentLabelStyles: string = "";
  contentLabelStylesObj: DynamicObjectType = {};
  registrationTitleWrapperStyles: string = "";
  submitButtonContainerStyles: string = "";

  submitButtonStyles: string = "";
  contentContainerStyles: string = ""
  contentHeadshotButtonStyles: string = ""
  contentHeaderDividerStyles: string = ""

  pageBackgroundImage: string = "https://d3bp9g7eptramp.cloudfront.net/self_config/assets/images/nfl_generic_app_only_template_blue_bg.jpg";
  pageBackgroundColor: string = "";
  isPageBackgroundImageType = false;
  guestsFormsFields: Array<FormFieldType> = [];
  attendeeForm: FormGroup = new FormGroup({})
  mainAttendeeFormFields: Array<FormFieldType> = [];

  protected readonly String = String;

  postErrors: DynamicObjectType = {};
  groupedFields: FormConstraintsWaiverPropsType = {} as FormConstraintsWaiverPropsType;
  
  originalGroupedFields:  FormConstraintsWaiverPropsType = {} as FormConstraintsWaiverPropsType;
  changesUnsubscribe = new Subject();
  attendee_guests: AttendeeType[] = [];
  attendee: AttendeeType = {} as AttendeeType;
  guestcontrols: any;
  guestControls$ = new Subject();
  formControlFields$ = new Subject();
  pauseForm: boolean = true;
  isMainAttendee = false;
  showGuardianForm = false;
  showOver18NotesSection = false;
  save_and_complete_enabled: boolean = false;
  primary_color = '';
  accent_color_1 = '';
  secondary_color = '';
  neutral_color_1 = '';
  accent_color_2 = '';
  headline_font = '';
  body_font = '';
  button_font = '';
  guestEmailField: AttendeeFieldType = {} as AttendeeFieldType;
  under_18_form_fields: Array<FormFieldType> = [];
  over_18_form_fields: Array<FormFieldType> = [];
  over_18_control_fields: Array<FormFieldType> = [];
  
  over_the_age_of_18_control_field: FormFieldType | undefined | null = null;
  
  parent_guardian_initial_field: FormFieldType | undefined | null = null;
  
  number_of_guests = [];
  
  form_fields_constraints: Array<FormFieldConstraint> = [];
  isFormConstraintSelectFieldOpened: {[key: number | string]: boolean} = {};
  isFormConstraintSelectAndRadioFieldsChanged: {[key: number | string]: boolean} = {};

  required_text_default_styles: DynamicObjectType = {};
  use_default_fonts: boolean = true;

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  waiver_title_group_content_type = 'text';
  waiver_title_content_switch_image: SafeHtml = '';
  waiver_title_content_switch_video: SafeUrl = '';

  waiver_description_group_content_type = 'text';
  waiver_description_content_switch_image: SafeHtml = '';
  waiver_description_content_switch_video: SafeHtml = '';

  accept_info_group_content_type = 'text';
  accept_info_content_switch_image: SafeHtml = '';
  accept_info_content_switch_video:SafeUrl = '';

  waiver_reminder_text_heading_media_group_type_field = 'text';
  waiver_reminder_text_heading_content_switch_image: SafeHtml = '';
  waiver_reminder_text_heading_content_switch_video:SafeUrl = '';

  waiver_reminder_text_media_group_type_field = 'text';
  waiver_reminder_text_content_switch_image: SafeHtml = '';
  waiver_reminder_text_content_switch_video: SafeUrl = '';

  waiver_under_18_heading_media_group_type_field = 'text';
  waiver_under_18_heading_content_switch_image: SafeHtml = '';
  waiver_under_18_heading_content_switch_video: SafeUrl = '';

  waiver_under_18_content_media_group_type_field = 'text';
  waiver_under_18_content_switch_image: SafeHtml = '';
  waiver_under_18_content_switch_video: SafeUrl = '';

  rules_regulation_title_group_content_type = 'text';
  rules_regulation_title_content_switch_image: SafeHtml = '';
  rules_regulation_title_content_switch_video: SafeUrl = '';

  rules_regulation_description_group_content_type = 'text';
  rules_regulation_description_content_switch_image: SafeHtml = '';
  rules_regulation_description_content_switch_video: SafeUrl = '';

  waiver_title_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  waiverTitleCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  waiver_description_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  waiverDescriptionCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  waiver_accept_info_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  waiverAcceptInfoCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  waiver_reminder_text_heading_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  waiverReminderTextHeadingCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  waiver_reminder_text_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  waiverReminderTextCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  waiver_under_18_heading_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  waiverUnder18HeadingCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  waiver_under_18_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  waiverUnder18ContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  waiver_rules_regulation_title_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  rulesRegulationTitleContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  waiver_rules_regulation_description_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  rulesRegulationDescriptionContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;
  isLoadingForm: boolean = true;

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  guestRegistrationEnabled: boolean = false;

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
    private waiverService: ApiService,
    private appPagesAccessService: AppPagesAccessService,
    private layoutService: LayoutService
  ) {}

  async ngOnInit() {
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();
    
    await this.fetchAttendee();
    this.listenToFormFieldsConstraintsChanges();
  }
  
  buildTemplateFromPromise() {
    fromPromise(this.buildTemplateData())
      .subscribe({
        next: (responseData: buildFormFieldsReturnType) => {
          if (!empty(responseData) && isObject(responseData)) {
            this.mainAttendeeFormFields = responseData.attendeeFormFields;
            this.groupedFields = this.groupBy(this.mainAttendeeFormFields, 'new_attendee_form_group') as unknown as FormConstraintsWaiverPropsType;
            if(!empty(this.groupedFields['waiver guest information'])){
              this.guestsFormsFields = this.groupedFields['waiver guest information'];
            }
            if(!empty(this.guestsFormsFields)) {
              this.over_the_age_of_18_control_field = this.guestsFormsFields
                .find((formField) => (
                  (
                    formField
                    && !empty(formField.over_the_age_of_18_control)
                    && isString(formField.over_the_age_of_18_control)
                    && strtolower(trim(formField.over_the_age_of_18_control)) === 'yes'
                  )
                ));
            }
            if(!empty(this.groupedFields['waiver guardian information'])){
              this.parent_guardian_initial_field = this.groupedFields['waiver guardian information']
                .find((formField) => (
                  (
                    formField
                    && !empty(formField.machine_name)
                    && isString(formField.machine_name)
                    && (
                      strtolower(trim(formField.machine_name)) === 'parent_guardian_initial'
                      || strtolower(trim(formField.machine_name)) === 'parent_guardian_initials'
                      || strtolower(trim(formField.machine_name)) === 'initial'
                    )
                  )
                ));
            }
            this.originalGroupedFields = !empty(this.groupedFields)?JSON.parse(JSON.stringify(this.groupedFields)):{};
            
            this.checkAndBuildFormFieldsConstraintsControlFieldsForm(false, true);
            
            if(this.attendee_guests.length>0) {
              this.groupedFields['guests'] = {};
              this.originalGroupedFields['guests'] = {};
              this.attendee_guests.forEach((data, index) => {
                if(empty(this.groupedFields['guests'][index])) {
                  this.groupedFields['guests'][index] = {};
                  this.groupedFields['guests'][index]['waiver guest information'] = [];
                  this.groupedFields['guests'][index]['waiver guardian information'] = [];
                }
                if(!empty(this.groupedFields['waiver guest information'])){
                  this.groupedFields['guests'][index]['waiver guest information'] = this.groupedFields['waiver guest information'];
                }
                if(!empty(this.groupedFields['waiver guardian information'])){
                  this.groupedFields['guests'][index]['waiver guardian information'] = this.groupedFields['waiver guardian information'];
                }
                
                this.originalGroupedFields['guests'][index] = !empty(this.groupedFields['guests'][index])?JSON.parse(JSON.stringify(this.groupedFields['guests'][index])):{};
                
                this.buildOtherTemplateFormFields((index + 1));
                this.checkAndBuildFormFieldsConstraintsControlFieldsForm(index, true);
                
              });
            }
            this.buildOtherTemplateFormFields();
          }
          this.isLoadingForm = false;
        },
        error: (error) => {
          this.eventEmitterService.emit({
            name: "display-errors",
            value: { errors: {error} }
          })
          this.isLoadingForm = false;
        }
      });
  }
  
  
  buildOtherTemplateFormFields(currentIndex: number | null = null) {
  
  }
  
  listenToFormFieldsConstraintsChanges() {
    this.eventEmitterService.on('radio-field-changed', ({ event, formField }: { event: MatRadioChange, formField: FormFieldType }) => {
      let key: number | string = "";
      
      const currentIndex = (
        formField
        && formField.current_index
        && !empty(formField.current_index)
      ) ? Number(formField.current_index) : 0;
      if(currentIndex===0){
        key = 'primary'
      }else{
        key = currentIndex - 1;
      }
      
      this.isFormConstraintSelectAndRadioFieldsChanged[key] = true;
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
      
      if(matched_form_fields_constraints_control_field && !empty(matched_form_fields_constraints_control_field)){
        return this.checkAndBuildFormFieldsConstraintsControlFieldsForm(currentIndex===0?false:currentIndex-1);
      }
    });
    
    this.eventEmitterService.on('select-field-changed', ({ event, formField }: { event: MatSelectChange, formField: FormFieldType }) => {
      let key: number | string = "";
      
      const currentIndex = (
        formField
        && formField.current_index
        && !empty(formField.current_index)
      ) ? Number(formField.current_index) : 0;
      if(currentIndex===0){
        key = 'primary'
      }else{
        key = currentIndex - 1;
      }
      if(this.isFormConstraintSelectFieldOpened[key]) {
        this.isFormConstraintSelectAndRadioFieldsChanged[key] = true;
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
          return this.checkAndBuildFormFieldsConstraintsControlFieldsForm(currentIndex===0?false:currentIndex-1);
        }
      }
    });
    
    this.eventEmitterService.on('select-field-opened', ({ event, formField }: { event: MatSelectChange, formField: FormFieldType }) => {
      let key: number | string = "";
      
      const currentIndex = (
        formField
        && formField.current_index
        && !empty(formField.current_index)
      ) ? Number(formField.current_index) : 0;
      if(currentIndex===0){
        key = 'primary'
      }else{
        key = currentIndex - 1;
      }
      this.isFormConstraintSelectFieldOpened[key] = true;
    });
  }
  
  checkAndBuildFormFieldsConstraintsControlFieldsForm(currentIndex: number | boolean, is_initial_load: boolean = false) {
    const allFieldsData: FormConstraintWaiverInfoAllFieldsDataType = {
      allWaiverPersonalInfoFields: [],
      allWaiverGuestInfoFields: [],
      allWaiverGuardianInfoNoFields: [],
    }
    
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['waiver personal information'])) {
      allFieldsData.allWaiverPersonalInfoFields = this.originalGroupedFields['waiver personal information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['waiver guest information'])) {
      allFieldsData.allWaiverGuestInfoFields = this.originalGroupedFields['waiver guest information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['waiver guardian information'])) {
      allFieldsData.allWaiverGuardianInfoNoFields = this.originalGroupedFields['waiver guardian information'];
    }
    
    if (!empty(this.form_fields_constraints)) {
      let updatedGuardianField = false;
      let postData: AttendeeType = {} as AttendeeType;
      if(isBoolean(currentIndex) && currentIndex === false) {
        postData = this.attendeeForm.value;
      }else{
        postData = this.attendeeForm?.value?.guests[currentIndex as number];
      }
      this.form_fields_constraints.forEach((formFieldsConstraintControlField) => {
        
        if(isBoolean(currentIndex) && currentIndex === false) {
          
          let parentSectionHasConstraintField = (
            allFieldsData.allWaiverPersonalInfoFields
            && isArray(allFieldsData.allWaiverPersonalInfoFields)
            && !empty(allFieldsData.allWaiverPersonalInfoFields)
          ) ? allFieldsData.allWaiverPersonalInfoFields.find((formField) => (
            (
              formField
              && formField.machine_name
              && formField.machine_name === formFieldsConstraintControlField.field
            )
          )) : null;
          if (
            parentSectionHasConstraintField
            && parentSectionHasConstraintField.machine_name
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
                  && visibilityConstraint.value === postData
                    [formFieldsConstraintControlField.field]
                );
                
                allFieldsData.allWaiverPersonalInfoFields = this.formFieldsFilterHandler(allFieldsData.allWaiverPersonalInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue, currentIndex, is_initial_load);
               
              }
              
            })
          }
           parentSectionHasConstraintField = (
            allFieldsData.allWaiverGuardianInfoNoFields
            && isArray(allFieldsData.allWaiverGuardianInfoNoFields)
            && !empty(allFieldsData.allWaiverGuardianInfoNoFields)
          ) ? allFieldsData.allWaiverGuardianInfoNoFields.find((formField) => (
            (
              formField
              && formField.machine_name
              && formField.machine_name === formFieldsConstraintControlField.field
            )
          )) : null;
          if (
            parentSectionHasConstraintField
            && parentSectionHasConstraintField.machine_name
            && !empty(formFieldsConstraintControlField.field)
            && isString(formFieldsConstraintControlField.field)
            && !empty(formFieldsConstraintControlField.visibility_constraints)
            && isArray(formFieldsConstraintControlField.visibility_constraints)
          ) {
            updatedGuardianField =true;
            formFieldsConstraintControlField.visibility_constraints.forEach((visibilityConstraint) => {
              if (
                Object.prototype.hasOwnProperty.call(visibilityConstraint, 'value')
                && !empty(visibilityConstraint.fields)
                && isArray(visibilityConstraint.fields)
              ) {
                
                const postDataMatchesConstraintFieldValue = (
                  !empty(postData)
                  && Object.prototype.hasOwnProperty.call(postData, formFieldsConstraintControlField.field)
                  && visibilityConstraint.value === postData
                    [formFieldsConstraintControlField.field]
                );
                
                allFieldsData.allWaiverGuardianInfoNoFields = this.formFieldsFilterHandler(allFieldsData.allWaiverGuardianInfoNoFields, visibilityConstraint, postDataMatchesConstraintFieldValue,currentIndex, is_initial_load);
               
              }
              
            })
          }
        }
        
        if(isNumber(currentIndex) && Number(currentIndex) >=0) {
          
          const parentSectionHasConstraintField = (
            allFieldsData.allWaiverGuestInfoFields
            && isArray(allFieldsData.allWaiverGuestInfoFields)
            && !empty(allFieldsData.allWaiverGuestInfoFields)
          ) ? allFieldsData.allWaiverGuestInfoFields.find((formField) => (
            (
              formField
              && formField.machine_name
              && formField.machine_name === formFieldsConstraintControlField.field
            )
          )) : null;
          if (
            parentSectionHasConstraintField
            && parentSectionHasConstraintField.machine_name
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
                
                allFieldsData.allWaiverGuestInfoFields = this.formFieldsFilterHandler(allFieldsData.allWaiverGuestInfoFields, visibilityConstraint, postDataMatchesConstraintFieldValue,currentIndex, is_initial_load);
                allFieldsData.allWaiverGuardianInfoNoFields = this.formFieldsFilterHandler(allFieldsData.allWaiverGuardianInfoNoFields, visibilityConstraint, postDataMatchesConstraintFieldValue,currentIndex, is_initial_load);
                
              }
            })
          }
        }
      });
      
      if(isBoolean(currentIndex) && currentIndex === false) {
        if (
          !empty(this.groupedFields)
          && Object.prototype.hasOwnProperty.call(this.groupedFields, 'waiver personal information')
        ) {
          this.groupedFields['waiver personal information'] = allFieldsData.allWaiverPersonalInfoFields;
        }
        if(updatedGuardianField){
          if (
            !empty(this.groupedFields)
            && Object.prototype.hasOwnProperty.call(this.groupedFields, 'waiver guardian information')
          ) {
            this.groupedFields['waiver guardian information'] = allFieldsData.allWaiverGuardianInfoNoFields;
          }
        }
      }
      if(typeof currentIndex === 'number' && Number(currentIndex) >=0) {
        if (!empty(this.groupedFields['guests']) && !empty(this.groupedFields['guests'][currentIndex]) && Object.prototype.hasOwnProperty.call(this.groupedFields['guests'][currentIndex], 'waiver guest information')) {
          this.groupedFields['guests'][currentIndex]['waiver guest information'] = allFieldsData.allWaiverGuestInfoFields;
        }
        if (!empty(this.groupedFields['guests']) && !empty(this.groupedFields['guests'][currentIndex]) && Object.prototype.hasOwnProperty.call(this.groupedFields['guests'][currentIndex], 'waiver guardian information')) {
          this.groupedFields['guests'][currentIndex]['waiver guardian information'] = allFieldsData.allWaiverGuardianInfoNoFields;
          this.groupedFields['waiver guardian information'] = this.groupedFields['guests'][currentIndex]['waiver guardian information'];
          
          // if empty, check if any of the guest has waiver guardian information and set it to the general guardian fields
          if (this.attendee_guests.length > 0) {
            this.showOver18NotesSection = false;
            this.attendee_guests.forEach((data, index) => {
              const innerPostData = this.attendeeForm?.value?.guests[index as number];
              if (
                !empty(innerPostData)
                && this.over_the_age_of_18_control_field
                && !empty(this.over_the_age_of_18_control_field.machine_name)
                && !empty(innerPostData[this.over_the_age_of_18_control_field.machine_name])
                && strtolower(trim(String(innerPostData[this.over_the_age_of_18_control_field.machine_name]))) === 'yes'
              ) {
                this.showOver18NotesSection = true;
              }
              if (empty(this.groupedFields['waiver guardian information'])) {
                if (index !== currentIndex) {
                  if (!empty(this.groupedFields['guests'][index]) && !empty(this.groupedFields['guests'][index]['waiver guardian information'])) {
                    this.groupedFields['waiver guardian information'] = this.groupedFields['guests'][index]['waiver guardian information'];
                  }
                }
              }
            });
          }
          if(
            this.parent_guardian_initial_field
            && this.parent_guardian_initial_field.machine_name
            && !empty(this.parent_guardian_initial_field.machine_name)
          ) {
            if (
              empty(this.groupedFields['waiver guardian information'])
            ) {
              const findMatchingField = this.groupedFields['waiver personal information'].find((formField) => (
                (
                  formField
                  && formField.machine_name
                  && this.parent_guardian_initial_field
                  && this.parent_guardian_initial_field.machine_name
                  && this.parent_guardian_initial_field.machine_name === formField.machine_name
                )
              ))
              if (!(findMatchingField && !empty(findMatchingField))) {
                this.groupedFields['waiver personal information'].push(this.parent_guardian_initial_field)
              }
            } else if (
              !empty(this.groupedFields['waiver guardian information'])
              && !empty(this.groupedFields['waiver personal information'])
            ) {
              const findMatchingField = this.groupedFields['waiver guardian information'].find((formField) => (
                (
                  formField
                  && formField.machine_name
                  && this.parent_guardian_initial_field
                  && this.parent_guardian_initial_field.machine_name
                  && this.parent_guardian_initial_field.machine_name === formField.machine_name
                )
              ))
              if (findMatchingField && !empty(findMatchingField)) {
                this.groupedFields['waiver personal information'] = this.groupedFields['waiver personal information'].filter((formField) => (
                  !(
                    formField
                    && formField.machine_name
                    && this.parent_guardian_initial_field
                    && this.parent_guardian_initial_field.machine_name
                    && this.parent_guardian_initial_field.machine_name === formField.machine_name
                  )
                ))
              }
            }
          }
        }
      }
      if(!this.isMainAttendee) {
        if (
          this.parent_guardian_initial_field
          && this.parent_guardian_initial_field.machine_name
          && !empty(this.parent_guardian_initial_field.machine_name)
        ) {
          const findMatchingField = this.groupedFields['waiver personal information'].find((formField) => (
            (
              formField
              && formField.machine_name
              && this.parent_guardian_initial_field
              && this.parent_guardian_initial_field.machine_name
              && this.parent_guardian_initial_field.machine_name === formField.machine_name
            )
          ))
          if (!(findMatchingField && !empty(findMatchingField))) {
            this.groupedFields['waiver personal information'].push(this.parent_guardian_initial_field)
          }
          
        }
      }
      
      // Do this to make sure templates is always updated/reloaded for fields changes
      this.groupedFields = JSON.parse(JSON.stringify(this.groupedFields))
      
      this.buildOtherTemplateFormFields();
    }
    let key: string | number = currentIndex as number;
    if(isBoolean(currentIndex) && currentIndex === false) {
      key = 'primary';
    }
    this.isFormConstraintSelectFieldOpened[key] = false;
    this.isFormConstraintSelectAndRadioFieldsChanged[key] = false;
    
  }
  
  formFieldsFilterHandler = (
    formFields: FormFieldType[],
    visibilityConstraint: FormFieldVisibilityConstraintType,
    postDataMatchesConstraintFieldValueParam: boolean = false,
    currentIndex: number | boolean,
    is_initial_load: boolean = false,
  ) : FormFieldType[]=> {
    let key: string | number = currentIndex as number;
   
    let postData: AttendeeType = {} as AttendeeType;
    let currentIndexFormControls: AbstractControl<any,any> | null;
    if(isBoolean(currentIndex) && currentIndex === false) {
      currentIndexFormControls = this.attendeeForm;
      postData = this.attendeeForm.value;
    }else{
      postData = this.attendeeForm?.value?.guests[currentIndex as number];
      currentIndexFormControls = (this.guests.controls[currentIndex as number]?this.guests.controls[currentIndex as number]:null);
    }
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
              if (currentIndexFormControls && !is_initial_load && Object.prototype.hasOwnProperty.call((currentIndexFormControls  as FormGroup).controls, formFieldItem.machine_name)) {
                currentIndexFormControls.get(formFieldItem.machine_name)?.reset();
              }
              if(this.isFormConstraintSelectAndRadioFieldsChanged) {
                this.isFormConstraintSelectAndRadioFieldsChanged[key] = false;
                this.checkAndBuildFormFieldsConstraintsControlFieldsForm(isBoolean(currentIndex) && currentIndex === false ? true : this.attendeeForm.value.guests[currentIndex as number]);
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
  
  async showSubmitConfirmation() {
    const modalComponent = this.modalService.open(SubmitWaiverResponseModalComponent, {
      animation: true,
      centered: false,
      backdrop: 'static',
      keyboard: false,
      modalDialogClass: 'custom-modal'
    });
    modalComponent.result.then(async (result) => {
      if (!empty(result) && isObject(result) && result.action == 'submit') {
        await this.submitWaiverForm()
      }
    }).catch((error) => {
      this.eventEmitterService.emit({
        name: "display-errors",
        value: { errors: {error}}
      })
    });
  }


  async handleWaiverFormSubmission(
    formAction: FormSubmissionActionType = FormSubmissionActionType.submit,
  ) {
    const returnedPostData = this.attendeeForm!.getRawValue();
    const guests = returnedPostData.guests as Array<AttendeeType>;
    if (
      !empty(guests)
      && isArray(guests) && guests.length > 0
      && this.over_the_age_of_18_control_field
      && !empty(this.over_the_age_of_18_control_field.machine_name)
    ) {
        const over_18_has_answered_yes = guests.some(guest => (
          this.over_the_age_of_18_control_field
          && Object.prototype.hasOwnProperty.call(guest, this.over_the_age_of_18_control_field.machine_name)
          && isString(guest[this.over_the_age_of_18_control_field.machine_name])
          && strtolower(trim(guest[this.over_the_age_of_18_control_field.machine_name])) === 'yes'
        ));
        if (over_18_has_answered_yes) {
          await this.showSubmitConfirmation();
        } else {
          await this.submitWaiverForm();
        }
    } else {
      await this.submitWaiverForm();
    }
  }

  goToActivities() {
    this.router.navigate(['/registration/activities'])
  }

  async submitWaiverForm() {
    this.postErrors = {};
    const returnedPostData = this.attendeeForm!.getRawValue();
    const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
    let main_attendee_id = !empty(authSessionUser) && isObject(authSessionUser) ? authSessionUser['main_attendee_id']: '';
    const logged_in_attendee_id = !empty(authSessionUser) && isObject(authSessionUser) ? authSessionUser['logged_in_attendee_id']: '';
    const parent_guardian_name = !empty(returnedPostData.parent_guardian_name)?returnedPostData.parent_guardian_name:'';
    const main_attendee_email = this.attendee['email'] || '';
    const guests = returnedPostData.guests as Array<AttendeeType>;
    const newGuests = guests.map((guest: AttendeeType) => {
      const newGuest = {...guest}
      if (!empty(newGuest) && isObject(newGuest)) {
        delete newGuest['index'];
        if (
          this.over_the_age_of_18_control_field
          && this.over_the_age_of_18_control_field.machine_name
          && newGuest[this.over_the_age_of_18_control_field.machine_name]
          && isString(newGuest[this.over_the_age_of_18_control_field.machine_name])
          && strtolower(trim(newGuest[this.over_the_age_of_18_control_field.machine_name])) === 'no'
        ) {
          newGuest['parent_guardian_name'] = parent_guardian_name;
          if(this.parent_guardian_initial_field && this.parent_guardian_initial_field.machine_name){
            const parent_guardian_initials = !empty(returnedPostData[this.parent_guardian_initial_field.machine_name])?returnedPostData[this.parent_guardian_initial_field.machine_name]:'';
            newGuest[this.parent_guardian_initial_field.machine_name] = parent_guardian_initials;
          }else{
            newGuest['parent_guardian_initial'] = !empty(returnedPostData.parent_guardian_initial)?returnedPostData.parent_guardian_initial:'';
            newGuest['parent_guardian_initials'] = !empty(returnedPostData.parent_guardian_initials)?returnedPostData.parent_guardian_initials:'';
            newGuest['initial'] = !empty(returnedPostData.initial)?returnedPostData.initial:'';
          }
        }
      }
      return newGuest
    })
    if(empty(main_attendee_id)){
      const is_guest_login = (
        !empty(authSessionUser)
        && isObject(authSessionUser)
        && !empty(authSessionUser['guest_login'])
        && isString(authSessionUser['guest_login'])
        && strtolower(trim(authSessionUser['guest_login']))==='yes'
      );
      if((is_guest_login || !this.isMainAttendee) && !empty(logged_in_attendee_id)){
        main_attendee_id = logged_in_attendee_id;
      }
    }
    returnedPostData['guests'] = newGuests;
    returnedPostData['main_attendee_id'] = main_attendee_id;
    returnedPostData['email'] = main_attendee_email;
    this.processRegistrationFormSubmission(returnedPostData)
    .subscribe(
      this.processRegistrationSubscriptionHandler(returnedPostData)
    );
  }

  processRegistrationSubscriptionHandler(returnedPostData: DynamicObjectType): Partial<Observer<any>> {
    return {
      next: (response: any) => {
        this.eventEmitterService.emit({
          name: "crop-images",
          value: {}
        })
        if (response && response.success) {
          const main_attendee_already_registered = response.data['main_attendee_already_registered'];
          if (response.already_signed_waiver) {
            const modalRef: NgbModalRef = this.modalService.open(AlreadySignedWaiverModalComponent, {
              animation: true,
              centered: false,
              backdrop: 'static',
              keyboard: false,
              modalDialogClass: 'custom-modal',
            })
            modalRef.componentInstance.redirectUrl = '/'
            modalRef.result.then((redirect_url) => {
                if (redirect_url) {
                  return this.router.navigateByUrl(redirect_url);
                }
                return this.router.navigate(['/']);
            })
          } else {
            const modalRef: NgbModalRef = this.modalService.open(WaiverSubmittedModalComponent, {
              animation: true,
              centered: false,
              backdrop: 'static',
              keyboard: false,
              modalDialogClass: 'custom-modal',
            })
            if (!empty(main_attendee_already_registered) && isBoolean(main_attendee_already_registered) && main_attendee_already_registered === true) {
              if (
                this.attendee
                && !empty(this.attendee)
                && isObject(this.attendee)
                && !empty(this.attendee['registration_status'])
              ){ 
                this.attendee['registration_status'] = RegistrationStatusTypes.STATUS_REGISTERED
              }
            } else {
              if (
                this.attendee
                && !empty(this.attendee)
                && isObject(this.attendee)
                && !empty(this.attendee['registration_status'])
              ){ 
                this.attendee['registration_status'] = RegistrationStatusTypes.STATUS_IN_PROGRESS
              }
            }
            modalRef.result.then(() => {
              if(!this.isMainAttendee){
                return this.router.navigate(['/']);
              }else {
                if (
                  this.attendee
                  && !empty(this.attendee)
                  && isObject(this.attendee)
                  && !empty(this.attendee['registration_status'])
                  && strtoupper(this.attendee['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
                ) {
                  const modalRef: NgbModalRef = this.modalService.open(RegistrationUpdatedModalComponent, {
                    animation: true,
                    centered: false,
                    backdrop: 'static',
                    keyboard: false,
                    modalDialogClass: 'custom-modal',
                  });
                  modalRef.componentInstance.attendee_data = this.attendee;
                  modalRef.result.then((result) => {
                    return this.router.navigate(['/']);
                  });
                } else {
                  const confirmationModalRef: NgbModalRef = this.modalService.open(RegistrationConfirmedModalComponent, {
                    animation: true,
                    centered: false,
                    backdrop: 'static',
                    keyboard: false,
                    modalDialogClass: 'custom-modal',
                  })
                  confirmationModalRef.componentInstance.attendee_data = this.attendee
                  confirmationModalRef.result.then(() => {
                    return this.router.navigate(['/']);
                  });
                }
                return false;
              }
            });
          }
        } else {
          this.toastrService.error(`We could not complete your registration at the moment. Please try again`)
        }

      },
      error: ({ error }) => {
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
        const returnedErrors = this.collapseObjectOfObjectIntoSingleObject(postErrors);
        if (postErrors) {
          this.postErrors = postErrors;
          this.eventEmitterService.emit({
            name: "display-errors",
            value: { errors: returnedErrors, metaData: { postData: returnedPostData, errors: returnedErrors }, originalModalRef: null, activeModal: null }
          })
        }

      }
    }
  }

  collapseObjectOfObjectIntoSingleObject(data: DynamicObjectType): DynamicObjectType {
    if (!empty(data) && isObject(data)) {
      let newObject = {} as any;
      Object.keys(data).forEach((key) => {
        if (!empty(data[key]) && isObject(data[key])) {
          newObject[key] = this.collapseObjectOfObjectIntoSingleObject(data[key])
        } else if (!empty(data[key]) && isString(data[key])) {
          newObject = {...newObject, [key]: data[key]}
        }
      })
      return newObject
    } else if (!empty(data) && isString(data)) {
      return {
        error: data
      }
    }
    return {}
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
        }  else {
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

  async fetchAttendee() {
    let main_attendee_id = '';
    const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
    if (!empty(authSessionUser)) {
      if (
        isObject(authSessionUser)
        && !empty(authSessionUser['main_attendee_id'])
        && isString(authSessionUser['main_attendee_id'])
      ) {
        main_attendee_id = authSessionUser['main_attendee_id']
      }
    }
    // return this.waiverService.getAttendeeById(main_attendee_id).subscribe({
      this.waiverService.waiver_attendee.subscribe({
      next: async (response) => {
        const timeNow = moment().format('MM/DD/YYYY, h:mm:ss a');
        if(!empty(response)) {
          const attendee = response;
          this.attendee = attendee;
          if (!empty(attendee) &&empty(attendee['invitation_id'])) {
            this.isMainAttendee = true;
          }
          this.buildTemplateFromPromise();
          
          this.guestRegistrationEnabled = await this.appPagesAccessService.getGuestRegistrationEnabled(attendee);

          if (!empty(attendee)) {
            const initials = `${(!empty(this.attendee.first_name) ? this.attendee.first_name.charAt(0) : '')}${(!empty(this.attendee.last_name) ? this.attendee.last_name.charAt(0) : '')}`;
            const parent_name = `${(!empty(this.attendee.first_name) ? this.attendee.first_name : '')} ${(!empty(this.attendee.last_name) ? this.attendee.last_name : '')}`;
            if (this.parent_guardian_initial_field && !empty(this.parent_guardian_initial_field.machine_name)) {
              this.attendeeForm!.get(this.parent_guardian_initial_field.machine_name)?.setValue(initials);
            }else{
              this.attendeeForm!.get('initial')?.setValue(initials);
              this.attendeeForm!.get('parent_guardian_initial')?.setValue(initials);
            }
            setTimeout(() => {
              this.attendeeForm!.get('parent_guardian_name')?.setValue(parent_name);
              this.attendeeForm!.get('waiver_response_date')?.setValue(timeNow);
            }, 1000);
            
            if (empty(attendee['invitation_id'])) {
              this.isMainAttendee = true;
              if (
                attendee.guest_attendees_data
                && attendee.guest_attendees_data.length > 0
              ) {
                const guests = attendee.guest_attendees_data;
                this.attendee_guests = guests
                this.buildFormControls();
              }
            } else {
              this.isMainAttendee = false;
            }
          }
        }
      },
      error: ({ error }) => {
        const timeNow = moment().format('MM/DD/YYYY, h:mm:ss a');
        setTimeout(() => {
          this.attendeeForm!.get('waiver_response_date')?.setValue(timeNow);
        }, 1000);
      }
    })
  }

  buildFormControls(): void {
    this.formControlFields$.subscribe({
      next: (formControlFields: any) => {
        this.attendeeForm = this.fb.group({ ...formControlFields });
        this.attendeeForm.addControl('guests', this.fb.array([]));
        const timeNow = moment().format('MM/DD/YYYY, h:mm:ss a');
        if (this.guestRegistrationEnabled && !empty(this.attendee_guests) && isArray(this.attendee_guests)) {
          this.guests?.clear();
          this.guestControls$.subscribe((guestControls) => {
            this.guestcontrols = guestControls;
            this.attendee_guests.forEach((guest, index) => {
              if (!empty(this.guestcontrols)) {
                Object.keys(this.guestcontrols).forEach((key) => {
                  this.guestcontrols[key] = '';
                  if (guest && !empty(guest[key])) {
                    this.guestcontrols[key] = guest[key];
                  }
                })
                this.guestcontrols['index'] = index;
                this.guestcontrols['user_hash'] = !empty(guest['unique_hash']) ? guest['unique_hash'] : '';
                this.guestcontrols['waiver_response_date'] = timeNow;
                const controlToAdd = this.fb.group(this.guestcontrols);
                this.guests?.push(controlToAdd);
              }
            })
          })
        }
      }
    })
  }

  processRegistrationFormSubmission(returnedPostData: DynamicObjectType) {
    if (returnedPostData && isObject(returnedPostData)) {
      this.overlaySpinnerService.displaySpinnerMessage('Please wait, we are processing your registration.');
      this.httpRequestService.setHttpHeaders(null, true)
      return this.httpRequestService.post('/waiver-release', returnedPostData)
    }
    return throwError(() => ({ error: `We could not complete your registration at the moment. Please make sure to provide all information to continue`, displayError: true }))
  }

  async buildTemplateData(): Promise<buildFormFieldsReturnType> {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;
    this.current_event = await this.baseService.currentEvent();
    this.current_event_metadata = this.current_event.metadata || {};
    this.form_fields_constraints = (
      !empty(this.current_event_metadata)
      && !empty(this.current_event_metadata['form_fields_constraints'])
      && isArray(this.current_event_metadata['form_fields_constraints'])
    )?this.current_event_metadata['form_fields_constraints']:[{}];
    let $main_attendee_fields: Array<AttendeeFieldType> = [];
    let buildFormFieldsReturnData: buildFormFieldsReturnType = {} as buildFormFieldsReturnType;

    if (
      !empty(this.selected_page_template_data)
    ) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      const content_styles = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['content_styles']) ? this.selected_page_template_data['content_styles'] : {};
      this.$content_styles = content_styles;
      if (
        isString(this.selected_page_template_data['template_body'])
        && !empty(trim(this.selected_page_template_data['template_body']))
      ) {
        this.templateBody = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['template_body']))
      }

      if (
        isString(this.selected_page_template_data['waiver_heading_text'])
        && !empty(trim(this.selected_page_template_data['waiver_heading_text']))
      ) {
        this.waiver_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['waiver_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['waiver_sub_text'])
        && !empty(trim(this.selected_page_template_data['waiver_sub_text']))
      ) {
        this.waiver_sub_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['waiver_sub_text']))
      }
      if (
        isString(this.selected_page_template_data['agree_accept_text'])
        && !empty(trim(this.selected_page_template_data['agree_accept_text']))
      ) {
        this.agree_accept_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['agree_accept_text']))
      }
      if (
        isString(this.selected_page_template_data['reminder_heading_text'])
        && !empty(trim(this.selected_page_template_data['reminder_heading_text']))
      ) {
        this.reminder_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['reminder_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['reminder_text'])
        && !empty(trim(this.selected_page_template_data['reminder_text']))
      ) {
        this.reminder_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['reminder_text']))
      }
      if (
        isString(this.selected_page_template_data['under_18_heading_text'])
        && !empty(trim(this.selected_page_template_data['under_18_heading_text']))
      ) {
        this.under_18_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['under_18_heading_text']))
      }
      if (
        isString(this.selected_page_template_data['under_18_text'])
        && !empty(trim(this.selected_page_template_data['under_18_text']))
      ) {
        this.under_18_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['under_18_text']))
      }
      if (
        isString(this.selected_page_template_data['rules_and_regulation_header'])
        && !empty(trim(this.selected_page_template_data['rules_and_regulation_header']))
      ) {
        this.rules_and_regulation_header = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['rules_and_regulation_header']))
      }
      if (
        isString(this.selected_page_template_data['page_bottom_text'])
        && !empty(trim(this.selected_page_template_data['page_bottom_text']))
      ) {
        this.page_bottom_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['page_bottom_text']))
      }
      if (
        isString(this.selected_page_template_data['required_text'])
        && !empty(trim(this.selected_page_template_data['required_text']))
      ) {
        this.required_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['required_text']))
      }

      // waiver heading content switching start
      if (!empty(this.selected_page_template_data['waiver_title_media_group_type_field'])) {
        this.waiver_title_group_content_type = this.selected_page_template_data['waiver_title_media_group_type_field'];
      }

      if (!empty(this.selected_page_template_data['waiver_title_content_switch_image'])) {
        this.waiver_title_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['waiver_title_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['waiver_title_content_switch_video'])) {
        this.waiver_title_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['waiver_title_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['waiver_title_content_switch_carousel_items']) && !empty(this.selected_page_template_data['waiver_title_content_switch_carousel_items']))) {
        const waiver_title_content_switch_carousel_items = this.selected_page_template_data['waiver_title_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(waiver_title_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.waiver_title_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.waiver_title_content_switch_carousel_items) && this.waiver_title_content_switch_carousel_items.length > 1) {
          this.waiverTitleCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }
      // waiver heading content switching end

      // waiver description content switching start
      if (!empty(this.selected_page_template_data['waiver_description_media_group_type_field'])) {
        this.waiver_description_group_content_type = this.selected_page_template_data['waiver_description_media_group_type_field'];
      }

      if (!empty(this.selected_page_template_data['waiver_description_content_switch_image'])) {
        this.waiver_description_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['waiver_description_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['waiver_description_content_switch_video'])) {
        this.waiver_description_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['waiver_description_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['waiver_description_content_switch_carousel_items']) && !empty(this.selected_page_template_data['waiver_description_content_switch_carousel_items']))) {
        const waiver_description_content_switch_carousel_items = this.selected_page_template_data['waiver_description_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(waiver_description_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.waiver_description_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.waiver_description_content_switch_carousel_items) && this.waiver_description_content_switch_carousel_items.length > 1) {
          this.waiverDescriptionCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }
      // waiver description content switching end


      // accept info content switching start
      if (!empty(this.selected_page_template_data['accept_info_media_group_type_field'])) {
        this.accept_info_group_content_type = this.selected_page_template_data['accept_info_media_group_type_field'];
      }

      if (!empty(this.selected_page_template_data['accept_info_content_switch_image'])) {
        this.accept_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['accept_info_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['accept_info_content_switch_video'])) {
        this.accept_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['accept_info_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['waiver_accept_info_content_switch_carousel_items']) && !empty(this.selected_page_template_data['waiver_accept_info_content_switch_carousel_items']))) {
        const waiver_accept_info_content_switch_carousel_items = this.selected_page_template_data['waiver_accept_info_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(waiver_accept_info_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.waiver_accept_info_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.waiver_accept_info_content_switch_carousel_items) && this.waiver_accept_info_content_switch_carousel_items.length > 1) {
          this.waiverAcceptInfoCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }
      // accept info content switching end

      // waiver reminder text heading content switching start
      if (!empty(this.selected_page_template_data['waiver_reminder_text_heading_media_group_type_field'])) {
        this.waiver_reminder_text_heading_media_group_type_field = this.selected_page_template_data['waiver_reminder_text_heading_media_group_type_field'];
      }

      if (!empty(this.selected_page_template_data['waiver_reminder_text_heading_content_switch_image'])) {
        this.waiver_reminder_text_heading_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['waiver_reminder_text_heading_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['waiver_reminder_text_heading_content_switch_video'])) {
        this.waiver_reminder_text_heading_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['waiver_reminder_text_heading_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['waiver_reminder_text_heading_content_switch_carousel_items']) && !empty(this.selected_page_template_data['waiver_reminder_text_heading_content_switch_carousel_items']))) {
        const waiver_reminder_text_heading_content_switch_carousel_items = this.selected_page_template_data['waiver_reminder_text_heading_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(waiver_reminder_text_heading_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.waiver_reminder_text_heading_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.waiver_reminder_text_heading_content_switch_carousel_items) && this.waiver_reminder_text_heading_content_switch_carousel_items.length > 1) {
          this.waiverReminderTextHeadingCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }
      // waiver reminder text heading content switching end

      // waiver reminder text content switching start
      if (!empty(this.selected_page_template_data['waiver_reminder_text_media_group_type_field'])) {
        this.waiver_reminder_text_media_group_type_field = this.selected_page_template_data['waiver_reminder_text_media_group_type_field'];
      }

      if (!empty(this.selected_page_template_data['waiver_reminder_text_content_switch_image'])) {
        this.waiver_reminder_text_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['waiver_reminder_text_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['waiver_reminder_text_content_switch_video'])) {
        this.waiver_reminder_text_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['waiver_reminder_text_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['waiver_reminder_text_content_switch_carousel_items']) && !empty(this.selected_page_template_data['waiver_reminder_text_content_switch_carousel_items']))) {
        const waiver_reminder_text_content_switch_carousel_items = this.selected_page_template_data['waiver_reminder_text_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(waiver_reminder_text_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.waiver_reminder_text_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.waiver_reminder_text_content_switch_carousel_items) && this.waiver_reminder_text_content_switch_carousel_items.length > 1) {
          this.waiverReminderTextCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }
      // waiver reminder text content switching end

      // waiver under 18 text content switching start
      if (!empty(this.selected_page_template_data['waiver_under_18_heading_media_group_type_field'])) {
        this.waiver_under_18_heading_media_group_type_field = this.selected_page_template_data['waiver_under_18_heading_media_group_type_field'];
      }

      if (!empty(this.selected_page_template_data['waiver_under_18_heading_content_switch_image'])) {
        this.waiver_under_18_heading_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['waiver_under_18_heading_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['waiver_under_18_heading_content_switch_video'])) {
        this.waiver_under_18_heading_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['waiver_under_18_heading_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['waiver_under_18_heading_content_switch_carousel_items']) && !empty(this.selected_page_template_data['waiver_under_18_heading_content_switch_carousel_items']))) {
        const waiver_under_18_heading_content_switch_carousel_items = this.selected_page_template_data['waiver_under_18_heading_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(waiver_under_18_heading_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.waiver_under_18_heading_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.waiver_under_18_heading_content_switch_carousel_items) && this.waiver_under_18_heading_content_switch_carousel_items.length > 1) {
          this.waiverUnder18HeadingCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }
      // waiver under 18 text content switching end

      // waiver under 18 content content switching start
      if (!empty(this.selected_page_template_data['waiver_under_18_content_media_group_type_field'])) {
        this.waiver_under_18_content_media_group_type_field = this.selected_page_template_data['waiver_under_18_content_media_group_type_field'];
      }

      if (!empty(this.selected_page_template_data['waiver_under_18_content_switch_image'])) {
        this.waiver_under_18_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['waiver_under_18_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['waiver_under_18_content_switch_video'])) {
        this.waiver_under_18_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['waiver_under_18_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['waiver_under_18_content_switch_carousel_items']) && !empty(this.selected_page_template_data['waiver_under_18_content_switch_carousel_items']))) {
        const waiver_under_18_content_switch_carousel_items = this.selected_page_template_data['waiver_under_18_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(waiver_under_18_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.waiver_under_18_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.waiver_under_18_content_switch_carousel_items) && this.waiver_under_18_content_switch_carousel_items.length > 1) {
          this.waiverUnder18ContentCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }
     
      // waiver under 18 content content switching end


      // rules regulation title content switching start
      if (!empty(this.selected_page_template_data['rules_regulation_title_media_group_type_field'])) {
        this.rules_regulation_title_group_content_type = this.selected_page_template_data['rules_regulation_title_media_group_type_field'];
      }

      if (!empty(this.selected_page_template_data['rules_regulation_title_image_content_container'])) {
        this.rules_regulation_title_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['rules_regulation_title_image_content_container']);
      }

      if (!empty(this.selected_page_template_data['rules_regulation_title_content_switch_video'])) {
        this.rules_regulation_title_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['rules_regulation_title_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['waiver_rules_regulation_title_content_switch_carousel_items']) && !empty(this.selected_page_template_data['waiver_rules_regulation_title_content_switch_carousel_items']))) {
        const waiver_rules_regulation_title_content_switch_carousel_items = this.selected_page_template_data['waiver_rules_regulation_title_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(waiver_rules_regulation_title_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.waiver_rules_regulation_title_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.waiver_rules_regulation_title_content_switch_carousel_items) && this.waiver_rules_regulation_title_content_switch_carousel_items.length > 1) {
          this.rulesRegulationTitleContentCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }
      // rules regulation title content switching end


      // rules regulation description content switching start
      if (!empty(this.selected_page_template_data['rules_regulation_description_media_group_type_field'])) {
        this.rules_regulation_description_group_content_type = this.selected_page_template_data['rules_regulation_description_media_group_type_field'];
      }

      if (!empty(this.selected_page_template_data['rules_regulation_description_content_switch_image'])) {
        this.rules_regulation_description_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['rules_regulation_description_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['rules_regulation_description_content_switch_video'])) {
        this.rules_regulation_description_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['rules_regulation_description_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['waiver_rules_regulation_description_content_switch_carousel_items']) && !empty(this.selected_page_template_data['waiver_rules_regulation_description_content_switch_carousel_items']))) {
        const waiver_rules_regulation_description_content_switch_carousel_items = this.selected_page_template_data['waiver_rules_regulation_description_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(waiver_rules_regulation_description_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.waiver_rules_regulation_description_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.waiver_rules_regulation_description_content_switch_carousel_items) && this.waiver_rules_regulation_description_content_switch_carousel_items.length > 1) {
          this.rulesRegulationDescriptionContentCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG}
        }
      }
      // rules regulation description content switching end


      let attendee_fields: Array<AttendeeFieldType> = (this.current_event && this.current_event.attendee_fields) ? this.current_event.attendee_fields : [];
      let $sorted_attendee_fields: AttendeeFieldType[] = this.sortEventAttendeeFields(attendee_fields, 'idx_frontend');

      //fetch existing attendee
      const existing_attendee: AttendeeType = {} as AttendeeType;
      const current_session_user: AttendeeType = {} as AttendeeType;

      if (!empty($sorted_attendee_fields)) {
        let event_url_host = this.baseService.urlHostname;
        for (const $field of $sorted_attendee_fields) {
          const index = $sorted_attendee_fields.indexOf($field);
          if (!empty($field)) {
            if (!empty($field['include_in_frontend']) && isString($field['include_in_frontend']) && strtolower(trim($field['include_in_frontend'])) === 'yes') {
              
              $main_attendee_fields.push($field);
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
            }
          }
        }
      }
      let form_fields: AttendeeFieldType[] = [];
        $main_attendee_fields.filter((field) => (
          (
            field['section'] === 'waiver'
            || (
              !empty(field.include_in_waiver_form)
              && isString(field.include_in_waiver_form)
              && strtolower(trim(field.include_in_waiver_form)) === 'yes'
            )
          )
        )).forEach(field => {
          const hasFormGroupField = (
            field['attendee_form_group']
            && isArray(field['attendee_form_group'])
          ) ? (field['attendee_form_group'] as string[]).some((formGroup) => (
            (
              formGroup
              && isString(formGroup)
              && inArray(formGroup, this.guest_waiver_form_sections)
            )
          )) : false;
          if (hasFormGroupField) {
            this.guest_waiver_form_sections.forEach(section => {
              if (
                !empty(field)
                && isObject(field)
                && !empty(field.section)
                && !empty(field.attendee_form_group)
                && isArray(field.attendee_form_group)
                && inArray(section, field.attendee_form_group)
              ) {
                const fieldTemp = JSON.parse(JSON.stringify(field));
                  if (!empty(field['machine_name']) && field['machine_name'] === 'first_name') {
                    fieldTemp['readonly'] = true;
                  }else if (!empty(field['machine_name']) && field['machine_name'] === 'last_name') {
                    fieldTemp['readonly'] = true;
                  } else if (!empty(field['machine_name']) && field['machine_name'] === 'email') {
                    if(section === 'waiver personal information'){
                      fieldTemp['readonly'] = true;
                    }else{
                      fieldTemp['display_name'] = 'Guest Email Address';
                      fieldTemp['readonly'] = true;
                    }
                    this.guestEmailField = fieldTemp;
                  }else if (fieldTemp['machine_name'] === 'waiver_response_date') {
                    fieldTemp['type'] = 'text';
                    fieldTemp['readonly'] = true;
                  }
                
                fieldTemp['new_attendee_form_group'] = section;
                form_fields.push(fieldTemp)
              }
            });
          }else{
            if (!empty(field['machine_name']) && field['machine_name'] === 'email') {
              const fieldTemp = JSON.parse(JSON.stringify(field));
              fieldTemp['display_name'] = 'Guest Email Address';
              fieldTemp['readonly'] = true;
              fieldTemp['new_attendee_form_group'] = 'waiver guest information';
              this.guestEmailField = fieldTemp;
              form_fields.push(fieldTemp)
            } else {
              const fieldTemp = JSON.parse(JSON.stringify(field));
              fieldTemp['new_attendee_form_group'] = 'waiver personal information';
              if (fieldTemp['machine_name'] === 'waiver_response_date') {
                fieldTemp['readonly'] = true;
                fieldTemp['type'] = 'text';
              }
              form_fields.push(fieldTemp)
            }
          }
        })
     
      form_fields = this.sortEventAttendeeFields(form_fields, 'idx_frontend');
      buildFormFieldsReturnData = this.buildAttendeesEventRegistrationFormFields(form_fields);
    }

    if (!empty(this.currentTemplateGlobalStyles)) {
      if (!empty(this.currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = this.currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(this.currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = this.currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(this.currentTemplateGlobalStyles['accent_color_1'])) {
        this.accent_color_1 = this.currentTemplateGlobalStyles['accent_color_1'];
      }
      if (!empty(this.currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = this.currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(this.currentTemplateGlobalStyles['neutral_color_1'])) {
        this.neutral_color_1 = this.currentTemplateGlobalStyles['neutral_color_1'];
      }
      if (!empty(this.currentTemplateGlobalStyles['headline_font'])) {
        this.headline_font = this.currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(this.currentTemplateGlobalStyles['button_font'])) {
        this.button_font = this.currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(this.currentTemplateGlobalStyles['body_font'])) {
        this.body_font = this.currentTemplateGlobalStyles['body_font'];
      }
    }
    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    if (!empty(this.primary_color)) {
      this.required_text_default_styles['color'] = this.primary_color;
    }

    if (empty(this.use_default_fonts) && !empty(this.body_font)) {
      this.required_text_default_styles['font-family'] = this.body_font;
    }

    return buildFormFieldsReturnData;

  }
  
  get guest_waiver_form_sections() {
    return ['waiver personal information', 'waiver guest information', 'waiver guardian information']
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

    $attendee_data = ((this.attendee && isObject(this.attendee)) ? this.attendee : {}) as AttendeeType;
    let $attendee = $attendee_data;
    let has_attendee_type_field = false;
    let formControlFields = {};
    let guestFormControlFields = {};
    let guardianFormControlFields = {};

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
          option_list_items = $form_field_record['options'] as string[];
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
          current_index: !empty(index) ? String(index) : "",
          option_list_items,
          is_required_for_frontend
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
              [$form_field_record['machine_name'] + '_uploaded_image']: ([form_field_default_value]),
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
                [$form_field_record['machine_name']]:[form_field_default_value]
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
            !empty($form_field_record['new_attendee_form_group'])
            && $form_field_record['new_attendee_form_group'].toLowerCase() === 'waiver guest information'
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
                  [$form_field_record['machine_name']] : [form_field_default_value]
                }
              } else {
                guestFormControlFields = {
                  ...guestFormControlFields,
                  [$form_field_record['machine_name']]: [form_field_default_value]
                }
              }
  
            }
          } else if (!empty($form_field_record['new_attendee_form_group'])
          && $form_field_record['new_attendee_form_group'].toLowerCase() === 'waiver guardian information') {
            if (
              !empty($form_field_record['type'])
              && inArray(strtolower(trim($form_field_record['type'])), ["multi_select", "multi_checkbox"])
            ) {
              guardianFormControlFields = {
                ...guardianFormControlFields,
                [$form_field_record['machine_name']]: [form_field_default_value]
              }
            } else {
              if (strtolower($form_field_record['machine_name']).includes("email")) {
                guardianFormControlFields = {
                  ...guardianFormControlFields,
                  [$form_field_record['machine_name']]: [form_field_default_value]
                }
              } else {
                guardianFormControlFields = {
                  ...guardianFormControlFields,
                  [$form_field_record['machine_name']]: [form_field_default_value]
                }
              }
  
            }
          }
        }

      }
    }
    returnData.hasAttendeeTypeField = has_attendee_type_field;
    //setting up reactive form controls for form fields
    this.guestcontrols = {...guestFormControlFields};
    this.formControlFields$.next({...formControlFields, ...guardianFormControlFields});
    this.guestControls$.next(this.guestcontrols);
    return returnData;
  }

  get guests(){
    return this.attendeeForm!.get('guests') as FormArray;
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
  protected readonly FormSubmissionActionType = FormSubmissionActionType;
}
