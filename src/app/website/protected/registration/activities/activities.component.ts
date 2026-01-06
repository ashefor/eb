import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { lastValueFrom } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import {
  AttendeeType,
  BASE_CONTENT_SWITCH_CAROUSEL_CONFIG,
  CarouselMedia,
  CONTENT_SWITCH_CAROUSEL_CONFIG,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE,
  DynamicObjectType,
  FormSubmissionActionType,
  RegistrationStatusTypes
} from '@self-config/types';
import { count, empty, inArray, isArray, isBoolean, isObject, isString, strtolower, strtoupper, trim, underscore } from '@self-config/utils/auxiliary';
import {
  RegistrationSavedModalComponent
} from "../../../../shared-platform-components/modals/registration-saved-modal/registration-saved-modal.component";
import {
  RegistrationConfirmedModalComponent
} from "../../../../shared-platform-components/modals/registration-confirmed-modal/registration-confirmed-modal.component";
import { RegistrationUpdatedModalComponent } from 'src/app/shared-platform-components/modals/registration-updated-modal/registration-updated-modal.component';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { SessionService } from '@self-config/services/session.service';
import { SwiperOptions } from 'swiper/types';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-activities',
  templateUrl: './activities.component.html',
  styleUrls: ['./activities.component.css']
})
export class ActivitiesComponent implements OnInit {
  authSessionUserKey: string = "";
  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  $general_template_design_settings: DynamicObjectType = {};
  templateBody: SafeHtml = '';
  activities_list_with_available_slot_popup_html: SafeHtml = '';
  activities_heading_text: SafeHtml = '';
  activities_sub_text: SafeHtml = '';
  required_text: SafeHtml = '';
  agendas: DynamicObjectType = {};
  grouped_activities_by_date: DynamicObjectType = {};
  grouped_activities_by_date_and_categories: DynamicObjectType = {};
  main_attendee_id: string = '';
  attendee_data: AttendeeType = {} as AttendeeType;
  active_agenda_date_tab: SafeStyle = '';
  agenda_date_tabs: SafeStyle = '';
  postErrors: DynamicObjectType = {};
  save_and_complete_enabled: boolean = false;
  use_default_fonts: boolean = true;
  default_heading_text_styles: DynamicObjectType = {};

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
  has_next_page: boolean = false;

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';


  activities_group_content_type = 'text';
  activities_content_switch_image: SafeHtml = '';
  activities_content_switch_video: SafeUrl = '';

  activities_top_sub_content_media_group_type_field = 'text';
  activities_top_sub_content_switch_image: SafeHtml = '';
  activities_top_sub_content_switch_video: SafeUrl = '';

  activities_info_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  activitiesInfoHeaderCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  activities_top_sub_content_switch_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  activitiesTopSubCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;
  isLoadingForm: boolean = true;

  @ViewChild('activitiesForm') activitiesForm!: ElementRef;

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(
    private baseService: BaseService,
    private httpRequestService: HttpRequestService,
    private eventEmitterService: EventEmitterService,
    private modalService: NgbModal,
    private router: Router,
    private sessionService: SessionService,
    private appPagesAccessService: AppPagesAccessService,
    private layoutService: LayoutService,
  ) {
    const processEnv = this.sessionService.processEnv;
    this.authSessionUserKey = processEnv['NG_APP_AUTH_SESSION_USER_KEY'];
  }

  async ngOnInit() {
    let hasActiveSession = false;
    this.has_next_page = await this.appPagesAccessService.hasRegistrationNextPage();
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const session = this.sessionService.getStore;
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();
    this.agendas = await this.getOrganizedActivities();
    this.attendee_data = await this.getAttendeeData();
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();
    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const current_client_event_template = await this.baseService.currentClientEventTemplate();

    this.lastedUpdatedGlobalStyling = !empty(current_client_event_template) && !empty(current_client_event_template['lasted_updated_global_styling']) ? current_client_event_template['lasted_updated_global_styling'] : 0;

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

    if (!empty(this.primary_color)) {
      this.default_heading_text_styles['color'] = this.primary_color;
    }

    if (empty(this.use_default_fonts) && !empty(this.body_font)) {
      this.default_heading_text_styles['font-family'] = this.body_font;
    }

    if (
      !empty(this.agendas)
      && !empty(this.agendas['grouped_activities_by_date'])
    ) {
      this.grouped_activities_by_date = this.agendas['grouped_activities_by_date'];
    }
    if (
      !empty(this.agendas)
      && !empty(this.agendas['grouped_activities_by_date_and_categories'])
    ) {
      this.grouped_activities_by_date_and_categories = this.agendas['grouped_activities_by_date_and_categories'];
    }

    if (
      !empty(this.grouped_activities_by_date)
      && isObject(this.grouped_activities_by_date)
    ) {
      for (let date_group in this.grouped_activities_by_date) {
        if (this.grouped_activities_by_date.hasOwnProperty(date_group)) {
          const date_group_activities = this.grouped_activities_by_date[date_group];
          if (
            !empty(date_group_activities)
            && isArray(date_group_activities)
          ) {
            for (let index = 0; index < date_group_activities.length; index++) {
              const activity = date_group_activities[index];
              if (
                !empty(activity)
                && isObject(activity)
                && empty(activity['categories'])
              ) {
                const temp_category_slug = `default_${date_group}_${index}`;
                activity['activity_category_slug'] = temp_category_slug;
                const temp_activity_group_array = [];
                temp_activity_group_array.push(activity);
                if (empty(this.grouped_activities_by_date_and_categories[date_group])) {
                  this.grouped_activities_by_date_and_categories[date_group] = {};
                }
                this.grouped_activities_by_date_and_categories[date_group][temp_category_slug] = temp_activity_group_array;
              }
            }
          }
        }
      }
    }

    if (!empty(this.selected_page_template_data)) {

      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      if (
        !empty(this.selected_page_template_data['template_body'])
        && !empty(trim(this.selected_page_template_data['template_body']))
        && isString(this.selected_page_template_data['template_body'])
      ) {
        this.templateBody = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['template_body']));
      }

      if (
        !empty(this.selected_page_template_data['activities_list_with_available_slot_popup_html'])
        && !empty(trim(this.selected_page_template_data['activities_list_with_available_slot_popup_html']))
        && isString(this.selected_page_template_data['activities_list_with_available_slot_popup_html'])
      ) {
        this.activities_list_with_available_slot_popup_html = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['activities_list_with_available_slot_popup_html']));
      }

      if (
        !empty(this.selected_page_template_data['activities_heading_text'])
        && !empty(trim(this.selected_page_template_data['activities_heading_text']))
        && isString(this.selected_page_template_data['activities_heading_text'])
      ) {
        this.activities_heading_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['activities_heading_text']));
      }

      if (
        !empty(this.selected_page_template_data['activities_sub_text'])
        && !empty(trim(this.selected_page_template_data['activities_sub_text']))
        && isString(this.selected_page_template_data['activities_sub_text'])
      ) {
        this.activities_sub_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['activities_sub_text']));
      }

      if (
        !empty(this.selected_page_template_data['required_text'])
        && !empty(trim(this.selected_page_template_data['required_text']))
        && isString(this.selected_page_template_data['required_text'])
      ) {
        this.required_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['required_text']));
      }

      if (
        !empty(this.selected_page_template_data['content_styles'])
        && !empty(this.selected_page_template_data['content_styles']['active_agenda_date_tab'])
      ) {
        this.active_agenda_date_tab = this.createObjectStyles(this.selected_page_template_data['content_styles']['active_agenda_date_tab']);
      }

      if (
        !empty(this.selected_page_template_data['content_styles'])
        && !empty(this.selected_page_template_data['content_styles']['agenda_date_tabs'])
      ) {
        this.agenda_date_tabs = this.createObjectStyles(this.selected_page_template_data['content_styles']['agenda_date_tabs']);
      }

      //content switching
      if (
        isString(this.selected_page_template_data['activities_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['activities_media_group_type_field']))
      ) {
        this.activities_group_content_type = trim(this.selected_page_template_data['activities_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['activities_info_group_image_content_html'])
        && !empty(trim(this.selected_page_template_data['activities_info_group_image_content_html']))
      ) {
        this.activities_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['activities_info_group_image_content_html']))
      }

      if (
        isString(this.selected_page_template_data['activities_info_header_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['activities_info_header_content_switch_video']))
      ) {
        this.activities_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['activities_info_header_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['activities_info_header_carousel_items']) && !empty(this.selected_page_template_data['activities_info_header_carousel_items']))) {
        const activities_info_header_carousel_items = this.selected_page_template_data['activities_info_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(activities_info_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.activities_info_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.activities_info_header_carousel_items) && this.activities_info_header_carousel_items.length > 1) {
          this.activitiesInfoHeaderCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.activities_info_header_carousel_next',
              prevEl: '.activities_info_header_carousel_next',
            }
          }
        }
      }

      //activities sub text content switching
      if (
        isString(this.selected_page_template_data['activities_top_sub_content_media_group_type_field'])
        && !empty(trim(this.selected_page_template_data['activities_top_sub_content_media_group_type_field']))
      ) {
        this.activities_top_sub_content_media_group_type_field = trim(this.selected_page_template_data['activities_top_sub_content_media_group_type_field'])
      }

      if (
        isString(this.selected_page_template_data['activities_top_sub_content_switch_image'])
        && !empty(trim(this.selected_page_template_data['activities_top_sub_content_switch_image']))
      ) {
        this.activities_top_sub_content_switch_image = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['activities_top_sub_content_switch_image']))
      }

      if (
        isString(this.selected_page_template_data['activities_top_sub_content_switch_video'])
        && !empty(trim(this.selected_page_template_data['activities_top_sub_content_switch_video']))
      ) {
        this.activities_top_sub_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(trim(this.selected_page_template_data['activities_top_sub_content_switch_video']))
      }
      if ((!empty(this.selected_page_template_data['activities_top_sub_content_switch_carousel_items']) && !empty(this.selected_page_template_data['activities_top_sub_content_switch_carousel_items']))) {
        const activities_top_sub_content_switch_carousel_items = this.selected_page_template_data['activities_top_sub_content_switch_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(activities_top_sub_content_switch_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
        this.activities_top_sub_content_switch_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.activities_top_sub_content_switch_carousel_items) && this.activities_top_sub_content_switch_carousel_items.length > 1) {
          this.activitiesTopSubCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.activities_top_sub_carousel_next',
              prevEl: '.activities_top_sub_carousel_next',
            }
          }
        }
      }
    }

    this.isLoadingForm = false;
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    Object.keys(contentStyles).forEach((prop) => {
      if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
        if (prop === 'border') {
          itemStyles += `border-color: ${contentStyles[prop]}; border-style: solid; border-width: 1px;`;
        } else {
          itemStyles += `${prop}: ${contentStyles[prop]};`;
        }
      }
    });
    if (!empty(itemStyles)) {
      return this.baseService.bypassSecurityTrustStyle(itemStyles);
    } else {
      return '';
    }
  }

  scrollDates(direction: string) {
    if (
      direction
      && !empty(direction)
    ) {
      const scroll_amount: number = 200;
      const activity_date_carousel_element = document.getElementById('activity_date_carousel');
      if (
        activity_date_carousel_element
        && !empty(activity_date_carousel_element)
        && activity_date_carousel_element instanceof HTMLElement 
      ) {
        if (direction === 'left') {
          activity_date_carousel_element.scrollTo({
            left: activity_date_carousel_element.scrollLeft - scroll_amount,
            behavior: 'smooth'
          });          
        } else if (direction === 'right') {
          activity_date_carousel_element.scrollTo({
            left: activity_date_carousel_element.scrollLeft + scroll_amount,
            behavior: 'smooth'
          });
        }
      }
    }
  }

  getObjectKeys(object: DynamicObjectType): string[] {
    return Object.keys(object);
  }

  handleActivitiesFormSubmission(form_action = '') {
    const formData = new FormData(document.getElementById('activitiesForm') as HTMLFormElement);
    let formDataJson: DynamicObjectType = {};

    formData.forEach((value, key) => {
      formDataJson[key] = value;
    });

    if (!empty(formDataJson)) {
      formDataJson = {...formDataJson};
    }
    formDataJson = this.transformFlatToNested(formDataJson);
    if (!empty(form_action)) {
      formDataJson['action'] = form_action;
      formDataJson['form_action'] = form_action;
    }
    this.httpRequestService.post('/registration/register-activities', formDataJson).subscribe({
      next: (response) => {
        if (response && response.success) {
          const returnedPostData: DynamicObjectType = (response.data && !empty(response.data)) ? response.data : {};
          const main_attendee_already_registered = returnedPostData['main_attendee_already_registered'];
          if (returnedPostData && returnedPostData['form_action'] === FormSubmissionActionType.saveAndCompleteLater) {
            const modalRef: NgbModalRef = this.modalService.open(RegistrationSavedModalComponent, {
              animation: true,
              centered: false,
              backdrop: 'static',
              keyboard: false,
              modalDialogClass: 'custom-modal',
            })
            modalRef.componentInstance.user = this.attendee_data;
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
                this.attendee_data
                && !empty(this.attendee_data)
                && isObject(this.attendee_data)
                && !empty(this.attendee_data['registration_status'])
              ){ 
                this.attendee_data['registration_status'] = RegistrationStatusTypes.STATUS_REGISTERED
              }
            } else {
              if (
                this.attendee_data
                && !empty(this.attendee_data)
                && isObject(this.attendee_data)
                && !empty(this.attendee_data['registration_status'])
              ){ 
                this.attendee_data['registration_status'] = RegistrationStatusTypes.STATUS_IN_PROGRESS
              }
            }
            if (
              this.attendee_data
              && !empty(this.attendee_data)
              && isObject(this.attendee_data)
              && !empty(this.attendee_data['registration_status'])
              && strtoupper(this.attendee_data['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
            ) {
              const modalRef: NgbModalRef = this.modalService.open(RegistrationUpdatedModalComponent, {
                animation: true,
                centered: false,
                backdrop: 'static',
                keyboard: false,
                modalDialogClass: 'custom-modal',
              });
              modalRef.componentInstance.attendee_data = this.attendee_data;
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
              modalRef.componentInstance.attendee_data = this.attendee_data;
              modalRef.result.then((result) => {
                return this.router.navigate(['/']);
              });
            }
          }
        } else {
          return this.eventEmitterService.emit({
            name: 'display-errors',
            value: {
              errors: {
                error: 'We could not complete your registration at the moment. Please try again'
              }
            }
          });
        }
      },
      error: ({ error }) => {
        if (error && error.errors && isObject(error.errors)) {
          return this.eventEmitterService.emit({
            name: 'display-errors',
            value: {
              errors: error.errors,
              metaData: {
                postData: {},
                errors: error.errors
              },
              originalModalRef: null,
              activeModal: null
            }
          })
        } else {
          return this.eventEmitterService.emit({
            name: 'display-errors',
            value: {
              errors: {
                error: 'We could not complete your registration at the moment. Please try again'
              }
            }
          });
        }
      }
    });
  }

  transformFlatToNested(data: DynamicObjectType): DynamicObjectType {
    const result: DynamicObjectType = {};
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        const parts = key.split(/[\[\]]+/).filter(part => part.trim() !== '');
        const lastKey = parts.pop()!.replace(/\]$/, '');
        let nestedObj = result;

        for (const part of parts) {
          if (!nestedObj.hasOwnProperty(part)) {
            nestedObj[part] = {};
          }
          nestedObj = nestedObj[part];
        }

        nestedObj[lastKey] = data[key];
      }
    }

    return result;
  }

  async getOrganizedActivities(): Promise<any> {
    try {
      const response = await lastValueFrom(this.httpRequestService.get('/registration/activities'));
      if (response && response.success && response.data) {
        return response.data;
      }
      return {};
    } catch (e) {
      console.error(e);
      return {};
    }
  }

  async getAttendeeData(): Promise<AttendeeType> {
    try {
      const authSessionUser: any = await this.sessionService.getItem(this.authSessionUserKey);
      if (!empty(authSessionUser)) {
        if (
          isObject(authSessionUser)
          && !empty(authSessionUser['main_attendee_id'])
          && isString(authSessionUser['main_attendee_id'])
        ) {
          this.main_attendee_id = authSessionUser['main_attendee_id'];
        }
      }
      const query_param = {
        id: this.main_attendee_id
      }
      const response = await lastValueFrom(this.httpRequestService.post('/attendee', query_param));
      if (response && response.success && response.data) {
        return response.data;
      }
      return {} as AttendeeType;
    } catch (e) {
      console.error(e);
      return {} as AttendeeType;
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
  protected readonly count = count;
}
