import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { SafeStyle } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { AuthService } from '@self-config/services/auth.service';
import { BaseService } from '@self-config/services/base.service';
import { SessionService } from '@self-config/services/session.service';
import { ApiService } from 'src/app/services/api.service';
import { DynamicObjectType, CurrentEventType, AttendeeType, CurrentClientEventTemplateType, CurrentTemplateGlobalStylesType } from '@self-config/types';
import { empty, inArray, isArray, isBoolean, isObject, isString, reindex, strtolower, strtoupper, trim, underscore } from '@self-config/utils/auxiliary';
import { EventDetailsHeadingComponent } from 'src/app/shared-platform-components/event-details-heading/event-details-heading.component';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.css']
})
export class RegistrationComponent implements OnInit {
  @ViewChild(EventDetailsHeadingComponent) eventDetailsHeadingComponent?: EventDetailsHeadingComponent
  attendeeDataKey: string = import.meta.env['NG_APP_AUTH_ATTENDEE_DATA_KEY'] || "";
  selected_page_template_data: DynamicObjectType = {};
  selected_template_page: string = "";
  classesObj: DynamicObjectType = {
    '/registration/personal_information': 'personal_information',
    '/registration/time_slots': 'time_slots',
    '/registration/attendee_selection': 'attendee_selection',
    '/registration/travel': 'travel_information',
    '/registration/guest': 'guest_information',
    '/registration/hotel': 'hotel_information',
    '/registration/activities': 'activities',
    '/registration/schedule': 'schedule',
  }
  page_container_class = "personal_information";
  current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  registration_navs: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  has_guest_options: boolean = false;
  attendee: AttendeeType = {} as AttendeeType;
  isMainAttendee: boolean = false;
  isLoggedIn: boolean = false;
  attendee_first_name: string = "";
  attendee_last_name: string = "";
  attendee_email: string = "";
  guestRegistrationEnabled: boolean = false;
  eligibleForActivityRegistration: boolean = true;
  eligibleForHotelRegistration: boolean = true;

  primary_color: string = '';
  secondary_color: string = '';
  accent_color_1: string = '';
  accent_color_2: string = '';
  neutral_color_1: string = '';
  neutral_color_2: string = '';
  headline_font: string = '';
  button_font: string = '';
  default_header_name_styles: DynamicObjectType = {};
  default_header_email_styles: DynamicObjectType = {};
  default_active_registration_tab_styles: DynamicObjectType = {};
  default_registration_tab_styles: DynamicObjectType = {};
  active_registration_tab_styles: DynamicObjectType = {};
  registration_tab_styles: DynamicObjectType = {};
  body_container_styles: DynamicObjectType = {};
  completed_personal_info: boolean = false;
  completed_time_slots_info: boolean = false;
  completed_attendee_selection_info: boolean = false;
  completed_travel_info: boolean = false;
  completed_guest_info: boolean = false;
  completed_hotel_info: boolean = false;
  completed_activities_info: boolean = false;
  content_styles: DynamicObjectType = {};
  registration_header_section_top_name_text_container_styles: DynamicObjectType = {};
  registration_header_section_top_email_text_container_styles: DynamicObjectType = {};

  use_default_fonts: boolean = true;
  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  assigned_attendee_selection_page_constraint: boolean = false;
  assigned_time_slot_page_constraint: boolean = false;

  constructor(
    private baseService: BaseService,
    private sessionService: SessionService,
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private appPagesAccessService: AppPagesAccessService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private layoutService: LayoutService
  ) {}

  async ngOnInit(): Promise<void> {
    this.current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.current_event = await this.baseService.currentEvent();
    this.selected_template_page = await this.sessionService.getItem('selected_template_page');
    this.isLoggedIn = await this.authService.isLoggedIn();
    // Fetch attendee data on init
    const attendeeDataParam = await this.apiService.fetchGuardAttendee();
    const attendeeData: AttendeeType = (attendeeDataParam && attendeeDataParam.data) ? attendeeDataParam.data : {} as AttendeeType;
    this.attendee = attendeeData;
    this.lastedUpdatedGlobalStyling = !empty(this.current_client_event_template) && !empty(this.current_client_event_template['lasted_updated_global_styling']) ? this.current_client_event_template['lasted_updated_global_styling'] : 0;

    this.fetchAttendee();
    this.buildTemplateData();
  }

  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    const reIndexedNav = reindex(this.current_client_event_template.site_pages, 'slug');
    const registration_nav = reIndexedNav['registration'];
    if (registration_nav && registration_nav.sub_nav_items) {
      this.registration_navs = reindex(registration_nav.sub_nav_items, 'slug')
    }
    if (!empty(this.current_event) && !empty(this.current_event['has_guest_options']) && strtoupper(this.current_event['has_guest_options']) == 'YES') {
      this.has_guest_options = true;
    }

    if (
      empty(this.attendee) &&
      empty(this.guestRegistrationEnabled) &&
      !empty(this.has_guest_options)
    ) {
      this.guestRegistrationEnabled = true;
    }

    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const default_body_container_styles: DynamicObjectType = {};
    this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
    if (
      currentTemplateGlobalStyles
      && !empty(currentTemplateGlobalStyles)
      && isObject(currentTemplateGlobalStyles)
    ) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
        this.default_active_registration_tab_styles['color'] = this.primary_color;
        this.default_registration_tab_styles['color'] = this.primary_color;
        this.default_active_registration_tab_styles['border'] = this.primary_color;
        this.default_registration_tab_styles['border'] = this.primary_color;
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
        this.default_header_name_styles['color'] = this.secondary_color;
        this.default_registration_tab_styles['background'] = this.secondary_color;
        default_body_container_styles['background'] = this.secondary_color;
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_1'])) {
        this.accent_color_1 = currentTemplateGlobalStyles['accent_color_1'];
        this.default_header_email_styles['color'] = this.accent_color_1;
        this.default_active_registration_tab_styles['background'] = this.accent_color_1;
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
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
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    if (
      !empty(this.selected_page_template_data)
    ) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
    }

    const content_styles = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['content_styles']) ? this.selected_page_template_data['content_styles'] : {};
    this.content_styles = content_styles;
    if (
      content_styles
      && !empty(content_styles)
    ) {
      this.$content_styles = content_styles;
      if (!empty(content_styles['active_registration_tab'])) {
        this.active_registration_tab_styles = content_styles['active_registration_tab'];
      } else if (!empty(this.default_active_registration_tab_styles)) {
        this.active_registration_tab_styles = this.default_active_registration_tab_styles;
      }

      if (!empty(content_styles['registration_tab'])) {
        this.registration_tab_styles = content_styles['registration_tab'];
      } else if (!empty(this.default_registration_tab_styles)) {
        this.registration_tab_styles = this.default_registration_tab_styles;
      }

      if (!empty(content_styles['body_container'])) {
        this.body_container_styles = content_styles['body_container'];
      } else if (!empty(default_body_container_styles)) {
        this.body_container_styles = default_body_container_styles;
      }

      if (!empty(content_styles['registration_header_section_top_name_text_container'])) {
        this.registration_header_section_top_name_text_container_styles = content_styles['registration_header_section_top_name_text_container'];
      }
      if (!empty(content_styles['registration_header_section_top_email_text_container'])) {
        this.registration_header_section_top_email_text_container_styles = content_styles['registration_header_section_top_email_text_container'];
      }
    }
  }

  getClasses() {
    this.router.events.subscribe(async (event) => {
      if (event instanceof NavigationEnd) {
        if (isPlatformBrowser(this.platformId)) {
          window.scrollTo(0, 0);
        }
        const currentPageUrlSearch = await this.baseService.currentPageUrl();
        const currentPageUrl = currentPageUrlSearch ? currentPageUrlSearch.split('?')[0] : "/registration/personal_information";
        this.page_container_class = this.classesObj[currentPageUrl] ? this.classesObj[currentPageUrl] : 'personal_information';
      }
    })
  }

  async activate() {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo(0, 0);
    }
    if (this.eventDetailsHeadingComponent) {
      this.eventDetailsHeadingComponent.buildTemplateData();
    }
    const currentPageUrlSearch = await this.baseService.currentPageUrl();
    const currentPageUrl = currentPageUrlSearch ? currentPageUrlSearch.split('?')[0] : "/registration/personal_information";
    this.page_container_class = this.classesObj[currentPageUrl] ? this.classesObj[currentPageUrl] : 'personal_information';
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    if (!empty(contentStyles) && isObject(contentStyles)) {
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
    } else {
      return '';
    }
  }

  navigateToRegistrationPage(requestedPage: string = '') {
    if (
      requestedPage
      && !empty(requestedPage)
      && !empty(this.page_container_class)
    ) {
      switch (requestedPage) {
        case 'personal_information':
          if (
            this.page_container_class !== 'personal_information'
            && this.completed_personal_info === true
          ) {
            this.router.navigateByUrl('/registration/personal_information');
          }
          break;
        case 'time_slots':
          if (
            this.page_container_class !== 'time_slots'
            && this.completed_personal_info === true
          ) {
            this.router.navigateByUrl('/registration/time_slots');
          }
          break;
          case 'attendee_selection':
          if (
            this.page_container_class !== 'attendee_selection'
            && this.completed_personal_info === true
          ) {
            this.router.navigateByUrl('/registration/attendee_selection');
          }
          break;
        case 'travel':
          if (
            this.page_container_class !== 'travel_information'
            && this.completed_travel_info === true
          ) {
            this.router.navigateByUrl('/registration/travel');
          }
          break;
        case 'guest':
          if (
            this.page_container_class !== 'guest_information'
            && this.completed_guest_info === true
          ) {
            this.router.navigateByUrl('/registration/guest');
          }
          break;
        case 'hotel':
          if (
            this.page_container_class !== 'hotel_information'
            && this.completed_hotel_info === true
          ) {
            this.router.navigateByUrl('/registration/hotel');
          }
          break;
        case 'activities':
          if (
            this.page_container_class !== 'activities'
            && this.completed_activities_info === true
          ) {
            this.router.navigateByUrl('/registration/activities');
          }
          break;
        case 'schedule':
          if (
            this.page_container_class !== 'schedule'
            && this.completed_personal_info === true
          ) {
            this.router.navigateByUrl('/registration/schedule');
          }
          break;
        default:
          break;
      }
    }
  }
  
  fetchAttendee() {
    this.apiService.fetchAttendee();
    return this.apiService.attendee.subscribe({
      next: async (attendee) => {
        if (!empty(attendee)) {
          this.guestRegistrationEnabled = await this.appPagesAccessService.getGuestRegistrationEnabled(attendee);
          this.eligibleForActivityRegistration = await this.appPagesAccessService.getEligibleForActivitiesRegistration(attendee);
          this.eligibleForHotelRegistration = await this.appPagesAccessService.getEligibleForHotelRegistration(attendee);
          this.attendee = attendee;
          if (!empty(attendee.first_name)) {
            this.attendee_first_name = attendee.first_name;
          }
          if (!empty(attendee.last_name)) {
            this.attendee_last_name = attendee.last_name;
          }
          if (!empty(attendee.email)) {
            this.attendee_email = attendee.email;
          }

          const completed_personal_info: any = attendee.hasOwnProperty('completed_personal_information')
            ? attendee['completed_personal_information']
            : (
              attendee.hasOwnProperty('completed_personal_info')
                ? attendee['completed_personal_info']
                : ''
            );
          const completed_time_slots_info: any = attendee.hasOwnProperty('completed_time_slots_information')
            ? attendee['completed_time_slots_information']
            : (
              attendee.hasOwnProperty('completed_time_slots_info')
                ? attendee['completed_time_slots_info']
                : ''
            );
          const completed_attendee_selection_info: any = attendee.hasOwnProperty('completed_attendee_selection_information')
            ? attendee['completed_attendee_selection_information']
            : (
              attendee.hasOwnProperty('completed_attendee_selection_info')
                ? attendee['completed_attendee_selection_info']
                : ''
            );
          const completed_travel_info: any = attendee.hasOwnProperty('completed_travel_information')
            ? attendee['completed_travel_information']
            : (
              attendee.hasOwnProperty('completed_travel_info')
                ? attendee['completed_travel_info']
                : ''
            );
          const completed_guest_info: any = attendee.hasOwnProperty('completed_guest_information')
            ? attendee['completed_guest_information']
            : (
              attendee.hasOwnProperty('completed_guest_info')
                ? attendee['completed_guest_info']
                : ''
            );
          const completed_hotel_info: any = attendee.hasOwnProperty('completed_hotel_information')
            ? attendee['completed_hotel_information']
            : (
              attendee.hasOwnProperty('completed_hotel_info')
                ? attendee['completed_hotel_info']
                : ''
            );
          const completed_activities_info: any = attendee.hasOwnProperty('completed_activities_information')
            ? attendee['completed_activities_information']
            : (
              attendee.hasOwnProperty('completed_activities_info')
                ? attendee['completed_activities_info']
                : ''
            );

          const assigned_attendee_selection_page_constraint = attendee.hasOwnProperty('assigned_attendee_selection_page_constraint') ? attendee['assigned_attendee_selection_page_constraint'] : [];
          const assigned_time_slot_page_constraint = attendee.hasOwnProperty('assigned_time_slot_page_constraint') ? attendee['assigned_time_slot_page_constraint'] : [];

          this.assigned_attendee_selection_page_constraint = assigned_attendee_selection_page_constraint && !empty(assigned_attendee_selection_page_constraint) && isArray(assigned_attendee_selection_page_constraint) && assigned_attendee_selection_page_constraint.some((obj: any) => obj.hasOwnProperty('template_id') || obj.hasOwnProperty('agenda_category_id') || obj.hasOwnProperty('category_id')
          );
          this.assigned_time_slot_page_constraint = assigned_time_slot_page_constraint && !empty(assigned_time_slot_page_constraint) && isArray(assigned_time_slot_page_constraint) && assigned_time_slot_page_constraint.some((obj: any) => obj.hasOwnProperty('template_id') || obj.hasOwnProperty('agenda_category_id') || obj.hasOwnProperty('category_id')
          );
          if (
            !empty(completed_personal_info)
            && isString(completed_personal_info)
            && strtolower(completed_personal_info) === 'yes'
          ) {
            this.completed_personal_info = true;
          }
          if (
            !empty(completed_time_slots_info)
            && isString(completed_time_slots_info)
            && strtolower(completed_time_slots_info) === 'yes'
          ) {
            this.completed_time_slots_info = true;
          }
          if (
            !empty(completed_attendee_selection_info)
            && isString(completed_attendee_selection_info)
            && strtolower(completed_attendee_selection_info) === 'yes'
          ) {
            this.completed_attendee_selection_info = true;
          }
          if (
            !empty(completed_travel_info)
            && isString(completed_travel_info)
            && strtolower(completed_travel_info) === 'yes'
          ) {
            this.completed_travel_info = true;
          }
          if (
            !empty(completed_guest_info)
            && isString(completed_guest_info)
            && strtolower(completed_guest_info) === 'yes'
          ) {
            this.completed_guest_info = true;
          }
          if (
            !empty(completed_hotel_info)
            && isString(completed_hotel_info)
            && strtolower(completed_hotel_info) === 'yes'
          ) {
            this.completed_hotel_info = true;
          }
          if (
            !empty(completed_activities_info)
            && isString(completed_activities_info)
            && strtolower(completed_activities_info) === 'yes'
          ) {
            this.completed_activities_info = true;
          }
        }
      },
    })
  }

  shouldRemoveBottomPadding(className: string): boolean {
    return inArray(className, ['attendee_selection', 'time_slots']);
  }

  protected readonly empty = empty;
  protected readonly inArray = inArray;
  protected readonly strtoupper = strtoupper;
  protected readonly isString = isString;
  protected readonly trim = trim;
  protected readonly isBoolean = isBoolean;
  protected readonly underscore = underscore;
  protected readonly strtolower = strtolower;
  protected readonly isObject = isObject;
}
