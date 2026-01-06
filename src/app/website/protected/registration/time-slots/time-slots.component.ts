import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { SafeHtml, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { OverlaySpinnerService } from '@self-config/services/overlay-spinner.service';
import { SessionService } from '@self-config/services/session.service';
import { AttendeeFieldType, AttendeeType, BASE_CONTENT_SWITCH_CAROUSEL_CONFIG, buildFormFieldsReturnType, CarouselMedia, CONTENT_SWITCH_CAROUSEL_CONFIG, CurrentClientEventTemplateType, CurrentEventType, CurrentTemplateGlobalStylesType, DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE, DynamicObjectType, FormSubmissionActionType, RegistrationStatusTypes } from '@self-config/types';
import { count, empty, inArray, isArray, isBoolean, isNumber, isObject, isString, reindex, str_replace, strtolower, strtoupper, trim, underscore } from '@self-config/utils/auxiliary';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, of, switchMap } from 'rxjs';
import { fromPromise } from 'rxjs/internal/observable/innerFrom';
import { ApiService } from 'src/app/services/api.service';
import { LayoutService } from 'src/app/services/layout.service';
import { SwiperOptions } from 'swiper/types/swiper-options';
import { ExistingPreviewItem, AgendaCategoryRecord, AgendaTemplateRecord, MappedAgendaRecord } from '../types';
import { NextPageConfirmationModalComponent } from 'src/app/shared-platform-components/modals/next-page-confirmation-modal/next-page-confirmation-modal.component';
import { RegistrationSavedModalComponent } from 'src/app/shared-platform-components/modals/registration-saved-modal/registration-saved-modal.component';
import { RegistrationUpdatedModalComponent } from 'src/app/shared-platform-components/modals/registration-updated-modal/registration-updated-modal.component';
import { RegistrationConfirmedModalComponent } from 'src/app/shared-platform-components/modals/registration-confirmed-modal/registration-confirmed-modal.component';
import { TimeSlotAccordionComponent } from './time-slot-accordion/time-slot-accordion.component';
import { SuccessModalComponent } from 'src/app/shared-platform-components/modals/success-modal/success-modal.component';
// import { MappedAgendaRecord } from 'src/app/shared-platform-components/agendat-template-tab/agendat-template-tab.component';

interface TimeSlotDateItem { day: string; full_day: string; date_slug: string; checked: boolean; out_field_name: string; }
@Component({
  selector: 'app-time-slots',
  templateUrl: './time-slots.component.html',
  styleUrls: ['./time-slots.component.css']
})
export class TimeSlotsComponent implements OnInit {
  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  current_event_metadata: DynamicObjectType = {} as DynamicObjectType;
  current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  $general_template_design_settings: DynamicObjectType = {};
  templateBody: SafeHtml = "";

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

  pageTitle: SafeHtml = "";
  submitButton: SafeHtml = "";
  required_text: SafeHtml = '';

  pageBackgroundImage: string = "https://d3bp9g7eptramp.cloudfront.net/self_config/assets/images/nfl_generic_app_only_template_blue_bg.jpg";
  pageBackgroundColor: string = "";
  isPageBackgroundImageType = false;

  existing_attendee: AttendeeType = {} as AttendeeType;
  existing_guest_attendees: Array<AttendeeType> = [];
  logged_in_user: AttendeeType = {} as AttendeeType;

  postErrors: DynamicObjectType = {};
  isMainAttendee = false;
  save_and_complete_enabled: boolean = false;
  has_next_page: boolean = false;

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  use_default_fonts: boolean = true;
  default_heading_text_styles: DynamicObjectType = {};

  isLoadingForm: boolean = true;

  select_a_date_to_add_text: SafeHtml = '';
  set availableTimeSlotsDates(value: { [key: string]: Array<ExistingPreviewItem> }) {
    this._availableTimeSlotsDates = value;
    this.timeSlotsArray = Object.keys(value).map(key => ({ key, value: value[key] }));
    for (const item of this.timeSlotsArray) {
      this.selectedDates.set(item.key, item.key);
    }
  }
  get availableTimeSlotsDates(): { [key: string]: Array<ExistingPreviewItem> } | undefined {
    return this._availableTimeSlotsDates;
  }
  _availableTimeSlotsDates?: { [key: string]: Array<ExistingPreviewItem> }; 
  timeSlotsArray: { key: string, value: Array<ExistingPreviewItem> }[] = [];
  select_a_date_to_add_text_media_group_type_field: string = 'text';
  select_a_date_to_add_text_content_switch_image: SafeHtml = '';
  select_a_date_to_add_text_content_switch_video: SafeUrl = '';

  selectADateToAddCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;
  select_a_date_to_add_text_content_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;

  selectedDate: string = '';
  selectedDates = new Map();
  selectedAgendaAndTemplateRecord: MappedAgendaRecord | null = null;
  selectedAgendaCategoryId: string = '';
  selectedTabIndex = 0;

  agendaCategoryRecords: AgendaCategoryRecord[] = [];
  agendaTemplateRecords: AgendaTemplateRecord[] = [];
  mappedAgendaRecords: MappedAgendaRecord[] = [];

  formattedTimeSlotsResults: DynamicObjectType = {} as DynamicObjectType;

  @ViewChildren(TimeSlotAccordionComponent) accordions!: QueryList<TimeSlotAccordionComponent>;
  accordionDirtyState = new Map<number, boolean>();
  tabHasChanges = false;

  constructor(
    private baseService: BaseService,
    private httpRequestService: HttpRequestService,
    private eventEmitterService: EventEmitterService,
    private toastrService: ToastrService,
    private httpService: HttpRequestService,
    private sessionStore: SessionService,
    private router: Router,
    private sessionService: SessionService,
    private apiService: ApiService,
    private modalService: NgbModal,
    private appPagesAccessService: AppPagesAccessService,
    private layoutService: LayoutService
  ) { }

  async ngOnInit(): Promise<void> {
    this.current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(this.current_client_event_template) && !empty(this.current_client_event_template['lasted_updated_global_styling']) ? this.current_client_event_template['lasted_updated_global_styling'] : 0;
    this.has_next_page = await this.appPagesAccessService.hasRegistrationNextPage();
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();

    this.fetchAttendee();
    this.buildTemplateFromPromise();
  }

  fetchExistingTimeSlots(selectedTab?: MappedAgendaRecord) {
    this.httpRequestService.get('/registration/time-slots').subscribe({
      next: (response: any) => {
        if (!empty(response) && !empty(response.success) && !empty(response.data)) {
          const { time_slots_tabs, ...rest } = response.data;
          const timeSlotTabs = !empty(time_slots_tabs) && Array.isArray(time_slots_tabs) ? time_slots_tabs : [];
          const mappedAgendaRecords = timeSlotTabs.map((tab: any) => {
            return {
              agenda_category_name: tab.category_name,
              agenda_category_id: tab.category_id,
              agenda_template_name: tab.template_name,
              agenda_template_id: tab.template_id
            };
          });
          this.formattedTimeSlotsResults = !empty(rest) ? rest : {};
          if (selectedTab && !empty(selectedTab)) {
            this.fetchTimeSlotsForSelectedTab(selectedTab);
          } else {
            this.mappedAgendaRecords = mappedAgendaRecords;
            if (this.mappedAgendaRecords.length > 0) {
              const firstTab = this.mappedAgendaRecords[0];
              this.selectedTabIndex = 0;
              this.selectedAgendaAndTemplateRecord = firstTab;
              this.fetchTimeSlotsForSelectedTab(firstTab);
            }
          }
        }
      }
    })
  }

  separateData(data: DynamicObjectType) {
    const arrayA = [];
    const arrayB = [];

    for (const [groupName, groupObject] of Object.entries(data)) {
      for (const [id, records] of Object.entries(groupObject)) {
        arrayA.push({
          id,
          records: records as DynamicObjectType
        });

        arrayB.push({
          agenda_category_name: groupName,
          agenda_category_id: id,
          agenda_template_name: '',
          agenda_template_id: ''
        });
      }
    }

    return { arrayA, arrayB };
  }

  changeAgendaTab(item: MappedAgendaRecord): void {
    //check if there are local changes, if changes save the current time slots and then go to next tab
    const dirtyAccordions = this.accordions.filter(accordion => accordion.isFormDirty());
    if (this.tabHasChanges || dirtyAccordions.length > 0) {
      this.submitTimeSlotsSelection(FormSubmissionActionType.save);
    } else {
      this.fetchExistingTimeSlots(item);
    }
  }

  buildTemplateFromPromise() {
    fromPromise(this.buildTemplateData())
      .subscribe({
        next: (responseData: buildFormFieldsReturnType) => {
          this.isLoadingForm = false; 
          this.fetchExistingTimeSlots();
        },
        error: (err) => {
          console.error("error occurred building form fields - ", err)
          this.isLoadingForm = false;
        }
      });
  }

  getIfItemIsChecked(date: string): boolean {
    return this.selectedDates.has(date);
  }

  toggleSelectedDate(date: string) {
    if (this.selectedDates.has(date)) {
      this.selectedDates.delete(date);
    } else {
      this.selectedDates.set(date, date);
    }

    this.selectedDates = new Map(this.selectedDates);
  }

  async buildTemplateData(): Promise<buildFormFieldsReturnType> {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();
    this.current_event_metadata = this.current_event.metadata || {};
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};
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
        this.templateBody = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['template_body']));
      }

      if (
        isString(this.selected_page_template_data['page_title'])
        && !empty(trim(this.selected_page_template_data['page_title']))
      ) {
        this.pageTitle = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['page_title']));
      }
      if (
        isString(this.selected_page_template_data['submit_button'])
        && !empty(trim(this.selected_page_template_data['submit_button']))
      ) {
        this.submitButton = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['submit_button']));
      }
      if (!empty(this.selected_page_template_data['required_text'])) {
        this.required_text = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['required_text']);
      }

      if (
        isString(this.selected_page_template_data['select_a_date_to_add_text'])
        && !empty(trim(this.selected_page_template_data['select_a_date_to_add_text']))
      ) {
        this.select_a_date_to_add_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['select_a_date_to_add_text']));
      }

      if (
        isString(this.selected_page_template_data['select_a_date_to_add_text_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['select_a_date_to_add_text_media_group_type_field']))
      ) {
        this.select_a_date_to_add_text_media_group_type_field = trim(this.selected_page_template_data['select_a_date_to_add_text_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['select_a_date_to_add_text_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['select_a_date_to_add_text_content_switch_image']))
      ) {
        this.select_a_date_to_add_text_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['select_a_date_to_add_text_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['select_a_date_to_add_text_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['select_a_date_to_add_text_content_switch_video']))
      ) {
        this.select_a_date_to_add_text_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['select_a_date_to_add_text_content_switch_video']))
      }

      if ((!empty(this.selected_page_template_data['select_a_date_to_add_text_content_carousel_items']) && !empty(this.selected_page_template_data['select_a_date_to_add_text_content_carousel_items']))) {
        const select_a_date_to_add_text_content_carousel_items = this.selected_page_template_data['select_a_date_to_add_text_content_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(select_a_date_to_add_text_content_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.select_a_date_to_add_text_content_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.select_a_date_to_add_text_content_carousel_items) && this.select_a_date_to_add_text_content_carousel_items.length > 1) {
          this.selectADateToAddCarouselOptions = { ...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: { enabled: true, nextEl: '.select_a_date_to_add_text_content_carousel_next', prevEl: '.select_a_date_to_add_text_content_carousel_prev' } }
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

        let form_fields: AttendeeFieldType[] = [];
        form_fields = this.sortEventAttendeeFields(form_fields, 'idx_frontend');
      }

      return buildFormFieldsReturnData;

    }

    return buildFormFieldsReturnData;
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

  async submitTimeSlotsSelection(formAction: FormSubmissionActionType = FormSubmissionActionType.submit) {
    if (this.selectedDates.size === 0) {
      this.toastrService.error('Please select at least one date to proceed.', 'No Dates Selected');
      return;
    }

    const main_attendee_id = await this.sessionStore.mainAttendeeId();
    const dirtyAccordions = this.accordions.filter(accordion => accordion.isFormDirty());

    const payload = dirtyAccordions.map(acc => acc.getFormValue());
    const flattenedPayload = payload.flat();

    const params = {
      template_id: this.selectedAgendaAndTemplateRecord ? this.selectedAgendaAndTemplateRecord.agenda_template_id : '',
      category_id: this.selectedAgendaAndTemplateRecord ? this.selectedAgendaAndTemplateRecord.agenda_category_id : '',
      time_slots: flattenedPayload,
      ...!empty(main_attendee_id) && ({ main_attendee_id })
    }

    this.httpService.post('/registration/time-slots', params).subscribe({
      next: async (response) => {
        if (response && isBoolean(response.success) && response.success) {
          const authSessionUser: any = await this.sessionStore.getItem(this.sessionStore.authSessionUserKey);
          const main_attendee_id = response.data['main_attendee_id'] && !empty(response.data['main_attendee_id']) ? response.data['main_attendee_id'] : '';
          const main_attendee_already_registered = response.data['main_attendee_already_registered'];
          const attendee_selection_response = response.data['attendee_selection_response'];

          if (!empty(main_attendee_id)) {
            const newSessionUser = {
              ...authSessionUser,
              main_attendee_id
            };
            await this.sessionStore.setUser(newSessionUser);
          }


          if (formAction && formAction === FormSubmissionActionType.save) {
            this.getNextMappedAgendaTabRecord();
            return;
          } else if (formAction && formAction === FormSubmissionActionType.saveAndCompleteLater) {
            const modalRef: NgbModalRef = this.modalService.open(RegistrationSavedModalComponent, {
              animation: true,
              centered: false,
              backdrop: 'static',
              keyboard: false,
              modalDialogClass: 'custom-modal',
            })
            modalRef.componentInstance.user = attendee_selection_response
            modalRef.result.then((result) => {
              return this.router.navigate(['/']);
            })
          } else {
            // get the next page from response. If none, display confirmation pop up
            const nextRegistrationPageRoute = this.appPagesAccessService.getNextRegistrationPage(response);
            if (!empty(nextRegistrationPageRoute)) {
              return this.router.navigate([nextRegistrationPageRoute])
            }

            // this.eventEmitterService.emit({
            //   name: 'display-success',
            //   value: !empty(response.data) ? response.data : { message: 'You can safely close this page or continue with other tasks. We will notify you by email and in-app once it is complete.' }
            // })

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
        let postErrors = null;
        if (error && error.errors && error.errors.errors && isObject(error.errors.errors)) {
          postErrors = error.errors.errors;
        } else if (error && error.errors && isObject(error.errors)) {
          postErrors = error.errors;
        } else if (error && error.error && isObject(error.error)) {
          postErrors = error.error;
        } else {
          postErrors = { error: "We could not complete your registration at the moment. Please try again" };
        }
        const {time_slots, ...restOfError} = postErrors || {};
        const transformedErrors = this.transformErrors(flattenedPayload, time_slots || {});
        const neErrorObject = { ...restOfError, ...transformedErrors };
        this.selectedAgendaAndTemplateRecord = { ...this.selectedAgendaAndTemplateRecord! }
        this.selectedAgendaCategoryId = this.selectedAgendaAndTemplateRecord.agenda_category_id;
        return this.eventEmitterService.emit({
          name: "display-errors",
            value: { errors: neErrorObject, originalModalRef: null, activeModal: null }
        });
      }
    })

  }

  async submitSingleAccordionTimeSlotsSelection(accordionIndex: number) {
    const accordionToSubmit = this.accordions.toArray()[accordionIndex];
    if (!accordionToSubmit) {
      return;
    }

    const main_attendee_id = await this.sessionStore.mainAttendeeId();
    const payload = accordionToSubmit.getFormValue();

    const params = {
      template_id: this.selectedAgendaAndTemplateRecord ? this.selectedAgendaAndTemplateRecord.agenda_template_id : '',
      category_id: this.selectedAgendaAndTemplateRecord ? this.selectedAgendaAndTemplateRecord.agenda_category_id : '',
      time_slots: payload,
      ...!empty(main_attendee_id) && ({ main_attendee_id })
    }

    this.httpService.post('/registration/time-slots', params).subscribe({
      next: async (response) => {
        if (response && isBoolean(response.success) && response.success) {
          const message = response.data.message || 'Your time slots have been successfully saved';
          //mark accordion as clean
          accordionToSubmit.resetForm();
          const modal = this.modalService.open(SuccessModalComponent, {
            animation: true,
            centered: false,
            backdrop: 'static',
            keyboard: false,
            modalDialogClass: 'custom-modal',
          });
          modal.componentInstance.data = {message};
          modal.result.then(() => {
            this.accordionDirtyState.set(accordionIndex, false);
            this.tabHasChanges = Array.from(this.accordionDirtyState.values()).includes(true);
          this.fetchExistingTimeSlots(this.selectedAgendaAndTemplateRecord!);
          });
        }
      },
      error: ({ error }) => {
        let postErrors = null;
        if (error && error.errors && error.errors.errors && isObject(error.errors.errors)) {
          postErrors = error.errors.errors;
        } else if (error && error.errors && isObject(error.errors)) {
          postErrors = error.errors;
        } else if (error && error.error && isObject(error.error)) {
          postErrors = error.error;
        } else {
          postErrors = { error: "We could not complete your registration at the moment. Please try again" };
        }
        const {time_slots, ...restOfError} = postErrors || {};
        const transformedErrors = this.transformErrors(payload, time_slots || {});
        const neErrorObject = { ...restOfError, ...transformedErrors };
        this.selectedAgendaAndTemplateRecord = { ...this.selectedAgendaAndTemplateRecord! }
        this.selectedAgendaCategoryId = this.selectedAgendaAndTemplateRecord.agenda_category_id;
        return this.eventEmitterService.emit({
          name: "display-errors",
            value: { errors: neErrorObject, originalModalRef: null, activeModal: null }
        });
      }
    })
  }

  transformErrors(payload: Array<DynamicObjectType>, errors: DynamicObjectType): Record<string, Record<string, any>> {
    const result: Record<string, Record<string, any>> = {};
    if (errors && !isObject(errors)) {
      result['error'] = errors;
    } else {
      payload.forEach((slot: DynamicObjectType, index: number) => {
        const date = String(slot['date']);
        const slotError = errors[index];

        if (slotError) {
          if (!result[date]) {
            result[date] = {};
          }

          const rowNumber = index + 1;
          result[date][`Row ${rowNumber}`] = slotError;
        }
      });
    }

    return result;
  }

  fetchTimeSlotsForSelectedTab(item: MappedAgendaRecord): void {
    if (!empty(item) && !empty(item.agenda_category_id) && !empty(item.agenda_template_id)) {
     this.resetTimeSlotsSelection();
      this.selectedAgendaAndTemplateRecord = item;
      this.selectedAgendaCategoryId = item.agenda_category_id;
      const templateId = item.agenda_template_id;
      const found = this.formattedTimeSlotsResults[templateId];
      this.availableTimeSlotsDates = found ? { ...found } : undefined;
    }
  }

  openConfirmationModal() {
    const modalRef: NgbModalRef = this.modalService.open(NextPageConfirmationModalComponent, {
      animation: true,
      centered: false,
      backdrop: 'static',
      keyboard: false,
      modalDialogClass: 'custom-modal',
    })
    modalRef.result.then((result) => {
      const action = !empty(result) && !empty(result.action) ? result.action : 'cancel';
      if (action === 'submit') {
        this.submitTimeSlotsSelection(FormSubmissionActionType.submit);
      }
    })
  }


  onAccordionDirtyChange(index: number, isDirty: boolean) {
    this.accordionDirtyState.set(index, isDirty);
    this.tabHasChanges = Array.from(this.accordionDirtyState.values()).includes(true);
  }

  resetTimeSlotsSelection() {
    this.availableTimeSlotsDates = {};
    this.selectedDates.clear();
    this.accordionDirtyState.clear();
    this.tabHasChanges = false;
  }

  getNextMappedAgendaTabRecord() {
    const currentSelectedAgendaAndTemplateRecordIndex = this.mappedAgendaRecords.findIndex(record => record.agenda_category_id === this.selectedAgendaAndTemplateRecord?.agenda_category_id && record.agenda_template_id === this.selectedAgendaAndTemplateRecord?.agenda_template_id);
    const nextSelectedAgendaAndTemplateRecordIndex = currentSelectedAgendaAndTemplateRecordIndex + 1;
    if (!empty(nextSelectedAgendaAndTemplateRecordIndex) && isNumber(nextSelectedAgendaAndTemplateRecordIndex) && nextSelectedAgendaAndTemplateRecordIndex > -1) {
      const nextSelectedAgendaAndTemplateRecord = this.mappedAgendaRecords[nextSelectedAgendaAndTemplateRecordIndex];
      if (!empty(nextSelectedAgendaAndTemplateRecord)) {
        this.selectedTabIndex = nextSelectedAgendaAndTemplateRecordIndex;
        this.selectedAgendaAndTemplateRecord = nextSelectedAgendaAndTemplateRecord;
        this.fetchExistingTimeSlots(nextSelectedAgendaAndTemplateRecord);
      } else {
        this.submitTimeSlotsSelection(FormSubmissionActionType.submit);
      }
    } else {
      this.submitTimeSlotsSelection(FormSubmissionActionType.submit);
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
  protected readonly FormSubmissionActionType = FormSubmissionActionType;
  protected readonly isArray = isArray;
  protected readonly count = count;
}
