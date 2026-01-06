import { Component, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AttendeeType, DynamicObjectType } from '@self-config/types';
import { empty, inArray, isObject, isString, trim } from '@self-config/utils/auxiliary';
import moment from 'moment';
import { LayoutService } from '../../../services/layout.service';
import { BaseService } from '@self-config/services/base.service';

@Component({
  selector: 'app-activities-update-modal',
  templateUrl: './activities-update-modal.component.html',
  styleUrls: ['./activities-update-modal.component.css']
})
export class ActivitiesUpdateModalComponent implements OnInit {
  data: DynamicObjectType = {};
  activity_id: string = '';
  attendee_data: AttendeeType = {} as AttendeeType;
  modal_popups: DynamicObjectType = {};
  activities_popup_title: SafeHtml = '';
  primary_color: string = '';
  headline_font: string = '';
  body_font: string = '';
  button_font: string = '';
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  activity_day: string = '';
  activity_name: string = '';
  rsvp_no_response_field_id: string = '';
  rsvp_response_field_id: string = '';
  use_default_fonts: boolean = true;

  constructor(
    public activeModal: NgbActiveModal,
    private baseService: BaseService,
    private layoutService: LayoutService
  ) { }


  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    this.modal_popups = (!empty(design_templates) && !empty(design_templates['modal_popups'])) ? design_templates['modal_popups'] : {};
    if (!empty(this.modal_popups)) {
      if (
        isString(this.modal_popups['activities_popup_title'])
        && !empty(trim(this.modal_popups['activities_popup_title']))
      ) {
        this.activities_popup_title = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['activities_popup_title']);
      }
    }
    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.body_font = currentTemplateGlobalStyles['body_font'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    if (
      !empty(this.data)
      && isObject(this.data)
    ) {
      const { 
        rsvp_no_response_field_id,
        agenda_name,
        agenda_date,
        rsvp_response_field_id
      } = this.data
      if (
        rsvp_no_response_field_id
        && !empty(rsvp_no_response_field_id)
        && isString(rsvp_no_response_field_id)
      ) {
        this.rsvp_no_response_field_id = rsvp_no_response_field_id;
      }
      if (
        rsvp_response_field_id
        && !empty(rsvp_response_field_id)
        && isString(rsvp_response_field_id)
      ) {
        this.rsvp_response_field_id = rsvp_response_field_id;
      }
      if (
        agenda_name
        && !empty(agenda_name)
        && isString(agenda_name)
      ) {
        this.activity_name = agenda_name;
      }
      if (
        agenda_date
        && !empty(agenda_date)
        && isString(agenda_date)
      ) {
        this.activity_day = moment(agenda_date, 'MM/DD/YYYY').format('dddd, DD');
      }
    }

    if (!empty(this.attendee_data)) {

    }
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
        return '';
      }
    } else {
      return '';
    }
  }

  handleRsvpInput() {
    if (
      !empty(this.rsvp_no_response_field_id)
      && !empty(this.rsvp_response_field_id)
    ) {
      const rsvpInputElement = document.getElementById(this.rsvp_response_field_id) as HTMLInputElement;
      if (rsvpInputElement) {
        rsvpInputElement.checked = false;
      }

      const rsvpNoInputElement = document.getElementById(this.rsvp_no_response_field_id) as HTMLInputElement;
      if (rsvpNoInputElement) {
        rsvpNoInputElement.checked = true;
      }
    }
    this.activeModal.close();
  }

  dismiss() {
    if (
      !empty(this.rsvp_no_response_field_id)
      && !empty(this.rsvp_response_field_id)
    ) {
      const rsvpInputElement = document.getElementById(this.rsvp_response_field_id) as HTMLInputElement;
      if (rsvpInputElement) {
        rsvpInputElement.checked = true;
      }

      const rsvpNoInputElement = document.getElementById(this.rsvp_no_response_field_id) as HTMLInputElement;
      if (rsvpNoInputElement) {
        rsvpNoInputElement.checked = false;
      }
    }
    this.activeModal.close();
  }

  protected readonly empty = empty
  protected readonly inArray = inArray
}
