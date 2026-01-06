import { Component, Input, OnInit } from '@angular/core';
import {
  AttendeeType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DynamicObjectType,
} from '@self-config/types';
import {
  empty,
  isArray,
  isObject,
  isString,
  strtolower,
  strtoupper,
  trim,
} from "@self-config/utils/auxiliary";
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ActivitiesUpdateModalComponent } from 'src/app/shared-platform-components/modals/activities-update-modal/activities-update-modal.component';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { BaseService } from '@self-config/services/base.service';
import { HttpRequestService } from '@self-config/services/http.request.service';

@Component({
  selector: 'app-activities-attendee-field-item',
  templateUrl: './activities-attendee-field-item.component.html',
  styleUrls: ['./activities-attendee-field-item.component.css']
})
export class ActivitiesAttendeeFieldItemComponent implements OnInit {
  [x: string]: any;

  @Input() agendaItem: DynamicObjectType = {};
  @Input() isFirst: Boolean = false;
  @Input() attendeeData: AttendeeType = {} as AttendeeType;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  agenda_id: string = '';
  agenda_name: string = '';
  agenda_name_slug: string = '';
  agenda_group_date: string = '';
  agenda_date: string = '';
  agenda_activity_category_slug: string = '';
  capacity: number = 0;
  capacity_full: boolean = false;
  capacity_spot_left: number = 0;
  waiting_list: number = 0;
  waiting_list_display: number = 0;
  waiting_list_full: boolean = false;
  waiting_list_spot_left: number = 0;
  agenda_category_slug: string = '';
  agenda_description: SafeHtml = '';
  attendee_id: string = '';
  attendee_data: AttendeeType = {} as AttendeeType;
  main_attendee_field_input: DynamicObjectType = {};
  guest_attendee_field_inputs: Array<DynamicObjectType> = [];


  constructor(
    private baseService: BaseService,
    private httpRequestService: HttpRequestService,
    private appPagesAccessService: AppPagesAccessService,
    private modalService: NgbModal
  ) { }

  async ngOnInit() {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();

    if (!empty(this.attendeeData)) {
      this.attendee_data = this.attendeeData;
    }

    if (!empty(this.agendaItem)) {
      this.agenda_id = !empty(this.agendaItem['id']) ? this.agendaItem['id'] : (!empty(this.agendaItem['_id']) && isString(this.agendaItem['_id']) ? this.agendaItem['_id'] : '');
      this.agenda_name = this.agendaItem['name'] || '';
      this.agenda_name_slug = this.agendaItem['name_slug'] || '';
      this.agenda_activity_category_slug = this.agendaItem['activity_category_slug'] || '';
      this.agenda_group_date = this.agendaItem['group_date'] || '';
      this.agenda_date = this.agendaItem['date'] || '';
      this.capacity = this.agendaItem['capacity'] || 0;
      this.capacity_full = this.agendaItem['capacity_full'] || false;
      this.capacity_spot_left = this.agendaItem['capacity_spot_left'] || 0;
      if (!empty(this.agendaItem['description'])) {
        this.agenda_description = this.baseService.replaceUrlAndTransformHtml(this.agendaItem['description']);
      }
      this.waiting_list = this.agendaItem['waiting_list'] || 0;
      this.waiting_list_display = this.agendaItem['waiting_list_display'] || 0;
      this.waiting_list_full = this.agendaItem['waiting_list_full'] || false;
      this.waiting_list_spot_left = this.agendaItem['waiting_list_spot_left'] || 0;
    }

    if (!empty(this.attendee_data)) {
      this.attendee_id = !empty(this.attendee_data['id']) ? this.attendee_data['id'] : (!empty(this.attendee_data['_id']) && isString(this.attendee_data['_id']) ? this.attendee_data['_id'] : '');
      let attendee_guests: AttendeeType[] = [];
      if (
        this.attendee_data.guest_attendees_data
        && !empty(this.attendee_data.guest_attendees_data)
        && isArray(this.attendee_data.guest_attendees_data)
      ) {
        attendee_guests = this.attendee_data.guest_attendees_data;
      }

      let main_attendee_field_object: DynamicObjectType = {
        first_name: this.attendee_data['first_name'] || '',
        last_name: this.attendee_data['last_name'] || '',
        agenda_id: this.agenda_id,
        attendee_id: this.attendee_id,
        agenda_date: this.agenda_date || '',
        agenda_name: this.agenda_name || '',
        attendee_registered_for_this_agenda: '',
        input_name_slug: `${this.agenda_name_slug}_${this.agenda_id}_${this.attendee_id}`,
      }

      if (!empty(this.attendee_data.agenda_items) && isArray(this.attendee_data.agenda_items)) {
        const agenda_items = this.attendee_data.agenda_items;
        if (agenda_items && !empty(agenda_items)) {
          for (let index = 0; index < agenda_items.length; index++) {
            const record: DynamicObjectType = agenda_items[index];
            if (
              !empty(record)
              && !empty(record['id'])
              && !empty(record['registration_status'])
              && record['id'] === this.agenda_id
            ) {
              main_attendee_field_object['attendee_registered_for_this_agenda'] = this.getAgendaRegistration(record);
            }
          }
        }
      }

      this.main_attendee_field_input = main_attendee_field_object;
      const guestRegistrationEnabled = await this.appPagesAccessService.getGuestRegistrationEnabled(this.attendeeData);

      if (
        guestRegistrationEnabled
        && !empty(attendee_guests)
        && isArray(attendee_guests)
      ) {
        for (let index = 0; index < attendee_guests.length; index++) {
          const guest_record: AttendeeType = attendee_guests[index];
          if (!empty(guest_record) && !empty(guest_record['id'])) {
            let current_guest_attendee_field_input = {
              first_name: guest_record['first_name'] || '',
              last_name: guest_record['last_name'] || '',
              agenda_id: this.agenda_id,
              attendee_id: guest_record['id'],
              agenda_date: this.agenda_date || '',
              agenda_name: this.agenda_name || '',
              attendee_registered_for_this_agenda: '',
              input_name_slug: `${this.agenda_name_slug}_${this.agenda_id}_${guest_record['id']}`,
            }
            if (
              !empty(guest_record['agenda_items'])
              && isArray(guest_record['agenda_items'])
            ) {
              const guest_agenda_items = guest_record['agenda_items'];
              if (guest_agenda_items && !empty(guest_agenda_items)) {
                for (let index = 0; index < guest_agenda_items.length; index++) {
                  const record: DynamicObjectType = guest_agenda_items[index];
                  if (
                    !empty(record)
                    && !empty(record['id'])
                    && !empty(record['registration_status'])
                    && record['id'] === this.agenda_id
                  ) {
                    current_guest_attendee_field_input['attendee_registered_for_this_agenda'] = this.getAgendaRegistration(record);
                  }
                }
              }
            }
            this.guest_attendee_field_inputs.push(current_guest_attendee_field_input);
          }
        }
      }
    }
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    Object.keys(contentStyles).forEach((prop) => {
      if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
        if (prop === "border") {
          itemStyles += `border-color: ${contentStyles[prop]}; border-style: solid; border-width: 1px;`;
        } else {
          itemStyles += `${prop}: ${contentStyles[prop]};`;
        }
      }
    });
    if (!empty(itemStyles)) {
      return this.baseService.bypassSecurityTrustStyle(itemStyles);
    } else {
      return "";
    }
  }

  rsvpInputClick(event: MouseEvent) {
    const target = event.target as HTMLInputElement;
    if (target) {
      // if (!target.checked) { fix event handler post launch
        const rsvp_no_field = target.getAttribute('data-rsvp_no_field');
        if (
          rsvp_no_field
          && !empty(rsvp_no_field)
          && isString(rsvp_no_field)
          && strtolower(trim(rsvp_no_field)) === 'yes'
        ) {
          const attendee_registered_for_this_agenda = target.getAttribute('data-attendee_registered_for_this_agenda');
          if (
            attendee_registered_for_this_agenda
            && !empty(attendee_registered_for_this_agenda)
            && isString(attendee_registered_for_this_agenda)
            && strtolower(trim(attendee_registered_for_this_agenda)) === 'yes'
          ) {
            const rsvp_no_response_field_id = target.getAttribute('id');
            const agenda_name = target.getAttribute('data-agenda_name');
            const agenda_date = target.getAttribute('data-agenda_date');
            const rsvp_response_field_id = target.getAttribute('data-rsvp-response-field');
            const cancel_modal_data = {
              rsvp_no_response_field_id,
              agenda_name,
              agenda_date,
              rsvp_response_field_id
            };

            const activitiesUpdateModalComponent: NgbModalRef = this.modalService.open(
              ActivitiesUpdateModalComponent,
              {
                animation: true,
                centered: false,
                backdrop: 'static',
                keyboard: false,
                modalDialogClass: 'modal-dialog custom-modal',
              }
            );
            activitiesUpdateModalComponent.componentInstance.data = cancel_modal_data;
          } else {
            target.checked = true;
          }
        } else {
          target.checked = true;
        }
      // }

      const element_target_id = target.getAttribute('data-rsvp-response-field');

      if (element_target_id) {
        const inputElement = document.getElementById(element_target_id) as HTMLInputElement;
        if (inputElement) {
          inputElement.checked = false;
        }
      }
    }
  }

  private getAgendaRegistration(
    agenda_item: DynamicObjectType = []
  ) {
    if (!empty(agenda_item)) {
      if (agenda_item['id'] === this.agenda_id) {
        let attendee_registered_for_this_agenda = '';
        if (
          agenda_item['registration_status'] === 'REGISTERED'
          || agenda_item['registration_status'] === 'WAITING-LIST'
        ) {
          attendee_registered_for_this_agenda = 'Yes';
        } else if (agenda_item['registration_status'] === 'RSVP-NO') {
          attendee_registered_for_this_agenda = 'No';
        }

        return attendee_registered_for_this_agenda;
      }
    }
    return '';
  }

  protected readonly empty = empty;
  protected readonly isArray = isArray;
  protected readonly isObject = isObject;
  protected readonly strtolower = strtolower;
  protected readonly strtoupper = strtoupper;
  protected readonly trim = trim;
}
