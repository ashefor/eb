import { Component, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from '../../../services/layout.service';
import {AttendeeType, DynamicObjectType} from '@self-config/types';
import { empty, inArray, isString, trim } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-registration-saved-modal',
  templateUrl: './registration-saved-modal.component.html',
  styleUrls: ['./registration-saved-modal.component.css']
})
export class RegistrationSavedModalComponent implements OnInit {
  modal_popups: DynamicObjectType = {};
  saved_registration_modal_popup_header_title: SafeHtml = '';
  saved_registration_popup_content_body_text: SafeHtml = '';
  primary_color: string = '';
  headline_font: string = '';
  button_font: string = '';
  body_font: string = '';
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  first_name: string = '';
  last_name: string = '';
  use_default_fonts: boolean = true;
  user: AttendeeType = {} as AttendeeType;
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
    if (!empty(this.modal_popups)) {
      if (
        !empty(this.modal_popups['saved_registration_modal_popup_header_title'])
      ) {
        this.saved_registration_modal_popup_header_title = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['saved_registration_modal_popup_header_title']);
      }
      if (
        isString(this.modal_popups['saved_registration_popup_content_body_text'])
        && !empty(trim(this.modal_popups['saved_registration_popup_content_body_text']))
      ) {
        this.saved_registration_popup_content_body_text = trim(this.modal_popups['saved_registration_popup_content_body_text']);
        if (String(this.saved_registration_popup_content_body_text).indexOf("{{") > -1 && String(this.saved_registration_popup_content_body_text).indexOf("}}") > -1) {
          this.saved_registration_popup_content_body_text = this.baseService.handlebarRenderSelectedTemplate(String(this.saved_registration_popup_content_body_text), this.user);
        }
        this.saved_registration_popup_content_body_text = this.baseService.replaceUrlAndTransformHtml(String(this.saved_registration_popup_content_body_text));
      }
    }
    if (!empty(this.user)) {
      if (!empty(this.user['first_name'])) {
        this.first_name = this.user['first_name'];
      }
      if (!empty(this.user['last_name'])) {
        this.last_name = this.user['last_name'];
      }
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
  }

   createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    Object.keys(contentStyles).forEach((prop) => {
      if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
        if (prop === "border") {
          itemStyles += `border-color: ${contentStyles[prop]}; border-style: solid; border-width: 1px;`;
        }  else {
          itemStyles += `${prop}: ${contentStyles[prop]};`;
        }
      }
    })
    if (!empty(itemStyles)) {
      return this.baseService.bypassSecurityTrustStyle(itemStyles);
    } else {
      return "";
    }
  }

  dismiss() {
    this.activeModal.close();
  }

  protected readonly empty = empty
  protected readonly inArray = inArray
}
