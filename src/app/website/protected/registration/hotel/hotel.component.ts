import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Observer, throwError, Observable, lastValueFrom, of, forkJoin, map } from 'rxjs';
import { fromPromise } from 'rxjs/internal/observable/innerFrom';
import { BaseService } from '@self-config/services/base.service';
import { ApiService } from 'src/app/services/api.service';
import {
  DynamicObjectType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  AttendeeType,
  ImageFileTypes,
  buildFormFieldsReturnType,
  FileUploadPreSignedUrlType,
  FormFieldType,
  FormSubmissionActionType,
  RegistrationStatusTypes,
  FormFieldConstraint,
  FormConstraintTravelInfoAllFieldsDataType,
  FormFieldVisibilityConstraintType, FormConstraintHotelInfoAllFieldsDataType,
  BASE_CONTENT_SWITCH_CAROUSEL_CONFIG,
  CarouselMedia,
  DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE,
  CONTENT_SWITCH_CAROUSEL_CONFIG
} from '@self-config/types';
import { count, empty, inArray, isArray, isBoolean, isObject, isString, makeRandomString, reindex, str_replace, strtolower, strtoupper, trim, underscore } from '@self-config/utils/auxiliary';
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
import {MatRadioChange} from "@angular/material/radio";
import {MatSelectChange} from "@angular/material/select";
import FormConstraints, {FormConstraintsProps} from "@self-config/interfaces/form-constraints";
import { LayoutService } from 'src/app/services/layout.service';
import { SwiperOptions } from 'swiper/types';

@Component({
  selector: 'app-hotel',
  templateUrl: './hotel.component.html',
  styleUrls: ['./hotel.component.css'],
})
export class HotelComponent implements OnInit, FormConstraints, FormConstraintsProps {
  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  current_event_metadata: DynamicObjectType = {} as DynamicObjectType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  current_page_template_design_settings: DynamicObjectType = {} as DynamicObjectType;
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
  personal_info_text: SafeHtml = '';
  hotel_logo: SafeHtml = '';
  general_hotel_logo: SafeHtml = '';
  hotel_right_text: SafeHtml = '';
  accommodation_text: SafeHtml = '';
  required_text: SafeHtml = '';
  social_heading_text: SafeHtml = '';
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
  attendeeForm: FormGroup = this.fb.group({})
  current_event_title: string = '';
  current_event_city: string = '';
  current_event_state: string = '';
  current_event_start: string = '';
  current_event_end: string = '';
  current_event_address: string = '';

  hasAttendeeTypeField = false;

  mainAttendeeFormFields: Array<FormFieldType> = [];
  mainAttendeeFormFieldsAttendeeData: AttendeeType = {} as AttendeeType;

  protected readonly String = String;

  formData = new FormData();

  uploadFileType: ImageFileTypes = "image/png";

  postErrors: DynamicObjectType = {};
  groupedFields!: { [key: string]: any[]; };
  originalGroupedFields!: { [key: string]: any[]; };
  showAdditionalDatesField = false
  additionalDateControl: FormFieldType = {} as FormFieldType;
  additionalDateControlClass: string = '';
  showRequiredAdditionalDateControlClass = false;
  isMainAttendee = false;
  save_and_complete_enabled: boolean = false;
  has_next_page: boolean = false;
  
  form_fields_constraints: Array<FormFieldConstraint> = [];
  isFormConstraintSelectFieldOpened:boolean = false;
  isFormConstraintSelectAndRadioFieldsChanged:boolean = false;
  use_default_fonts: boolean = true;
  default_heading_text_styles: DynamicObjectType = {};

  hotel_info_header_group_content_type = 'text';
  hotel_info_header_image_content_html: SafeHtml = '';
  hotel_header_content_switch_video: SafeUrl = '';

  hotel_info_group_content_type = 'text';
  hotel_info_group_image_content_html: SafeHtml = '';
  hotel_info_content_switch_video: SafeUrl = '';

  accommodation_text_info_group_content_type = 'text';
  hotel_accomodation_image_content_html: SafeHtml = '';
  hotel_accomodation_text_content_switch_video: SafeUrl = '';

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  hotel_info_group_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  hotelInfoGroupCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  hotel_accomodation_text_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  hotelAccomodationTextCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  hotel_info_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  hotelInfoHeaderCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;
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
    private sessionService: SessionService,
    private router: Router,
    private apiService: ApiService,
    private modalService: NgbModal,
    private appPagesAccessService: AppPagesAccessService,
    private layoutService: LayoutService
  ) {
  }

  async ngOnInit() {
    this.has_next_page = await this.appPagesAccessService.hasRegistrationNextPage();
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();
    this.buildTemplateFromPromise();
    this.fetchAttendee();
    this.listenToFormFieldsConstraintsChanges();
  }

  updateFormValues() {
    const formValues = this.attendeeForm.value;
    if (!empty(formValues)) {
      Object.keys(formValues).forEach((key: string) => {
        if (key == 'main_attendee_id') {
          this.attendeeForm.patchValue({[key]: this.existing_attendee['id']})
        } else {
          this.attendeeForm.patchValue({[key]: this.existing_attendee[key]})
        }
      });
    }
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
            this.originalGroupedFields = !empty(this.groupedFields)?JSON.parse(JSON.stringify(this.groupedFields)):[];
            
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
            this.attendeeForm.get('email')!.setValue(this.mainAttendeeFormFieldsAttendeeData['email'])
          }
          
          this.checkAndBuildFormFieldsConstraintsControlFieldsForm(true);
          this.isLoadingForm = false;
        },
        error: () => {
          this.isLoadingForm = false;
        }
      });
  }

  fetchAttendee() {
    return this.apiService.attendee.subscribe({
      next: (attendee) => {
        if (!empty(attendee)) {
          this.existing_attendee = attendee;
          this.updateFormValues();
          if (empty(attendee['invitation_id'])) {
            this.isMainAttendee = true;
          } else {
            this.isMainAttendee = false;
          }
        } else {
          this.isMainAttendee = false;
        }
      },
    })
  }
  
  listenToFormFieldsConstraintsChanges() {
    this.eventEmitterService.on('radio-field-changed', ({ event, formField }: { event: MatRadioChange, formField: FormFieldType }) => {
      this.isFormConstraintSelectAndRadioFieldsChanged = true;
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
        return this.checkAndBuildFormFieldsConstraintsControlFieldsForm();
      }
      
    });
    
    this.eventEmitterService.on('select-field-changed', ({ event, formField }: { event: MatSelectChange, formField: FormFieldType }) => {
      
      if(this.isFormConstraintSelectFieldOpened) {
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
  
  buildOtherTemplateFormFields() {
    if(this.groupedFields && !empty(this.groupedFields)) {
      // logic here to build other template form fields
    }
  }
  
  checkAndBuildFormFieldsConstraintsControlFieldsForm(is_initial_load: boolean = false) {
    const allFieldsData: FormConstraintHotelInfoAllFieldsDataType = {
      allHotelInfoFields: [],
      allAdditionalDatesFields: [],
    }
    
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['hotel information'])) {
      allFieldsData.allHotelInfoFields = this.originalGroupedFields['hotel information'];
    }
    if (!empty(this.originalGroupedFields) && !empty(this.originalGroupedFields['additional dates'])) {
      allFieldsData.allAdditionalDatesFields = this.originalGroupedFields['additional dates'];
    }
    
    if (!empty(this.form_fields_constraints)) {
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
              
              const postDataMatchesConstraintFieldValue = (
                !empty(this.attendeeForm.value)
                && Object.prototype.hasOwnProperty.call(this.attendeeForm.value, formFieldsConstraintControlField.field)
                && visibilityConstraint.value === this.attendeeForm.value[formFieldsConstraintControlField.field]
              );
              
              allFieldsData.allHotelInfoFields = this.formFieldsFilterHandler(allFieldsData.allHotelInfoFields!, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
              allFieldsData.allAdditionalDatesFields = this.formFieldsFilterHandler(allFieldsData.allAdditionalDatesFields!, visibilityConstraint, postDataMatchesConstraintFieldValue, is_initial_load);
            }
            
          })
        }
      });
      
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'hotel information')
      ) {
        this.groupedFields['hotel information'] = allFieldsData.allHotelInfoFields!;
      }
      if (
        !empty(this.groupedFields)
        && Object.prototype.hasOwnProperty.call(this.groupedFields, 'additional dates')
      ) {
        this.groupedFields['additional dates'] = allFieldsData.allAdditionalDatesFields!;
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
  ) : FormFieldType[]=> {
    const postData = this.attendeeForm.value;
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
              if (!is_initial_load && Object.prototype.hasOwnProperty.call((this.attendeeForm as FormGroup).controls, formFieldItem.machine_name)) {
                this.attendeeForm.get(formFieldItem.machine_name)?.reset();
              }
              if(this.isFormConstraintSelectAndRadioFieldsChanged) {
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
  ){
    let returnState = false;
    if (!empty(this.form_fields_constraints) && !empty(postData) && !empty(formFieldItem)) {
      this.form_fields_constraints.forEach((formFieldsConstraintControlField) => {
        
        const pageHasConstraintField = (
          this.mainAttendeeFormFields
          && isArray(this.mainAttendeeFormFields)
          && !empty(this.mainAttendeeFormFields)
        )?this.mainAttendeeFormFields.find((formField)=>(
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

  async handleRegistrationFormSubmission(
    form_action: FormSubmissionActionType  = FormSubmissionActionType.submit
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
                        returnedPostData['form_action'] = form_action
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
      returnedPostData['form_action'] = form_action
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
            });
            modalRef.componentInstance.user = this.existing_attendee;
            modalRef.result.then((result) => {
              return this.router.navigate(['/']);
            })
          } else if (returnedPostData && returnedPostData['form_action'] === FormSubmissionActionType.back) {
            // get the previous page from response. If none, return to homepage
            const previousRegistrationPageRoute = this.appPagesAccessService.getPreviousRegistrationPage(response);
            if (!empty(previousRegistrationPageRoute)) {
              return this.router.navigate([previousRegistrationPageRoute]);
            }
            return this.router.navigate(['/']);
          } else {
            // get the next page from response. If none, display confirmation pop up
            const nextRegistrationPageRoute = this.appPagesAccessService.getNextRegistrationPage(response);
            if (!empty(nextRegistrationPageRoute)) {
              return this.router.navigate([nextRegistrationPageRoute]);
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

  processRegistrationFormSubmission(returnedPostData: DynamicObjectType, hasImageUploads: boolean) {
    let newReturnedPostData = {...returnedPostData};
    hasImageUploads = (isBoolean(hasImageUploads) && hasImageUploads);
    if (newReturnedPostData && isObject(newReturnedPostData)) {
      this.overlaySpinnerService.displaySpinnerMessage(`${hasImageUploads ? 'Please wait, we are now processing your registration.' : 'Please wait, we are processing your registration.'}`);
      this.httpRequestService.setHttpHeaders(null, true)
      return this.httpRequestService.post('/registration/hotel-info', newReturnedPostData)
    }
    return throwError(() => ({ error: `We could not complete your registration at the moment. Please make sure to provide all information to continue`, displayError: true }))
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
    let allImageUploadedPresignedUrlFields = [];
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

          const file = await this.baseService.convertDataUrlToFile(postData[generatedPresignedUrl['fileFieldName']], makeRandomString());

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
              ))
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
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_page_template_design_settings = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['homepage']) ? $current_client_event_template['design_templates']['homepage'] : (!empty(this.selected_page_template_data) ? this.selected_page_template_data : {});

    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;
    this.current_event = await this.baseService.currentEvent();
    this.current_event_metadata = this.current_event.metadata || {};
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};
    this.form_fields_constraints = (
      !empty(this.current_event_metadata)
      && !empty(this.current_event_metadata['form_fields_constraints'])
      && isArray(this.current_event_metadata['form_fields_constraints'])
    )?this.current_event_metadata['form_fields_constraints']:[{}];
    let mainAttendeeRegistrationFormHtml = "";
    let $main_attendee_fields: Array<FormFieldType> = [];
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
        isString(this.selected_page_template_data['personal_info_text'])
        && !empty(trim(this.selected_page_template_data['personal_info_text']))
      ) {
        this.personal_info_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['personal_info_text']))
      }
      if (
        isString(this.selected_page_template_data['hotel_logo'])
        && !empty(trim(this.selected_page_template_data['hotel_logo']))
      ) {
        this.hotel_logo = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['hotel_logo']))
      }
      if (
        isString(this.selected_page_template_data['hotel_right_text'])
        && !empty(trim(this.selected_page_template_data['hotel_right_text']))
      ) {
        this.hotel_right_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['hotel_right_text']))
      }
      if (
        isString(this.selected_page_template_data['accommodation_text'])
        && !empty(trim(this.selected_page_template_data['accommodation_text']))
      ) {
        this.accommodation_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['accommodation_text']))
      }
      if (
        isString(this.selected_page_template_data['required_text'])
        && !empty(trim(this.selected_page_template_data['required_text']))
      ) {
        this.required_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['required_text']))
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

      //content switching
      if (
        isString(this.selected_page_template_data['hotel_info_header_media_group_type'])
        && !empty(trim(this.selected_page_template_data['hotel_info_header_media_group_type']))
      ) {
        this.hotel_info_header_group_content_type = trim(this.selected_page_template_data['hotel_info_header_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['hotel_info_header_image_content_html'])
        && !empty(trim(this.selected_page_template_data['hotel_info_header_image_content_html']))
      ) {
        this.hotel_info_header_image_content_html = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['hotel_info_header_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['hotel_header_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['hotel_header_content_switch_video']))
      ) {
        this.hotel_header_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['hotel_header_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['hotel_info_header_carousel_items']) && !empty(this.selected_page_template_data['hotel_info_header_carousel_items']))) {
        const hotel_info_header_carousel_items = this.selected_page_template_data['hotel_info_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(hotel_info_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.hotel_info_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.hotel_info_header_carousel_items) && this.hotel_info_header_carousel_items.length > 1) {
          this.hotelInfoHeaderCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.hotel-info-header-carousel-next',
              prevEl: '.hotel-info-header-carousel-prev'
            }
          }
        }
      }

      if (
        isString(this.selected_page_template_data['hotel_info_group_media_group_type'])
        && !empty(trim(this.selected_page_template_data['hotel_info_group_media_group_type']))
      ) {
        this.hotel_info_group_content_type = trim(this.selected_page_template_data['hotel_info_group_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['hotel_info_group_image_content_html'])
        && !empty(trim(this.selected_page_template_data['hotel_info_group_image_content_html']))
      ) {
        this.hotel_info_group_image_content_html = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['hotel_info_group_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['hotel_info_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['hotel_info_content_switch_video']))
      ) {
        this.hotel_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['hotel_info_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['hotel_info_group_carousel_items']) && !empty(this.selected_page_template_data['hotel_info_group_carousel_items']))) {
        const hotel_info_group_carousel_items = this.selected_page_template_data['hotel_info_group_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(hotel_info_group_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.hotel_info_group_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.hotel_info_group_carousel_items) && this.hotel_info_group_carousel_items.length > 1) {
          this.hotelInfoGroupCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.hotel-info-group-carousel-next',
              prevEl: '.hotel-info-group-carousel-prev'
            }
          }
        }
      }


      if (
        isString(this.selected_page_template_data['hotel_accomodation_text_media_group_type'])
        && !empty(trim(this.selected_page_template_data['hotel_accomodation_text_media_group_type']))
      ) {
        this.accommodation_text_info_group_content_type = trim(this.selected_page_template_data['hotel_accomodation_text_media_group_type'])
      }

      if (
        isString(this.selected_page_template_data['hotel_accomodation_image_content_html'])
        && !empty(trim(this.selected_page_template_data['hotel_accomodation_image_content_html']))
      ) {
        this.hotel_accomodation_image_content_html = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['hotel_accomodation_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['hotel_accomodation_text_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['hotel_accomodation_text_content_switch_video']))
      ) {
        this.hotel_accomodation_text_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['hotel_accomodation_text_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['hotel_accomodation_text_carousel_items']) && !empty(this.selected_page_template_data['hotel_accomodation_text_carousel_items']))) {
        const hotel_accomodation_text_carousel_items = this.selected_page_template_data['hotel_accomodation_text_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(hotel_accomodation_text_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.hotel_accomodation_text_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.hotel_accomodation_text_carousel_items) && this.hotel_accomodation_text_carousel_items.length > 1) {
          this.hotelAccomodationTextCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.accommodation_text_carousel_next',
              prevEl: '.accommodation_text_carousel_prev'
            }
          }
        }
      }
      //content switching end



      if (
        isString(this.current_page_template_design_settings['hotel_logo'])
        && !empty(trim(this.current_page_template_design_settings['hotel_logo']))
      ) {
        this.general_hotel_logo = this.baseService.replaceUrlAndTransformHtml(trim(this.current_page_template_design_settings['hotel_logo']))
      }


      if (!empty(this.current_event) && !empty(this.current_event['title'])) {
        this.current_event_title = this.current_event['title'];
      }
      if (!empty(this.current_event) && !empty(this.current_event['city'])) {
        this.current_event_city = this.current_event['city'];
      }
      if (!empty(this.current_event) && !empty(this.current_event['state'])) {
        this.current_event_state = this.current_event['state'];
      }
      if (!empty(this.current_event) && !empty(this.current_event['address'])) {
        this.current_event_address = this.current_event['address'];
      }
      if (!empty(this.current_event) && !empty(this.current_event['start'])) {
        this.current_event_start = moment(this.current_event['start']).format('LL');
      } else {
        this.current_event_start = moment().format('LL');
      }
      if (!empty(this.current_event) && !empty(this.current_event['end'])) {
        this.current_event_end = moment(this.current_event['end']).format('LL');
      } else {
        this.current_event_end = moment().format('LL');
      }

      let attendee_fields: Array<FormFieldType> = (this.current_event && this.current_event.attendee_fields) ? this.current_event.attendee_fields : [];
      let enabled_guest_registration = (this.current_event && isString(this.current_event['has_guest_options']) && trim(strtolower(this.current_event['has_guest_options'])) === "yes");
      let all_attendee_fields_reindexed = !empty(attendee_fields) ? reindex(attendee_fields, 'machine_name') : {};
      let $sorted_attendee_fields: FormFieldType[] = this.sortEventAttendeeFields(attendee_fields, 'idx_frontend');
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
      const default_contact_field_name = ['first_name', 'middle_name', 'last_name', 'email'];
      let form_fields: FormFieldType[] = []
      $main_attendee_fields.filter(field => field['section'] === 'hotel').forEach(field => {
        if (
          (!empty(field['hotel_additional_dates_control']) && strtoupper(field['hotel_additional_dates_control']) === "YES")
        ) {
          const fieldTemp = JSON.parse(JSON.stringify(field));
          fieldTemp['new_attendee_form_group'] = 'additional dates';
          form_fields.push(fieldTemp)
          this.additionalDateControl = field;
          this.showAdditionalDatesField = true;
        } else {
          const fieldTemp = JSON.parse(JSON.stringify(field));
          fieldTemp['new_attendee_form_group'] = 'hotel information';
          form_fields.push(fieldTemp)
        }
      })
      form_fields = this.sortEventAttendeeFields(form_fields, 'idx_frontend');
      buildFormFieldsReturnData = this.buildAttendeesEventRegistrationFormFields(form_fields);
    }

    return buildFormFieldsReturnData;

  }

  buildAttendeesEventRegistrationFormFields($form_fields: Array<FormFieldType>, $section = "main_attendee", index: string | number = ""): buildFormFieldsReturnType {

    let returnData: buildFormFieldsReturnType = {
      attendeeFormFields: [],
      attendeeData: {} as AttendeeType,
      hasAttendeeTypeField: false
    }

    $form_fields = ($form_fields && !empty($form_fields) && isArray($form_fields)) ? $form_fields : [];
    $section = ($section && !empty($section) && isString($section)) ? $section : 'main_attendee';
    index = Number((index && !empty(index) && !isNaN(Number(index))) ? index : '');
    let $current_template_data = (this.selected_page_template_data && !empty(this.selected_page_template_data) && isObject(this.selected_page_template_data)) ? this.selected_page_template_data : null;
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
              [$form_field_record['machine_name']]:[form_field_default_value]
            }
          } else if (
            !empty($form_field_record['type'])
            && inArray(strtolower(trim($form_field_record['type'])), ["image_upload"])
          ) {
            
            formControlFields = {
              ...formControlFields,
              [$form_field_record['machine_name']]:[form_field_default_value],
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
              [$form_field_record['machine_name']]:[form_field_default_value]
            }
          } else if (
            !empty($form_field_record['type'])
            && inArray(strtolower(trim($form_field_record['type'])), ["image_upload"])
          ) {
            
            guestFormControlFields = {
              ...guestFormControlFields,
              [$form_field_record['machine_name']]:[form_field_default_value],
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
      this.attendeeForm = this.fb.group({ ...formControlFields, main_attendee_id: this.existing_attendee['id'] });
      if (!empty(this.additionalDateControl)) {
        this.additionalDateControlClass = !empty(this.additionalDateControl['hotel_additional_dates_control']) && strtoupper(this.additionalDateControl['hotel_additional_dates_control']) === "YES" ? 'hotel_additional_dates_control' : '';
        this.showRequiredAdditionalDateControlClass = (!empty(this.additionalDateControl['required_for_frontend']) && strtoupper(this.additionalDateControl['required_for_frontend']) === "YES")
        const validators = this.additionalDateControl['is_required_for_frontend'] ? [Validators.required] : [];
        this.attendeeForm.addControl(this.additionalDateControl['machine_name'], new FormControl('', validators));
      }
    }

    return returnData;
  }

  sortEventAttendeeFields($attendee_fields: Array<FormFieldType> = [], $sort_field = 'idx_frontend'): Array<FormFieldType> {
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
  protected readonly count = count;
  protected readonly FormSubmissionActionType = FormSubmissionActionType;
  protected readonly isArray = isArray;
}
function strpos(originalString: string, targetSubString: string): boolean {
  return originalString.indexOf(targetSubString) !== -1;
}

