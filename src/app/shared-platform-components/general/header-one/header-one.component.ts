import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import {ApiResponsePayload, AttendeeType, CurrentEventType, DynamicObjectType, RegistrationStatusTypes} from '@self-config/types';
import { date, empty, inArray, isArray, isObject, isString, reindex, strtolower, strtoupper, trim } from '@self-config/utils/auxiliary';
import Swiper from 'swiper';
import { SwiperContainer } from 'swiper/element';
import { SwiperOptions } from 'swiper/types';
import { UnableToAttendModalComponent } from '../../modals/unable-to-attend-modal/unable-to-attend-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LayoutService } from '../../../services/layout.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';
import { catchError, forkJoin, from, lastValueFrom, map, of, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-header-one',
  templateUrl: './header-one.component.html',
  styleUrls: ['./header-one.component.css']
})
export class HeaderOneComponent implements OnInit, AfterViewInit, OnDestroy {
  gallerySwiper?: Swiper;
  @ViewChild('gallerySwiperRef') gallerySwiperRef: ElementRef<SwiperContainer> | undefined;
  galleryConfig: SwiperOptions = {
    loop: true,
    enabled: true,
    autoHeight: true,
    autoplay: {
      delay: 3000,
      disableOnInteraction: false
    },
    slidesPerView: 1,
    slidesPerGroup: 1,
    navigation: {
      nextEl: '.header_one_gallery_control-next',
      prevEl: '.header_one_gallery_control-prev',
    },
  }
  days = 0;
  hours = 0;
  minutes = 0;
  seconds = 0;
  countdownTimer: any;
  $header_1_background_type: string = 'image';
  $header_1_background_color: string = '';
  $header_1_background_image: string = '';
  $header_1_display: string = '';
  $header_1_uploaded_image_height: number = 0;
  $header_1_uploaded_image_width: number = 0;
  selected_template_page: string = ''
  $content_styles: DynamicObjectType = {};
  $general_content_styles: DynamicObjectType = {};
  $general_template_data: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $header_1: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  $accent_color_1: string = '';
  $accent_color_2: string = '';
  $primary_color: string = '';
  $secondary_color: string = '';
  $headline_font: string = '';
  $button_font: string = '';
  $body_font: string = '';
  $header_1_container_styles: string = '';
  $site_pages_reindexed: any;
  $header_slide_gallery: string[] = [];
  edit_attendee_button_html: SafeHtml = '';
  register_button_html: SafeHtml = '';
  rsvp_no_link_html: SafeHtml = '';
  closed_registration_title_text: SafeHtml = '';
  closed_registration_sub_text: SafeHtml = '';
  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';
  show_register_now_button: boolean = false;
  show_login_button: boolean = false;
  save_and_complete_enabled: boolean = false;
  attendees_editable_by_logged_in_user: Array<AttendeeType> = [];
  hideCountDownContainer: boolean = false;
  registrationClosed: boolean = false;
  default_register_now_button_styles: DynamicObjectType = {};
  default_edit_attendee_button_styles: DynamicObjectType = {};
  header_1_counter_wrapper_styles: DynamicObjectType = {};
  showEditAttendeeDropdown: boolean = false;
  enabledRegisterNowButton: boolean = false;

  current_event: CurrentEventType = {} as CurrentEventType
  
  main_attendee: AttendeeType = {} as AttendeeType;
  shouldShowRsvpNoButton: boolean = false;
  hasRegistrationEnabled: boolean = false;
  use_default_fonts: boolean = true;
  currentTemplateGlobalStyles: DynamicObjectType = {};
  lastedUpdatedGlobalStyling: number = 0;
  currentTemplateLastUpdated: number = 0;

  header_1_group_content_type = 'carousel';
  header_1_content_switch_text: SafeHtml = '';
  header_1_image_content_switch_html: SafeHtml = '';
  header_1_content_switch_video: SafeUrl = '';

  constructor(
    private baseService: BaseService,
    private router: Router,
    private modalService: NgbModal,
    private layoutService: LayoutService,
    private appPagesAccessService: AppPagesAccessService,
    private sessionService: SessionService,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private eventEmitterService: EventEmitterService,
  ) {
  }

  async ngOnInit(): Promise<void> {
    this.shouldShowRsvpNoButton = this.appPagesAccessService.hasRSVPNOPageEnabled;
    this.enabledRegisterNowButton = this.appPagesAccessService.hasRegistrationEnabled;
    this.hasRegistrationEnabled = this.appPagesAccessService.hasRegistrationEnabled;
    this.fetchEditableAttendeeList();
    await this.buildTemplateData();
    this.clockCountDown();
    
    this.route.queryParams.subscribe(params => {
      const emailFromUrl = !empty(params['email']) ? decodeURIComponent(params['email']) : '';
      const rsvpNoActionFromUrl = !empty(params['rsvp_no_action']) ? params['rsvp_no_action'] : '';
      if (
        emailFromUrl
        && rsvpNoActionFromUrl
        && !empty(emailFromUrl)
        && !empty(rsvpNoActionFromUrl)
      ) {
        const params = {
          email: emailFromUrl
        }

        this.rsvpNoLoad(params);
      }
    });
  }

  ngAfterViewInit(): void {
    this.gallerySwiper = this.gallerySwiperRef?.nativeElement.swiper;
    // setTimeout(() => {
    //   // Build Edit Button Styles
    //   const edit_button_container = document.querySelector('.edit_attendee_button_container');
    //   if (edit_button_container) {
    //     const buttons = edit_button_container.querySelectorAll('button');
    //     const edit_attendee_button_styles: DynamicObjectType = (!empty(this.$content_styles) && !empty(this.$content_styles['edit_attendee_button']) && isObject(this.$content_styles['edit_attendee_button'])) ? this.createObjectStylesGroup(this.$content_styles['edit_attendee_button']) : ((!empty(this.$general_content_styles) && !empty(this.$general_content_styles['edit_attendee_button']) && isObject(this.$general_content_styles['edit_attendee_button'])) ? this.createObjectStylesGroup(this.$general_content_styles['edit_attendee_button']) : {});
    //     let element_styles: DynamicObjectType = {};
    //     if (
    //       edit_attendee_button_styles
    //       && !empty(edit_attendee_button_styles)
    //       && isObject(edit_attendee_button_styles)
    //     ) {
    //       element_styles = edit_attendee_button_styles;
    //     } else if (
    //       this.default_edit_attendee_button_styles
    //       && !empty(this.default_edit_attendee_button_styles)
    //       && isObject(this.default_edit_attendee_button_styles)
    //     ) {
    //       element_styles = this.default_edit_attendee_button_styles;
    //     }

    //     if (
    //       element_styles
    //       && !empty(element_styles)
    //       && buttons
    //     ) {
    //       buttons.forEach((button: HTMLButtonElement) => {
    //         Object.assign(button.style, element_styles);
    //       });
    //     }
    //   }

    //   // Build Register Now Button Styles
    //   const register_button_container = document.querySelector('.register_now_button_container');
    //   if (register_button_container) {
    //     const buttons = register_button_container.querySelectorAll('button');
    //     const register_button_styles: DynamicObjectType = (!empty(this.$content_styles) && !empty(this.$content_styles['header_1_register_button']) && isObject(this.$content_styles['header_1_register_button'])) ? this.createObjectStylesGroup(this.$content_styles['header_1_register_button']) : {};
    //     let element_styles: DynamicObjectType = {};
    //     if (
    //       register_button_styles
    //       && !empty(register_button_styles)
    //       && isObject(register_button_styles)
    //     ) {
    //       element_styles = register_button_styles;
    //     } else if (
    //       this.default_register_now_button_styles
    //       && !empty(this.default_register_now_button_styles)
    //       && isObject(this.default_register_now_button_styles)
    //     ) {
    //       element_styles = this.default_register_now_button_styles;
    //     }

    //     if (
    //       element_styles
    //       && !empty(element_styles)
    //       && buttons
    //     ) {
    //       buttons.forEach((button: HTMLButtonElement) => {
    //         Object.assign(button.style, element_styles);
    //       });
    //     }
    //   }
    // }, 300);
  }

  ngOnDestroy(): void {
    clearInterval(this.countdownTimer);
  }

  async buildTemplateData() {
    const authButtons = await this.layoutService.getAuthButtons();
    this.show_login_button = authButtons.show_login_button;
    this.show_register_now_button = authButtons.show_register_now_button;
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.$current_template_data = await this.baseService.selectedPageTemplateData();
    this.current_event = await this.baseService.currentEvent();
    this.selected_template_page = await this.baseService.selectedTemplatePage();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});
    this.$general_template_design_settings = !empty(this.$current_template_data) && !empty(this.$current_template_data['general']) ? this.$current_template_data['general'] : {};
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();
    this.registrationClosed = await this.appPagesAccessService.isRegistrationClosed() as boolean || false;
    this.default_edit_attendee_button_styles['background'] = 'transparent';
    const default_header_1_counter_wrapper_styles: DynamicObjectType = {};
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;

    this.$header_1 = !empty(this.$current_template_data) && !empty(this.$current_template_data['header_1']) ? this.$current_template_data['header_1'] : (!empty(this.$general_template_design_settings) && !empty(this.$general_template_design_settings['header_1']) ? this.$general_template_design_settings['header_1'] : {});
    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.$primary_color = currentTemplateGlobalStyles['primary_color'];
        this.default_edit_attendee_button_styles['border'] = this.$primary_color;
        this.default_edit_attendee_button_styles['color'] = this.$primary_color;
        default_header_1_counter_wrapper_styles['color'] = this.$primary_color;
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.$headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.$button_font = currentTemplateGlobalStyles['button_font'];
        if (empty(this.use_default_fonts)) {
          this.default_register_now_button_styles['font-family'] = this.$button_font;
          this.default_edit_attendee_button_styles['font-family'] = this.$button_font;
        }
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.$headline_font = currentTemplateGlobalStyles['body_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.$secondary_color = currentTemplateGlobalStyles['secondary_color'];
        this.default_register_now_button_styles['color'] = this.$secondary_color;
        default_header_1_counter_wrapper_styles['background'] = this.$secondary_color;
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.$accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
        this.default_register_now_button_styles['border'] = this.$accent_color_2;
        this.default_register_now_button_styles['background'] = this.$accent_color_2;
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_1'])) {
        this.$accent_color_1 = currentTemplateGlobalStyles['accent_color_1'];
      }
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['last_updated'])) {
      this.currentTemplateLastUpdated = this.$current_template_data['last_updated'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['last_updated'])) {
      this.currentTemplateLastUpdated = this.$general_template_data['last_updated'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background_type'])) {
      this.$header_1_background_type = this.$current_template_data['header_1_style']['background_type'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background_type'])) {
      this.$header_1_background_type = this.$general_template_data['header_1_style']['background_type'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['display'])) {
      this.$header_1_display = this.$current_template_data['header_1_style']['display'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['display'])) {
      this.$header_1_display = this.$general_template_data['header_1_style']['display'];
    }
    
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.$content_styles = this.$current_template_data['content_styles'];
    }
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['content_styles'])) {
      this.$general_content_styles = this.$general_template_data['content_styles'];
    }

    if (
      !empty(this.$current_template_data)
      && !empty(this.$current_template_data['general'])
      && !empty(this.$current_template_data['header_1_counter_wrapper'])
    ) {
      this.header_1_counter_wrapper_styles = this.$content_styles['header_1_counter_wrapper'];
    } else if (
      !empty(this.$general_content_styles)
      && !empty(this.$general_content_styles['header_1_counter_wrapper'])
    ) {
      this.header_1_counter_wrapper_styles = this.$general_content_styles['header_1_counter_wrapper'];
    } else if (!empty(default_header_1_counter_wrapper_styles)) {
      this.header_1_counter_wrapper_styles = default_header_1_counter_wrapper_styles;
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-color'])) {
      this.$header_1_background_color = this.$current_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-color'])) {
      this.$header_1_background_color = this.$general_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$accent_color_1)) {
      this.$header_1_background_color = this.$accent_color_1;
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-image'])) {
      this.$header_1_background_image = this.baseService.replaceUrlWithCloudFrontUrl(this.$current_template_data['header_1_style']['background-image']);
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-image'])) {
      this.$header_1_background_image = this.baseService.replaceUrlWithCloudFrontUrl(this.$general_template_data['header_1_style']['background-image']);
    } else if (!empty(this.$general_template_design_settings['header_1']) && !empty(this.$general_template_design_settings['header_1']['background_image'])) {
      this.$header_1_background_image = this.baseService.replaceUrlWithCloudFrontUrl(this.$general_template_design_settings['header_1']['background_image']);
    }


    this.$header_1_container_styles = !empty(this.$header_1_display) ? `display: ${this.$header_1_display};` : "";
    if (!empty(this.$header_1_background_type)) {
      if (this.$header_1_background_type === 'solid-color' && !empty(this.$header_1_background_color)) {
        this.$header_1_container_styles += `background: ${this.$header_1_background_color};`
      } else if (this.$header_1_background_type === 'image' && !empty(this.$header_1_background_image)) {
        this.$header_1_container_styles += `background: url(${this.$header_1_background_image}); background-repeat: no-repeat; background-size: 100%;${!empty(this.$header_1_background_color) ? 'background-color: ' + this.$header_1_background_color + ';' : ''}`;
      }
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$header_1_uploaded_image_width = this.$current_template_data['header_1_style']['uploaded_image_width'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$header_1_uploaded_image_width = this.$general_template_data['header_1_style']['uploaded_image_width'];
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$header_1_uploaded_image_height = this.$current_template_data['header_1_style']['uploaded_image_height'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$header_1_uploaded_image_height = this.$general_template_data['header_1_style']['uploaded_image_height'];
    }

    this.$site_pages_reindexed = !empty($current_client_event_template) && !empty($current_client_event_template['site_pages']) && isArray($current_client_event_template['site_pages']) ? reindex($current_client_event_template['site_pages'], 'slug') : {};

    if (!empty(this.$current_template_data['header_gallery'])) {
      const $header_slide_gallery = this.$current_template_data['header_gallery'];
      this.$header_slide_gallery = Object.values($header_slide_gallery).filter((image) => !empty(image)) as string[];
    } else if (!empty(this.$general_template_data['header_gallery'])) {
      const $header_slide_gallery = this.$general_template_data['header_gallery'];
      this.$header_slide_gallery = Object.values($header_slide_gallery).filter((image) => !empty(image)) as string[];
    }

    if (empty(this.$header_slide_gallery) && !empty(this.$general_template_design_settings['header_1']) && !empty(this.$general_template_design_settings['header_1']['slider_images'])) {
      this.$header_slide_gallery = Object.values(this.$general_template_design_settings['header_1']['slider_images']).filter(image => !empty(image)) as string[];
    }

    if ((!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['edit_attendee_button_html']))) {
      this.edit_attendee_button_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['edit_attendee_button_html']);
    } else if ((!empty(this.$general_template_data['header_1']) && !empty(this.$general_template_data['header_1']['edit_attendee_button_html']))) {
      this.edit_attendee_button_html = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_1']['edit_attendee_button_html']);
    }

    if ((!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['register_button_html']))) {
      this.register_button_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['register_button_html']);
    } else if ((!empty(this.$general_template_data['header_1']) && !empty(this.$general_template_data['header_1']['register_button_html']))) {
      this.register_button_html = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_1']['register_button_html']);
    }

    if ((!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['rsvp_no_link_html']))) {
      this.rsvp_no_link_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['rsvp_no_link_html']);
    } else if ((!empty(this.$general_template_data['header_1']) && !empty(this.$general_template_data['header_1']['rsvp_no_link_html']))) {
      this.rsvp_no_link_html = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_1']['rsvp_no_link_html']);
    }

    if ((!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['closed_registration_title_text']))) {
      this.closed_registration_title_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['closed_registration_title_text']);
    } else if ((!empty(this.$general_template_data['header_1']) && !empty(this.$general_template_data['header_1']['closed_registration_title_text']))) {
      this.closed_registration_title_text = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_1']['closed_registration_title_text']);
    }

    if ((!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['closed_registration_sub_text']))) {
      this.closed_registration_sub_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['closed_registration_sub_text']);
    } else if ((!empty(this.$general_template_data['header_1']) && !empty(this.$general_template_data['header_1']['closed_registration_sub_text']))) {
      this.closed_registration_sub_text = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_1']['closed_registration_sub_text']);
    }

    if (isString(this.$current_template_data['slide_previous_icon']) && !empty(trim(this.$current_template_data['slide_previous_icon']))) {
      this.slide_previous_icon = this.$current_template_data['slide_previous_icon']
    } else if (isString(this.$general_template_data['slide_previous_icon']) && !empty(trim(this.$general_template_data['slide_previous_icon']))) {
      this.slide_previous_icon = this.$general_template_data['slide_previous_icon']
    }
    
    if (isString(this.$current_template_data['slide_next_icon']) && !empty(trim(this.$current_template_data['slide_next_icon']))) {
      this.slide_next_icon = this.$current_template_data['slide_next_icon']
    } else if (isString(this.$general_template_data['slide_next_icon']) && !empty(trim(this.$general_template_data['slide_next_icon']))) {
      this.slide_next_icon = this.$general_template_data['slide_next_icon']
    }

    if (!empty(this.$current_template_data['header_1_media_group_content_type'])) {
      this.header_1_group_content_type = this.$current_template_data['header_1_media_group_content_type'];
    }

    if (!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['header_1_content_switch_text'])) {
      this.header_1_content_switch_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['header_1_content_switch_text']);
    }

    if (!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['header_1_image_content_switch_html'])) {
      this.header_1_image_content_switch_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['header_1_image_content_switch_html']);
    }

    if (!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['header_1_content_switch_video'])) {
      this.header_1_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['header_1']['header_1_content_switch_video']);
    }
  }

  async fetchEditableAttendeeList() {
    try {
      const authSessionUser = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
      let logged_in_attendee_id = '';
      if (!empty(authSessionUser)) {
        if (
          isObject(authSessionUser)
          && !empty(authSessionUser['logged_in_attendee_id'])
          && isString(authSessionUser['logged_in_attendee_id'])
        ) {
          logged_in_attendee_id = authSessionUser['logged_in_attendee_id']
        }
      }
      const response = await lastValueFrom(this.apiService.getAttendeeById(logged_in_attendee_id));
      if (
        !empty(response)
        && !empty(response.success)
        && !empty(response.data)
      ) {
        const attendee: AttendeeType = response.data as AttendeeType;
        if (
          attendee
          && !empty(attendee)
          && !empty(attendee.id)
          && !empty(attendee.email)
        ) {
          this.main_attendee = attendee;
          Promise.all([
            this.appPagesAccessService.allowedToUpdateRegistrationAfterRegistered(),
            this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature(),
            this.baseService.currentEvent()
          ]).then(async ([can_resubmit_registration_after_registered, has_save_and_complete_enabled, current_event]) => {
            const enabled_authentication = !(
              this.current_event
              && !empty(this.current_event)
              && !empty(this.current_event['attendee_authentication_types'])
              && isArray(this.current_event['attendee_authentication_types'])
              && this.current_event['attendee_authentication_types'].indexOf('none') > -1
            );

            if (
              !empty(attendee.registration_status)
              && strtoupper(attendee.registration_status) === RegistrationStatusTypes.STATUS_IN_PROGRESS
              || (
                can_resubmit_registration_after_registered
                && strtoupper(attendee.registration_status) === RegistrationStatusTypes.STATUS_REGISTERED
              )
            ) {
              this.attendees_editable_by_logged_in_user.push(attendee);
              if (!enabled_authentication) {
                if (
                  !(
                    !has_save_and_complete_enabled
                    && (
                      !empty(attendee.registration_status)
                      && strtoupper(attendee.registration_status) === RegistrationStatusTypes.STATUS_IN_PROGRESS
                    )
                  )
                ) {
                  if (!(
                    can_resubmit_registration_after_registered
                    && strtoupper(attendee.registration_status) === RegistrationStatusTypes.STATUS_REGISTERED
                  )) {
                    this.enabledRegisterNowButton = false;
                  }
                }
              }
            } else if (!enabled_authentication) {
              if (
                !(
                  !has_save_and_complete_enabled
                  && (
                    !empty(attendee.registration_status)
                    && strtoupper(attendee.registration_status) === RegistrationStatusTypes.STATUS_IN_PROGRESS
                  )
                )
              ) {
                this.enabledRegisterNowButton = false;
              }

              if (
                !empty(attendee.registration_status)
                && strtoupper(attendee.registration_status) === RegistrationStatusTypes.STATUS_UNREGISTERED
              ) {
                this.enabledRegisterNowButton = true;
              }
            }

            if (enabled_authentication) {
              const search_param: DynamicObjectType = {
                search: {
                  $and: [
                    {
                      cc_email: {
                        $eq: attendee.email
                      },
                      registration_status: { $in: [RegistrationStatusTypes.STATUS_UNREGISTERED, RegistrationStatusTypes.STATUS_IN_PROGRESS] },
                    },
                    {
                      $or: [
                        { invitation_id: { $not: { $exists: true } } },
                        { invitation_id: { $in: ['', false, null] } },
                      ],
                    },
                  ],
                },
              }
              const response = await lastValueFrom(this.apiService.fetchAllAttendeesByParams(search_param))
              if (
                !empty(response)
                && !empty(response.success)
                && !empty(response.data)
                && !empty(response.data['records'])
                && isArray(response.data['records'])
              ) {
                this.attendees_editable_by_logged_in_user = [
                  ...this.attendees_editable_by_logged_in_user,
                  ...response.data['records']
                ];
              }
            }
          });
        }
      }
    } catch (error) {
      console.error('An error occurred fetching editable attendee list. Ref: ', error);
    }
  }

  async navigateToAttendeeRegisterNow(attendee_id: string) {
    if (!empty(attendee_id)) {
      const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
      let main_attendee_id = attendee_id;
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

      return this.router.navigateByUrl('/registration/personal_information')
    }
    return false;
  }

  toggleEditableAttendeeList() {
    this.showEditAttendeeDropdown = !this.showEditAttendeeDropdown;
  }

  clockCountDown() {
    if (!empty(this.current_event)) {
      this.countdownTimer = setInterval(() => {
        const now = new Date().getTime();
        const startDate = this.current_event['start'] ? (this.current_event['start'] as string).replace(/-/g, "/") : '';
        const startTime = this.current_event['start_time']
        const countDownDate = new Date(`${startDate} ${startTime}`).getTime();
        const timeleft = countDownDate - now;
        if (timeleft > 0) {
          this.days = Math.floor(timeleft / (1000 * 60 * 60 * 24));
          this.hours = Math.floor((timeleft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          this.minutes = Math.floor((timeleft % (1000 * 60 * 60)) / (1000 * 60));
          this.seconds = Math.floor((timeleft % (1000 * 60)) / 1000);
        } else {
          clearInterval(this.countdownTimer);
          this.hideCountDownContainer = true;
        }
      }, 1000);
    }
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    if (
      !empty(contentStyles)
      && isObject(contentStyles)
    ) {
      Object.keys(contentStyles).forEach((prop) => {
        if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
          if (prop === 'border') {
            itemStyles += `border-color: ${contentStyles[prop]}; border-style: solid; border-width: 1px;`;
          } else {
            itemStyles += `${prop}: ${contentStyles[prop]};`;
          }
        }
      })
      if (!empty(itemStyles)) {
        return this.baseService.bypassSecurityTrustStyle(itemStyles);
      } else {
        return '';
      }
    }

    return '';
  }

  createObjectStylesGroup(contentStyles: { [x: string]: any; }): DynamicObjectType {
    let itemStyles: DynamicObjectType = {};
    if (
      !empty(contentStyles)
      && isObject(contentStyles)
    ) {
      Object.keys(contentStyles).forEach((prop) => {
        if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
          if (prop === 'border') {
            itemStyles['border-color'] = contentStyles[prop];
            itemStyles['border-style'] = 'solid';
            itemStyles['border-width'] = '1px';
          } else {
            itemStyles[prop] = contentStyles[prop];
          }
        }
      });
      if (!empty(itemStyles) && isObject(itemStyles)) {
        return itemStyles;
      } else {
        return {};
      }
    }

    return {};
  }

  rsvpNoLoad(params?: DynamicObjectType) {
    const rsvpNo = this.modalService.open(UnableToAttendModalComponent, {
      animation: true,
      centered: false,
      backdrop: 'static',
      keyboard: false,
      modalDialogClass: 'custom-modal',
    });
    if (!empty(params) && isObject(params)) {
      rsvpNo.componentInstance.data = params;
    }
  }
  async rsvpNo(params?: DynamicObjectType) {
    const isLoggedIn = await this.baseService.isLoggedIn();
    if (isLoggedIn && !empty(this.main_attendee) && this.main_attendee.email) {
      return this.submitRsvpNo();
    }
    const rsvpNo = this.modalService.open(UnableToAttendModalComponent, {
      animation: true,
      centered: false,
      backdrop: 'static',
      keyboard: false,
      modalDialogClass: 'custom-modal',
    });
    if (!empty(params) && isObject(params)) {
      rsvpNo.componentInstance.data = params;
    }
  }
  
  submitRsvpNo() {
    const formData = {
      email: this.main_attendee?.email,
    }
    // pass the form data
    // call the endpoint for rsvpNo
    this.apiService.rsvp_no(formData).subscribe({
        next: ({data}) => {
          //if the attendee data.id isn't empty and the registration status is RSVP No, take them to the rsvp NO page.
          const attendee = data.attendee
          const attendee_id = data.attendee.id
          const registration_status = data.attendee.registration_status
          if (attendee && attendee_id && registration_status === "RSVP-NO") {
            return this.router.navigate(["/rsvp_no"])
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
  
  
  async navigateToRegisterNow() {
    const can_resubmit_registration_after_registered: boolean = await this.appPagesAccessService.allowedToUpdateRegistrationAfterRegistered();
    const can_update_registration_status_from_rsvp_no: boolean = await this.appPagesAccessService.allowedToChangeRegistrationFromRSVPNoToRegistered();
    const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
    if (!empty(authSessionUser) && isObject(authSessionUser)) {
        let newSessionUser = {
          ...authSessionUser,
          main_attendee_id: ''
        };

        const isLoggedIn = await this.baseService.isLoggedIn();
        
        const enabled_authentication = !(
          this.current_event
          && !empty(this.current_event)
          && !empty(this.current_event['attendee_authentication_types'])
          && isArray(this.current_event['attendee_authentication_types'])
          && this.current_event['attendee_authentication_types'].indexOf('none') > -1
        );
        if(
          !enabled_authentication
          && isLoggedIn
          &&  (
          isObject(newSessionUser)
          && !empty(newSessionUser['logged_in_attendee_id'])
          && isString(newSessionUser['logged_in_attendee_id'])
          )
        ){
          newSessionUser = {
            ...newSessionUser,
            main_attendee_id: newSessionUser['logged_in_attendee_id'],
          };
        }
        
        await this.sessionService.setUser(newSessionUser);
    } else {
      let newSessionUser = {
        main_attendee_id: ''
      };
      await this.sessionService.setUser(newSessionUser);
    }
    return new Promise(async (resolve, reject) => {
      const attendeeDataParam = await this.apiService.fetchGuardAttendee();
      const attendeeData: AttendeeType = (attendeeDataParam && attendeeDataParam.data) ? attendeeDataParam.data : {} as AttendeeType;
      let canViewPersonalInfoPage = false;
      if (
        attendeeData
        && !empty(attendeeData)
      ) {
        if (
          !empty(attendeeData['registration_status'])
          && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
        ) {
          if (can_resubmit_registration_after_registered) {
            canViewPersonalInfoPage = true;
          } else {
            canViewPersonalInfoPage = false;
          }
        } else if (
          !empty(attendeeData['registration_status'])
          && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_RSVP_NO
        ) {
          if (can_update_registration_status_from_rsvp_no) {
            canViewPersonalInfoPage = true;
          } else {
            canViewPersonalInfoPage = false;
          }
        } else {
          canViewPersonalInfoPage = true;
        }
      } else {
        // Setting to true because it's seen as new registration
        canViewPersonalInfoPage = true;
      }

      if (canViewPersonalInfoPage) {
        const url = '/registration/personal_information';
        const newUrl = `${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}`;
        return resolve(this.baseService.window.location.href = newUrl);
      } else {
        const registration_error_message = `Your RSVP has already been received. To change your registration status or for any question, please contact us at <a style="color: #337ab7" href="${this.current_event
          && isString(this.current_event.administrator_email)
          && !empty(trim(this.current_event.administrator_email))
            ? `mailto:${this.current_event.administrator_email}`
            : '#'
          }" target="_blank">${this.current_event.administrator_email
          }</a> for assistance.`;

        this.eventEmitterService.emit({
          name: 'display-errors',
          value: {
            errors: {
              error: registration_error_message
            }
          }
        });
      }

      return resolve(false);
    });
  }

  protected readonly empty = empty
  protected readonly isString = isString
  protected readonly is_array = isArray
  protected readonly isObject = isObject
  protected readonly in_array = inArray
  protected readonly custom_date = date
  protected readonly strtoupper = strtoupper
  protected readonly strtolower = strtolower;
}
