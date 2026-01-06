import { Component, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from '../../../services/layout.service';
import { AttendeeType, DynamicObjectType } from '@self-config/types';
import { empty, inArray, isObject, isString, trim } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-registration-updated-modal',
  templateUrl: './registration-updated-modal.component.html',
  styleUrls: ['./registration-updated-modal.component.css']
})
export class RegistrationUpdatedModalComponent implements OnInit {
  attendee_data: AttendeeType = {} as AttendeeType;
  modal_popups: DynamicObjectType = {};
  updated_registration_modal_popup_header_text: SafeHtml = '';
  updated_registration_popup_body_text: SafeHtml = ''
  primary_color: string = '';
  headline_font: string = '';
  button_font: string = '';
  body_font: string = '';
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  contact_email: string = '';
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
    const currentEvent = await this.baseService.currentEvent();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    this.modal_popups = (!empty(design_templates) && !empty(design_templates['modal_popups'])) ? design_templates['modal_popups'] : {};
    if (!empty(this.modal_popups)) {
      if (
        !empty(this.modal_popups['updated_registration_modal_popup_header_text'])
      ) {
        this.updated_registration_modal_popup_header_text = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['updated_registration_modal_popup_header_text']);
      }
      if (
        isString(this.modal_popups['updated_registration_popup_body_text'])
        && !empty(trim(this.modal_popups['updated_registration_popup_body_text']))
      ) {
        this.updated_registration_popup_body_text = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['updated_registration_popup_body_text']);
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
    if (!empty(currentEvent)) {
      if (!empty(currentEvent['administrator_email']) && isString(currentEvent['administrator_email'])) {
        this.contact_email = currentEvent['administrator_email'];
      }
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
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
      });
      if (!empty(itemStyles)) {
        return this.baseService.bypassSecurityTrustStyle(itemStyles);
      } else {
        return '';
      }
    } else {
      return '';
    }
  }

  dismiss(redirectUrl?: string) {
    const result = {
      redirectUrl
    }
    this.activeModal.close(result);
  }

  protected readonly empty = empty
  protected readonly inArray = inArray
}
