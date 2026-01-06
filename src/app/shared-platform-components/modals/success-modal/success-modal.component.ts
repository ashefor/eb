import { Component, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from '../../../services/layout.service';
import { DynamicObjectType } from '@self-config/types';
import { empty, inArray, isObject, isString, trim } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-success-modal',
  templateUrl: './success-modal.component.html',
  styleUrls: ['./success-modal.component.css']
})
export class SuccessModalComponent implements OnInit {
  data: DynamicObjectType = {};
  message: string = '';
  success_message: SafeHtml = '';
  modal_popups: DynamicObjectType = {};
  success_modal_popup_body_text: SafeHtml = ''
  primary_color: string = '';
  headline_font: string = '';
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  button_font: string = '';
  body_font: string = '';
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
    if (
      !empty(this.data)
      && isObject(this.data)
      && isString(this.data['success_message'])
    ) {
      this.success_message = this.baseService.replaceUrlAndTransformHtml(this.data['success_message']);
    } else if (
      !empty(this.data)
      && isObject(this.data)
      && isString(this.data['message'])
    ) {
      this.success_message = this.baseService.replaceUrlAndTransformHtml(this.data['message']);
    }
    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.body_font = currentTemplateGlobalStyles['body_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    Object.keys(contentStyles).forEach((prop) => {
      if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
        if (prop === 'border') {
          itemStyles += `border-color: ${contentStyles[prop]}; border-style: solid; border-width: 1px;`;
        }  else {
          itemStyles += `${prop}: ${contentStyles[prop]};`;
        }
      }
    });
    if (!empty(itemStyles)) {
      return this.baseService.bypassSecurityTrustStyle(itemStyles);
    } else {
      return '';
    }
  }

  dismiss() {
    const result = {
      redirectUrl: this.data['redirectUrl'],
    }
    this.activeModal.close(result);
  }

  protected readonly empty = empty
  protected readonly inArray = inArray
}
