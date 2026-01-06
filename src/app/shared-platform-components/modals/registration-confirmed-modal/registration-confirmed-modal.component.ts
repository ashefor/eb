import { Component, OnDestroy, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Subject } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import { SessionService } from '@self-config/services/session.service';
import { LayoutService } from '../../../services/layout.service';
import {AttendeeType, CurrentEventType, DynamicObjectType} from '@self-config/types';
import { count, empty, inArray, isObject, isString, trim } from '@self-config/utils/auxiliary';


@Component({
  selector: 'app-registration-confirmed-modal',
  templateUrl: './registration-confirmed-modal.component.html',
  styleUrls: ['./registration-confirmed-modal.component.css']
})
export class RegistrationConfirmedModalComponent implements OnInit, OnDestroy {
  attendee_data: AttendeeType = {} as AttendeeType;
  modal_popups: DynamicObjectType = {};
  header_title_text: SafeHtml = '';
  confirmed_registration_modal_popup_header_sub_text: SafeHtml = '';
  confirmed_registration_modal_popup_add_to_calendar_text: SafeHtml = '';
  primary_color: string = '';
  headline_font: string = '';
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  button_font: string = '';
  body_font: string = '';
  unique_hash: string = '';
  attendee: string = '';
  current_event: CurrentEventType = {} as CurrentEventType;
  user_details: DynamicObjectType = {};
  attendee_unique_hash: string = '';
  event_title: string = '';
  use_default_fonts: boolean = true;
  destroy$ = new Subject<boolean>();
  appEnvironment = "";
  calendar_buttons: DynamicObjectType = {};
  buttonWidth = '50%';
  constructor(
    public activeModal: NgbActiveModal,
    private baseService: BaseService,
    private layoutService: LayoutService,
    private sessionService: SessionService
  ) {
    const processEnv = this.sessionService.processEnv;
    this.appEnvironment = processEnv['NG_APP_ENV'] || '';
   }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  ngOnDestroy(): void {
    this.destroy$.next(false);
    this.destroy$.complete();
  }

  async buildTemplateData() {
    this.current_event = await this.baseService.currentEvent();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    this.modal_popups = (!empty(design_templates) && !empty(design_templates['modal_popups'])) ? design_templates['modal_popups'] : {};
    this.calendar_buttons = (
      !empty(this.modal_popups)
      && !empty(this.modal_popups['calendar_buttons'])
    )
      ? this.modal_popups['calendar_buttons']
      : {
        google: "google",
        ical: "ical",
        yahoo: "yahoo",
        outlook: "outlook"
      };
    if (!empty(this.modal_popups)) {
      if (
        !empty(this.modal_popups['header_title_text'])
      ) {
        this.header_title_text = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['header_title_text']);
      }
      if (
        !empty(this.modal_popups['confirmed_registration_modal_popup_header_sub_text'])
      ) {
        this.confirmed_registration_modal_popup_header_sub_text = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['confirmed_registration_modal_popup_header_sub_text']);
      }
      if (
        !empty(this.modal_popups['confirmed_registration_modal_popup_add_to_calendar_text'])
      ) {
        this.confirmed_registration_modal_popup_add_to_calendar_text = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['confirmed_registration_modal_popup_add_to_calendar_text']);
      }
    }
    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.body_font = currentTemplateGlobalStyles['body_font'];
      }
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    if (!empty(this.attendee_data) && !empty(this.attendee_data['unique_hash'])) {
      this.unique_hash = this.attendee_data['unique_hash'] || '';
    }
  }

  calculateButtonWidth(calendar_buttons: DynamicObjectType) {
    if (!empty(calendar_buttons) && !empty(calendar_buttons['width'])) {
      const calendarButtonsAsArray = Object.keys(calendar_buttons);
      if (inArray('none', calendarButtonsAsArray)) {
        this.buttonWidth = '50%';
      } else {
        const { none, ...restOfButtons} = calendar_buttons;
        if (!empty(restOfButtons)) {
          const totalButtons = count(restOfButtons);
          this.buttonWidth = `${(100 / totalButtons)}%`;
        }
      }
    }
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
  
  dismiss() {
    this.activeModal.close();
  }

  async addToCalendar(calType: string) {
    const currentEvent = this.current_event;
    const globalEventData = await this.baseService.globalEventData();
    const NG_APP_ENV = this.appEnvironment;
    
    const platformCalendarLinks = this.platformCalendarLinks;
    if(
      !empty(calType)
      && !empty(NG_APP_ENV)
      && currentEvent
      && currentEvent.unique_hash
      && globalEventData
      && platformCalendarLinks
      && globalEventData.database
      && platformCalendarLinks[globalEventData.database]
      && platformCalendarLinks[globalEventData.database][NG_APP_ENV]
    ){
      const link = `${platformCalendarLinks[globalEventData.database][NG_APP_ENV]}?event_hash=${currentEvent.unique_hash}&type=${calType}`;
      return this.baseService.window.open(link, '_blank');
    }
    
  }
  
  get platformCalendarLinks(): PlatformCalendarLinksType {
    return {
      nflevents: {
        staging: "https://admin-nfl-events.brightspotapps.com/index/event_add_to_calendar_ical",
        development: "https://admin-nfl-events-dev.brightspotapps.com/index/event_add_to_calendar_ical",
        production: "https://admin.nfl.events/index/event_add_to_calendar_ical"
      },
      nhleevents: {
        staging: "https://nhle-events.brightspotapps.com/index/event_add_to_calendar_ical",
        development: "https://nhle-events-dev.brightspotapps.com/index/event_add_to_calendar_ical",
        production: "https://nhle.events/index/event_add_to_calendar_ical"
      },
      espnspecialevents: {
        staging: "https://espnspecialevents.brightspotapps.com/index/event_add_to_calendar_ical",
        development: "https://espnspecialevents-dev.brightspotapps.com/index/event_add_to_calendar_ical",
        production: "https://espnspecial.events/index/event_add_to_calendar_ical"
      },
      brightspotevents_web: {
        staging: "https://envlor-io.brightspotapps.com/index/event_add_to_calendar_ical",
        development: "https://envlor-io-dev.brightspotapps.com/index/event_add_to_calendar_ical",
        production: "https://envlor.io/index/event_add_to_calendar_ical"
      },
      nbcuniversalevents: {
        staging: "https://nbcu-events.brightspotapps.com/index/event_add_to_calendar_ical",
        development: "https://nbcu-events-dev.brightspotapps.com/index/event_add_to_calendar_ical",
        production: "https://nbcu.events/index/event_add_to_calendar_ical"
      },
      foxnewsmediaevents: {
        staging: "https://foxnewsmedia-events.brightspotapps.com/index/event_add_to_calendar_ical",
        development: "https://foxnewsmedia-events-dev.brightspotapps.com/index/event_add_to_calendar_ical",
        production: "https://admin.foxnewsmedia.events/index/event_add_to_calendar_ical"
      },
    }
  }

  downloadCalendar(filename: string, text: string) {
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text))
    element.setAttribute('download', filename)
    element.setAttribute('target', '_blank')
    element.style.display = 'none'
    element.click()
  }

  protected readonly empty = empty
}

type PlatformCalendarLinksType = {
  [key: string]: {
    [key: string]: string
  }
}