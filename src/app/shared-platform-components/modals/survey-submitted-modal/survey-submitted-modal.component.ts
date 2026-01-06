import { Component, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from '../../../services/layout.service';
import { DynamicObjectType } from '@self-config/types';
import { empty, inArray, isString, trim } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-survey-submitted-modal',
  templateUrl: './survey-submitted-modal.component.html',
  styleUrls: ['./survey-submitted-modal.component.css']
})
export class SurveySubmittedModalComponent implements OnInit {
  modal_popups: DynamicObjectType = {};
  primary_color: string = '';
  headline_font: string = '';
  body_font: string = '';
  button_font: string = '';
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  survey_submitted_modal_popup_title: SafeHtml = '';
  survey_submitted_modal_popup_subtitle: SafeHtml = '';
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
        !empty(trim(this.modal_popups['survey_submitted_modal_popup_title'])) 
      ) {
        this.survey_submitted_modal_popup_title = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['survey_submitted_modal_popup_title']);
      }
      if (
        !empty(trim(this.modal_popups['survey_submitted_modal_popup_subtitle'])) 
      ) {
        this.survey_submitted_modal_popup_subtitle = this.baseService.replaceUrlAndTransformHtml(this.modal_popups['survey_submitted_modal_popup_subtitle']);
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
