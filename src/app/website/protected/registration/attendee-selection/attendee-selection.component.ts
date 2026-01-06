import { Component, OnInit } from '@angular/core';
import { SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { SessionService } from '@self-config/services/session.service';
import { AttendeeType, CurrentClientEventTemplateType, CurrentEventType, CurrentTemplateGlobalStylesType, DynamicObjectType, FormFieldConstraint, FormSubmissionActionType, ImageFileTypes, RegistrationStatusTypes } from '@self-config/types';
import { count, empty, inArray, isArray, isBoolean, isNumber, isObject, isString, reindex, strtolower, strtoupper, trim, underscore } from '@self-config/utils/auxiliary';
import { catchError, debounceTime, distinctUntilChanged, filter, from, of, Subject, switchMap } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { LayoutService } from 'src/app/services/layout.service';
import { RegistrationConfirmedModalComponent } from 'src/app/shared-platform-components/modals/registration-confirmed-modal/registration-confirmed-modal.component';
import { RegistrationSavedModalComponent } from 'src/app/shared-platform-components/modals/registration-saved-modal/registration-saved-modal.component';
import { RegistrationUpdatedModalComponent } from 'src/app/shared-platform-components/modals/registration-updated-modal/registration-updated-modal.component';
import { AgendaCategoryRecord, AgendaTemplateRecord, MappedAgendaRecord, MappedTemplate } from '../types';
import { NextPageConfirmationModalComponent } from 'src/app/shared-platform-components/modals/next-page-confirmation-modal/next-page-confirmation-modal.component';
import { fromPromise } from 'rxjs/internal/observable/innerFrom';
import { ScrollProgressService } from 'src/app/shared-platform-components/scroll-progress-button/scroll-progress.service';


@Component({
  selector: 'app-attendee-selection',
  templateUrl: './attendee-selection.component.html',
  styleUrls: ['./attendee-selection.component.css']
})
export class AttendeeSelectionComponent implements OnInit {
  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  current_event_metadata: DynamicObjectType = {} as DynamicObjectType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  current_page_template_design_settings: DynamicObjectType = {} as DynamicObjectType;
  $general_template_design_settings: DynamicObjectType = {};
  current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  sort_text: SafeHtml = '';
  sort_by = 'last_name';
  search_param = '';
  page: number = 1;
  private destroy$ = new Subject<boolean>();
  private searchSubject = new Subject<string>();

  uploadFileType: ImageFileTypes = "image/png";

  postErrors: DynamicObjectType = {};
  groupedFields!: { [key: string]: any[]; };
  originalGroupedFields!: { [key: string]: any[]; };
  showAdditionalDatesField = false;
  isMainAttendee = false;
  save_and_complete_enabled: boolean = false;
  has_next_page: boolean = false;

  form_fields_constraints: Array<FormFieldConstraint> = [];
  isFormConstraintSelectFieldOpened: boolean = false;
  isFormConstraintSelectAndRadioFieldsChanged: boolean = false;
  use_default_fonts: boolean = true;
  default_heading_text_styles: DynamicObjectType = {};


  required_text: SafeHtml = '';

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  attendees = Array.from({ length: 36 }, (_, i) => i + 1);
  filtered_attendees: any[] = []

  primary_color: string = '';
  secondary_color: string = '';
  accent_color_1: string = '';
  accent_color_2: string = '';
  neutral_color_1: string = '';
  neutral_color_2: string = '';
  headline_font: string = '';
  button_font: string = '';
  body_font: string = '';

  select_a_player_to_interview_text: SafeHtml = '';
  registration_text: SafeHtml = '';
  attendee_fields: DynamicObjectType = {};
  fields_on_attendee_card: DynamicObjectType = { 'first_name': 'first_name', 'last_name': 'last_name', 'company': 'company' };
  head_shot_field: string = '';
  head_shot_field_value: string = '';
  attendee_fields_for_card: string[] = [];
  updated_attendee_fields: DynamicObjectType = {};

  isLoadingForm: boolean = true;

  agendaCategoryRecords: AgendaCategoryRecord[] = [];
  agendaTemplateRecords: AgendaTemplateRecord[] = [];
  mappedAgendaRecords: MappedAgendaRecord[] = [];
  availableMappedAgendaRecords: MappedAgendaRecord[] = [];
  attendeeDataRecords: { total_count: number, total_pages: number, page: number, records: DynamicObjectType[] } = { total_count: 0, total_pages: 0, page: 1, records: [] };
  attendeeRecords: DynamicObjectType[] = [];
  selectedAgendaAndTemplateRecord: MappedAgendaRecord | null = null;
  selectedAgendaCategoryId: string = '';

  selectedAttendees: Set<string> = new Set<string>();
  recordsOfSelectedAttendees: Set<string> = new Set<string>();
  recordsOfDeselectedAttendees: Set<string> = new Set<string>();
  existing_attendee: AttendeeType = {} as AttendeeType;
  logged_in_user: AttendeeType = {} as AttendeeType;
  selectedTabIndex = 0;
  is_update = false;

  constructor(private baseService: BaseService, private layoutService: LayoutService,
    private eventEmitterService: EventEmitterService,
    private appPagesAccessService: AppPagesAccessService, private modalService: NgbModal, private apiService: ApiService, private router: Router, private httpService: HttpRequestService, private sessionStore: SessionService, private scrollProgressService: ScrollProgressService) { }

  async ngOnInit(): Promise<void> {
    this.current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(this.current_client_event_template) && !empty(this.current_client_event_template['lasted_updated_global_styling']) ? this.current_client_event_template['lasted_updated_global_styling'] : 0;
    this.has_next_page = await this.appPagesAccessService.hasRegistrationNextPage();
    this.current_event = await this.baseService.currentEvent();
    this.current_event_metadata = this.current_event.metadata || {};
    this.save_and_complete_enabled = await this.appPagesAccessService.templateEnabledSaveAndCompleteLaterFeature();

    this.fetchAttendee();
    this.buildTemplateFromPromise();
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
              this.getAvailableAttendeeCategoryForCurrentAttendee();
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

   buildTemplateFromPromise() {
      fromPromise(this.buildTemplateData())
        .subscribe({
          next: () => {
            this.isLoadingForm = false; 
            this.fetchAgendaCategoriesAndTemplates();
          },
          error: (err) => {
            console.error("error occurred building form fields - ", err)
            this.isLoadingForm = false;
          }
        });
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

    if (
      !empty(this.current_event)
      && !empty(this.current_event['attendee_fields'])
    ) {
      this.attendee_fields = reindex(this.current_event['attendee_fields'], 'machine_name');

    }


    if (
      this.selected_page_template_data
    ) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      if (!empty(this.selected_page_template_data['content_styles'])) {
        const content_styles = this.selected_page_template_data['content_styles'];
        this.$content_styles = content_styles;
      }
    }
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(currentEventTemplateData) && !empty(currentEventTemplateData['lasted_updated_global_styling']) ? currentEventTemplateData['lasted_updated_global_styling'] : 0;

    if (!empty(this.selected_page_template_data)) {
      if (
        isString(this.selected_page_template_data['sort_text'])
        && !empty(trim(this.selected_page_template_data['sort_text']))
      ) {
        this.sort_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['sort_text']))
      }
      if (
        isString(this.selected_page_template_data['required_text'])
        && !empty(trim(this.selected_page_template_data['required_text']))
      ) {
        this.required_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['required_text']))
      }
      if (
        isString(this.selected_page_template_data['select_a_player_to_interview_text'])
        && !empty(trim(this.selected_page_template_data['select_a_player_to_interview_text']))
      ) {
        this.select_a_player_to_interview_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['select_a_player_to_interview_text']))
      }

      if (
        isString(this.selected_page_template_data['registration_text'])
        && !empty(trim(this.selected_page_template_data['registration_text']))
      ) {
        this.registration_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['registration_text']))
      }

      if (!empty(this.selected_page_template_data['fields_on_attendee_card'])) {
        this.fields_on_attendee_card = this.selected_page_template_data['fields_on_attendee_card']

        if (!empty(this.fields_on_attendee_card)) {
          if (this.arrayKeyExists('avatar', this.fields_on_attendee_card)) {
            this.head_shot_field_value = 'avatar';
          } else if (this.arrayKeyExists('head_shot', this.fields_on_attendee_card)) {
            this.head_shot_field_value = 'head_shot';
          }

          this.head_shot_field = (!empty(this.fields_on_attendee_card) && !empty(this.head_shot_field_value)) ? this.head_shot_field_value : ((!empty(this.fields_on_attendee_card) && empty(this.head_shot_field_value)) ? "" : (
            (!empty(this.fields_on_attendee_card) && (!empty(this.attendee_fields["avatar"])) ? "avatar"
              : !empty(this.attendee_fields["head_shot"])
                ? "head_shot"
                : ""
            )
          ));

          this.updated_attendee_fields = !empty(this.fields_on_attendee_card) && !empty(this.head_shot_field_value)
            ? this.arrayDiffKey(this.fields_on_attendee_card, this.arrayFillKeys(["avatar", "head_shot"], null))
            : this.fields_on_attendee_card;
        }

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
                return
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
          this.getAvailableAttendeeCategoryForCurrentAttendee();

          // this.availableMappedAgendaRecords = mappedRecords;

          // // Automatically select the first agenda category tab if available
          // if (this.availableMappedAgendaRecords.length > 0) {
          //   const firstTab = this.availableMappedAgendaRecords[0];
          //   this.selectedTabIndex = 0;
          //   this.selectedAgendaAndTemplateRecord = firstTab;
          //   this.fetchAttendeesForSelectedAgendaTab(firstTab);
          // }
        }
      }
    });
  }

  getAvailableAttendeeCategoryForCurrentAttendee() {
    if (
      (!empty(this.logged_in_user) && !empty(this.logged_in_user['assigned_attendee_selection_page_constraint']) && isArray(this.logged_in_user['assigned_attendee_selection_page_constraint']) && count(this.logged_in_user['assigned_attendee_selection_page_constraint']) > 0)
    ) {
      const assignedConstraints = this.logged_in_user['assigned_attendee_selection_page_constraint'];
      const filteredRecords = this.mappedAgendaRecords.filter((record) => {
        return assignedConstraints.some((constraint: any) => {
          return (
            (constraint.hasOwnProperty('category_id') && constraint.category_id === record.agenda_category_id)
            &&
            (constraint.hasOwnProperty('template_id') && constraint.template_id === record.agenda_template_id)
          );
        });
      });
      this.availableMappedAgendaRecords = filteredRecords;
      if (this.availableMappedAgendaRecords.length > 0) {
        const firstTab = this.availableMappedAgendaRecords[0];
        this.selectedTabIndex = 0;
        this.selectedAgendaAndTemplateRecord = firstTab;
        this.fetchAttendeesForSelectedAgendaTab(firstTab);
      }
    }
  }

  fetchAttendeesForSelectedAgendaTab(item: MappedAgendaRecord): void {
    if (!empty(item) && !empty(item.agenda_category_id) && !empty(item.agenda_template_id)) {
      this.search_param = '';
      this.sort_by = 'last_name';
      this.selectedAgendaAndTemplateRecord = item;
      this.selectedAgendaCategoryId = item.agenda_category_id;
      this.page = 1;
      this.fetchAttendees();
    }
  }

  changeAgendaTab(item: MappedAgendaRecord): void {
    //check if there are local changes, if changes save the current attendees and then go to next tab
    const hasLocalChanges = this.recordsOfSelectedAttendees.size > 0 || this.recordsOfDeselectedAttendees.size > 0;
    if (hasLocalChanges) {
      this.addSelectedAttendeesToSession(FormSubmissionActionType.save);
    } else {
      this.fetchAttendeesForSelectedAgendaTab(item);
    }
  }

  fetchAttendees(loadMore: boolean = false): void {
    let limit: number = 100;
    if (
      !empty(this.selectedAgendaCategoryId) &&
      !empty(this.agendaCategoryRecords)
    ) {
      const agendaCategoryRecord = this.agendaCategoryRecords.find(
        agendaCategoryRecord => agendaCategoryRecord._id === this.selectedAgendaCategoryId
      );

      if (
        agendaCategoryRecord
        && !empty(agendaCategoryRecord)
        && isObject(agendaCategoryRecord)
        && !empty(agendaCategoryRecord.attendee_pagination_limit)
      ) {
        const attendee_pagination_limit: number = Number(agendaCategoryRecord.attendee_pagination_limit);
        if (!empty(attendee_pagination_limit)) {
          limit = attendee_pagination_limit;
        }
      }
    }
    const params = {
      ...this.sort_by && ({ sort_by: this.sort_by }),
      ...this.search_param && ({ search_param: this.search_param }),
      ...this.selectedAgendaCategoryId && ({ agenda_category_id: this.selectedAgendaCategoryId }),
      page: this.page,
      limit
    }
    if (!loadMore) {
      this.attendeeDataRecords = { total_count: 0, total_pages: 0, page: 1, records: [] };
      this.attendeeRecords = [];
      this.recordsOfDeselectedAttendees.clear();
      this.recordsOfSelectedAttendees.clear();
      this.selectedAttendees.clear();
    }
    this.httpService.post('/attendees-selection/find-all', params).subscribe({
      next: (response) => {
        if (response && isBoolean(response.success) && response.success && response.data) {
          this.attendeeDataRecords = isObject(response.data) && !empty(response.data) ? response.data : {};
          if (loadMore) {
            const newRecords = !empty(response.data['records']) && isArray(response.data['records']) ? response.data['records'] : [];
            this.attendeeRecords = this.attendeeRecords.concat(newRecords);
          } else {
            this.page = this.attendeeDataRecords.page;
            this.attendeeRecords = !empty(response.data['records']) && isArray(response.data['records']) ? response.data['records'] : [];
          }
        } else {
          this.attendeeDataRecords = { total_count: 0, total_pages: 0, page: 1, records: [] };
          this.attendeeRecords = [];
        }
      }
    });
  }

  sortAttendees(sort_by: any) {
    this.sort_by = sort_by;
    this.fetchAttendees();
  }

  onSearchInputChange() {
    this.searchSubject.next(this.search_param);
  }

  searchAttendees() {
    this.searchSubject.pipe(filter((searchValue) => !empty(searchValue) && !empty(searchValue.trim()) && searchValue.length < 2 ? false : true), debounceTime(1000), distinctUntilChanged()).subscribe((searchValue) => {
      this.search_param = searchValue;
      this.fetchAttendees();
    })
  }

  loadMoreAttendees() {
    if (this.attendeeDataRecords.page < this.attendeeDataRecords.total_pages) {
      this.page++;
      this.fetchAttendees(true);
    }
  }

  arrayKeyExists<T extends object>(key: string | number, obj: T): boolean {
    return obj !== null && obj !== undefined && key in obj;
  }

  arrayFillKeys<T extends string | number | symbol, V>(keys: T[], value: V): Record<T, V> {
    const result = {} as Record<T, V>;
    keys.forEach(key => {
      result[key] = value;
    });
    return result;
  }

  arrayDiffKey<T extends object, U extends object>(obj1: T, obj2: U): Partial<T> {
    const result: Partial<T> = {};
    for (const key in obj1) {
      if (!(key in obj2)) {
        result[key] = obj1[key];
      }
    }
    return result;
  }


  onAttendeeSelectionChange({
    email,
    isSelected,
    defaultOperation
  }: {
    email: string;
    isSelected: boolean;
    defaultOperation: boolean;
  }): void {

    // -----------------------------------------
    // 1. INITIAL PAGE LOAD (apply API values only)
    // -----------------------------------------
    if (defaultOperation) {
      if (isSelected) {
        this.is_update = true;
        this.selectedAttendees.add(email);
      } else {
        this.selectedAttendees.delete(email);
      }
      return;
    }

    // -----------------------------------------
    // 2. USER INTERACTION
    // -----------------------------------------
    const inAPI = this.selectedAttendees.has(email);
    const inSelectedLocal = this.recordsOfSelectedAttendees.has(email);
    const inDeselectedLocal = this.recordsOfDeselectedAttendees.has(email);

    // Case 1: **API array becomes empty** after changes, and the user deselects
    if (
      this.selectedAttendees.size === 0 &&
      this.recordsOfSelectedAttendees.size === 0 &&
      this.recordsOfDeselectedAttendees.size === 0
    ) {
      // Ensure locally deselected emails are still tracked (even if arrays become empty)
      if (isSelected) {
        this.recordsOfSelectedAttendees.add(email);
        this.selectedAttendees.add(email);  // Add back to the API
      } else {
        this.recordsOfDeselectedAttendees.add(email);  // Preserve local changes even if API empty
      }
      return;
    }

    // -----------------------------------------
    // A. USER SELECTED THE EMAIL
    // -----------------------------------------
    if (isSelected) {

      // Case A1: Was previously deselected locally
      if (inDeselectedLocal) {
        this.recordsOfDeselectedAttendees.delete(email);
      }

      // If not added before, track as locally added
      if (!inSelectedLocal) {
        this.recordsOfSelectedAttendees.add(email);
      }

      // Ensure email is in API list
      if (!inAPI) {
        this.selectedAttendees.add(email);
      }

      return;
    }

    // -----------------------------------------
    // B. USER UNSELECTED THE EMAIL
    // -----------------------------------------

    // Case B1: User is undoing a local selection
    if (inSelectedLocal) {
      this.recordsOfSelectedAttendees.delete(email);
      this.selectedAttendees.delete(email);
      return; // do not add to deselected array
    }

    // Case B2: Email was originally in API but now user unselects it
    if (inAPI && !inDeselectedLocal) {
      this.recordsOfDeselectedAttendees.add(email);
      this.selectedAttendees.delete(email);
      return;
    }

    // Case B3: Already marked deselected or nothing to do
    // (no duplicates allowed)
    return;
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
        this.addSelectedAttendeesToSession(FormSubmissionActionType.submit);
      }
    })
  }

  async addSelectedAttendeesToSession(formAction: FormSubmissionActionType = FormSubmissionActionType.submit) {
    const main_attendee_id = await this.sessionStore.mainAttendeeId();
    const selectedEmails = Array.from(this.selectedAttendees);
    const params = {
      attendee_assigned_selection: {
        category_id: this.selectedAgendaCategoryId,
        template_id: this.selectedAgendaAndTemplateRecord ? this.selectedAgendaAndTemplateRecord.agenda_template_id : '',
      },
      save_selection: formAction === FormSubmissionActionType.submit ? 'no' : 'yes',
      attendee_emails: selectedEmails,
      is_update: this.is_update ? 'yes' : 'no',
      ...!empty(main_attendee_id) && ({ main_attendee_id })
    }
    this.httpService.post('/attendees-selection/add', params).subscribe({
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

          this.recordsOfDeselectedAttendees.clear();
          this.recordsOfSelectedAttendees.clear();
          this.selectedAttendees.clear();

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
        this.selectedAgendaAndTemplateRecord = { ...this.selectedAgendaAndTemplateRecord! }
        this.selectedAgendaCategoryId = this.selectedAgendaAndTemplateRecord.agenda_category_id;
        return this.eventEmitterService.emit({
          name: "display-errors",
          value: { errors: postErrors, originalModalRef: null, activeModal: null }
        });
      }
    })
  }


  getNextMappedAgendaTabRecord() {
    const currentSelectedAgendaAndTemplateRecordIndex = this.availableMappedAgendaRecords.findIndex(record => record.agenda_category_id === this.selectedAgendaAndTemplateRecord?.agenda_category_id && record.agenda_template_id === this.selectedAgendaAndTemplateRecord?.agenda_template_id);
    const nextSelectedAgendaAndTemplateRecordIndex = currentSelectedAgendaAndTemplateRecordIndex + 1;
    if (!empty(nextSelectedAgendaAndTemplateRecordIndex) && isNumber(nextSelectedAgendaAndTemplateRecordIndex) && nextSelectedAgendaAndTemplateRecordIndex > -1) {
      const nextSelectedAgendaAndTemplateRecord = this.availableMappedAgendaRecords[nextSelectedAgendaAndTemplateRecordIndex];
      if (!empty(nextSelectedAgendaAndTemplateRecord)) {
        this.selectedTabIndex = nextSelectedAgendaAndTemplateRecordIndex;
        this.selectedAgendaAndTemplateRecord = nextSelectedAgendaAndTemplateRecord;
        this.fetchAttendeesForSelectedAgendaTab(nextSelectedAgendaAndTemplateRecord);
      } else {
      this.addSelectedAttendeesToSession(FormSubmissionActionType.submit);
      }
    } else {
      this.addSelectedAttendeesToSession(FormSubmissionActionType.submit);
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
  protected readonly FormSubmissionActionType = FormSubmissionActionType;
  protected readonly isArray = isArray;
}
