import { trigger, state, style, transition, animate } from '@angular/animations';
import { Component, OnInit } from '@angular/core';
import { BaseService } from '@self-config/services/base.service';
import { AttendeeType, CurrentClientEventTemplateType, CurrentEventType, CurrentTemplateGlobalStylesType, DynamicObjectType, RegistrationStatusTypes } from '@self-config/types';
import { empty, isArray, isObject, isString, strtoupper } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';
import { AgendaCategoryRecord, AgendaTemplateRecord, MappedAgendaRecord, MappedTemplate } from '../types';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { ApiService } from 'src/app/services/api.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { SessionService } from '@self-config/services/session.service';
import { catchError, from, of, switchMap } from 'rxjs';
import moment from 'moment';
import { Router } from '@angular/router';
import { SafeHtml } from '@angular/platform-browser';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { RegistrationConfirmedModalComponent } from 'src/app/shared-platform-components/modals/registration-confirmed-modal/registration-confirmed-modal.component';

@Component({
  selector: 'app-schedule-review',
  templateUrl: './schedule-review.component.html',
  styleUrls: ['./schedule-review.component.css'],
  animations: [
    trigger('accordionState', [
      state('closed', style({
        height: '0px',
        overflow: 'hidden',
        opacity: 0,
        padding: '0'
      })),
      state('open', style({
        height: '*',
        opacity: 1,
        padding: '*'
      })),
      transition('closed <=> open', [
        animate('300ms ease-in-out')
      ])
    ])
  ]
})

export class ScheduleReviewComponent implements OnInit {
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

  agendaCategoryRecords: AgendaCategoryRecord[] = [];
  agendaTemplateRecords: AgendaTemplateRecord[] = [];
  mappedAgendaRecords: MappedAgendaRecord[] = [];

  existing_attendee: AttendeeType = {} as AttendeeType;
  logged_in_user: AttendeeType = {} as AttendeeType;
  isMainAttendee: boolean = false;
  selectedTabIndex: number = 0;
  selectedAgendaAndTemplateRecord: MappedAgendaRecord | null = null;
  selectedAgendaCategoryId: string = '';

  current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  save_and_complete_enabled: boolean = false;
  has_next_page: boolean = false;
  parsedAgendaRecords: DynamicObjectType[] = [];
  categoryName: string = '';
  agendaTemplateName: string = '';

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';
  
  selectedDayIndex: number = 0;
  openIndex: number | null = 0;

  constructor(
    private baseService: BaseService,
    private layoutService: LayoutService,
    private appPagesAccessService: AppPagesAccessService,
    private apiService: ApiService,
    private httpService: HttpRequestService,
    private sessionStore: SessionService,
    private router: Router,
    private modalService: NgbModal,
  ) {}

  async ngOnInit(): Promise<void> {
    this.current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(this.current_client_event_template) && !empty(this.current_client_event_template['lasted_updated_global_styling']) ? this.current_client_event_template['lasted_updated_global_styling'] : 0;
    this.has_next_page = await this.appPagesAccessService.hasRegistrationNextPage();
    this.current_event = await this.baseService.currentEvent();
    this.current_event_metadata = this.current_event.metadata || {};
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();

    this.fetchAttendee();
    await this.buildTemplateData();
    this.fetchAgendaCategoriesAndTemplates();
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

  fetchAgendaCategoriesAndTemplates() {
    this.httpService.post('/agenda-categories-and-templates/find-all', {}).subscribe({
      next: ({ data }) => {
        if (
          data
        ) {
          this.agendaCategoryRecords = !empty(data['agenda_category_records']) ? data['agenda_category_records'] : [];
          this.agendaTemplateRecords = !empty(data['agenda_template_records']) ? data['agenda_template_records'] : [];

          if (empty(this.agendaTemplateRecords) || !isArray(this.agendaTemplateRecords) || empty(this.agendaCategoryRecords) || !isArray(this.agendaCategoryRecords)) {
            return;
          }

          const existing_attendee_assigned_attendee_selection_page = this.existing_attendee['assigned_attendee_selection_page_constraint'] || [];

          if (empty(existing_attendee_assigned_attendee_selection_page) || !isArray(existing_attendee_assigned_attendee_selection_page)) {
            return;
          }

          const templateById = new Map<string, MappedTemplate>(
            this.agendaTemplateRecords.map(template => [template._id, template])
          );

          const mappedRecords: MappedAgendaRecord[] = [];

          const allowedCategoryIds = new Set(
            existing_attendee_assigned_attendee_selection_page.map(
              (item: DynamicObjectType ) => item['category_id']
            )
          );

          const allowedTemplateIds = new Set(
            existing_attendee_assigned_attendee_selection_page.map(
              (item: DynamicObjectType ) => item['template_id']
            )
          );

          const filteredAgendaCategoryRecords = this.agendaCategoryRecords.filter(
            category => allowedCategoryIds.has(category._id)
          );

          const filteredTemplateById = new Map(
            [...templateById].filter(([id, template]) => allowedTemplateIds.has(id))
          );

          for (const category of filteredAgendaCategoryRecords) {
            const ids = category.agenda_category_templates;

            for (const id of ids) {
              const template = filteredTemplateById.get(id);
              if (!template) {
                continue
              }

              mappedRecords.push({
                agenda_category_name: category.name,
                agenda_category_id: category._id,
                agenda_template_name: template.name,
                agenda_template_id: template._id
              });
            }
          }
          this.mappedAgendaRecords = mappedRecords;

          // Automatically select the first agenda category tab if available
          if (this.mappedAgendaRecords.length > 0) {
            const firstTab = this.mappedAgendaRecords[0];
            this.selectedTabIndex = 0;
            this.selectedAgendaAndTemplateRecord = firstTab;
            this.changeAgendaTab(this.selectedAgendaAndTemplateRecord);
          }
        }
      }
    });
  }

  changeAgendaTab(item: MappedAgendaRecord): void {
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

  async handlePrintButtonClick() {
    await this.sessionStore.setItem('print_agenda_category_template_record', this.selectedAgendaAndTemplateRecord);
    const print_schedule_url: string = '/registration/schedule/print';
    window.open(print_schedule_url, '_blank');
  }

  async handleBackButtonClick() {
    const previous_page_url: string = await this.appPagesAccessService.getPreviousTemplateRegistrationPage(this.existing_attendee);
    if (!empty(previous_page_url)) {
      return this.router.navigate([previous_page_url], {replaceUrl: true});
    }
    return;
  }

  handleExitButtonClick() {
    if (
      this.existing_attendee
      && !empty(this.existing_attendee)
      && isObject(this.existing_attendee)
    ) {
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
      return;
    } else {
      return this.router.navigate(['/'], {replaceUrl: true});
    }
  }

  scrollDates(direction: string) {
    if (
      direction
      && !empty(direction)
    ) {
      const scroll_amount: number = 140;
      const date_header_carousel_element = document.getElementById('date-header-items');
      if (
        date_header_carousel_element
        && !empty(date_header_carousel_element)
        && date_header_carousel_element instanceof HTMLElement 
      ) {
        if (direction === 'left') {
          date_header_carousel_element.scrollTo({
            left: date_header_carousel_element.scrollLeft - scroll_amount,
            behavior: 'smooth'
          });          
        } else if (direction === 'right') {
          date_header_carousel_element.scrollTo({
            left: date_header_carousel_element.scrollLeft + scroll_amount,
            behavior: 'smooth'
          });
        }
      }
    }
  }

  selectDay(index: number) {
    this.selectedDayIndex = index;
    this.openIndex = 0;
  }

  toggleAccordion(idx: number) {
    this.openIndex = this.openIndex === idx ? null : idx;
  }

  protected readonly empty = empty;
  protected readonly isArray = isArray;
  protected readonly isObject = isObject;
}
