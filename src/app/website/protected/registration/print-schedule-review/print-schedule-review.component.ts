import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { BaseService } from '@self-config/services/base.service';
import { AttendeeType, CurrentClientEventTemplateType, CurrentEventType, CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { empty, isArray, isObject, isString } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';
import { AgendaCategoryRecord, AgendaTemplateRecord, MappedAgendaRecord, MappedTemplate } from '../types';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { ApiService } from 'src/app/services/api.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { SessionService } from '@self-config/services/session.service';
import { catchError, from, of, switchMap } from 'rxjs';
import moment from 'moment';

@Component({
  selector: 'app-print-schedule-review',
  templateUrl: './print-schedule-review.component.html',
  styleUrls: ['./print-schedule-review.component.css'],
  encapsulation: ViewEncapsulation.None,
})

export class PrintScheduleReviewComponent implements OnInit {
  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  current_event_metadata: DynamicObjectType = {} as DynamicObjectType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  use_default_fonts: boolean = true;

  primary_color: string = '';
  secondary_color: string = '';
  accent_color_1: string = '';
  accent_color_2: string = '';
  neutral_color_1: string = '';
  neutral_color_2: string = '';
  headline_font: string = '';
  button_font: string = '';
  body_font: string = '';

  existing_attendee: AttendeeType = {} as AttendeeType;
  logged_in_user: AttendeeType = {} as AttendeeType;
  isMainAttendee: boolean = false;
  selectedAgendaAndTemplateRecord: MappedAgendaRecord | null = null;

  current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  save_and_complete_enabled: boolean = false;
  has_next_page: boolean = false;
  parsedAgendaRecords: DynamicObjectType[] = [];
  categoryName: string = '';
  agendaTemplateName: string = '';

  constructor(
    private baseService: BaseService,
    private layoutService: LayoutService,
    private appPagesAccessService: AppPagesAccessService,
    private apiService: ApiService,
    private httpService: HttpRequestService,
    private sessionStore: SessionService,
  ) {}

  async ngOnInit(): Promise<void> {
    this.current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(this.current_client_event_template) && !empty(this.current_client_event_template['lasted_updated_global_styling']) ? this.current_client_event_template['lasted_updated_global_styling'] : 0;
    this.has_next_page = await this.appPagesAccessService.hasRegistrationNextPage();
    this.current_event = await this.baseService.currentEvent();
    this.current_event_metadata = this.current_event.metadata || {};

    this.fetchAttendee();
    await this.buildTemplateData();
    await this.loadPrintPageData();
  }

  fetchLoggedInUserData() {
    return from(this.sessionStore.getItem(this.sessionStore.authSessionUserKey)).pipe(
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
              // this.buildTemplateFromPromise();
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

  async buildTemplateData(): Promise<void> {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.use_default_fonts = await this.layoutService.useDefaultFonts();


    if (
      this.currentTemplateGlobalStyles
      && !empty(this.currentTemplateGlobalStyles)
      && isObject(this.currentTemplateGlobalStyles)
    ) {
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
      if (!empty(this.currentTemplateGlobalStyles['neutral_color_2'])) {
        this.neutral_color_2 = this.currentTemplateGlobalStyles['neutral_color_2'];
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

    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(currentEventTemplateData) && !empty(currentEventTemplateData['lasted_updated_global_styling']) ? currentEventTemplateData['lasted_updated_global_styling'] : 0;

     if (
      this.selected_page_template_data
    ) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      if (!empty(this.selected_page_template_data['content_styles'])) {
        const content_styles = this.selected_page_template_data['content_styles'];
        this.$content_styles = content_styles;
      }
    }
  }

  async loadPrintPageData(): Promise<void> {
    const item = await this.sessionStore.getItem('print_agenda_category_template_record');
    if (!empty(item)) {
      this.selectedAgendaAndTemplateRecord = item;
      const {
        agenda_category_id: category_id = '',
        agenda_template_id: template_id = ''
      } = item;
      this.httpService.post('/timeslots/schedule-review', { category_id, template_id }).subscribe({
        next: ({ data }) => {
          this.buildDataForAgendaTable(data, item);
        }
      });

      await this.sessionStore.removeItem('print_agenda_category_template_record');
    }
  }

  buildDataForAgendaTable(agendTableRecords: DynamicObjectType, mappedAgendaRecords: MappedAgendaRecord) {
    if (!empty(agendTableRecords)) {
      this.parsedAgendaRecords = Object.entries(agendTableRecords).map(([date, agendaObj]) => {
        const agendaItems: DynamicObjectType[] = Object.values(agendaObj);

        // determin optional columns
        const showSubtitle = agendaItems.some(e => e['sub_title']?.trim());
        const showLocation = agendaItems.some(e => e['location']?.trim());
        const showHost = agendaItems.some(e => e['hosts_data']?.length);

        return {
          date,
          displayDate: moment(date, "MM/DD/YYYY").format("ddd, MMMM, D"),
          agendaItems,
          showSubtitle,
          showLocation,
          showHost
        };
      });
    }

    if (!empty(mappedAgendaRecords)) {
      this.categoryName = mappedAgendaRecords?.agenda_category_name || '';
      this.agendaTemplateName = mappedAgendaRecords?.agenda_template_name || '';
    }
  }

  printPage() {
    window.print();
  }

  protected readonly empty = empty;
  protected readonly isArray = isArray;
  protected readonly isObject = isObject;
}
