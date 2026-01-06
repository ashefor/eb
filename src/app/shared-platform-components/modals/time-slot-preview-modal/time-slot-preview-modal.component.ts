import { trigger, state, style, transition, animate } from '@angular/animations';
import { Component, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BaseService } from '@self-config/services/base.service';
import { CurrentClientEventTemplateType, CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { empty, inArray, isObject, isString } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';
import { TimeSlotPreviewItem } from 'src/app/website/protected/registration/types';

@Component({
  selector: 'app-time-slot-preview-modal',
  templateUrl: './time-slot-preview-modal.component.html',
  styleUrls: ['./time-slot-preview-modal.component.css'],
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
export class TimeSlotPreviewModalComponent implements OnInit {
  previewSlots: TimeSlotPreviewItem[] = [];
  data: DynamicObjectType = {};
  modal_popups: DynamicObjectType = {};
  success_modal_popup_body_text: SafeHtml = ''
  primary_color: string = '';
  headline_font: string = '';
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  button_font: string = '';
  body_font: string = '';
  use_default_fonts: boolean = true;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  default_heading_text_styles: DynamicObjectType = {};
  selected_page_template_data: DynamicObjectType = {};
  current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  open: boolean = true;
  selectedAccordionIndex: number = 0;

  constructor(
    public activeModal: NgbActiveModal,
    private baseService: BaseService,
    private layoutService: LayoutService
  ) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();

  }

  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    this.current_client_event_template = currentEventTemplateData;
    this.lastedUpdatedGlobalStyling = !empty(this.current_client_event_template) && !empty(this.current_client_event_template['lasted_updated_global_styling']) ? this.current_client_event_template['lasted_updated_global_styling'] : 0;

    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    this.modal_popups = (!empty(design_templates) && !empty(design_templates['modal_popups'])) ? design_templates['modal_popups'] : {};

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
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

    const content_styles = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['content_styles']) ? this.selected_page_template_data['content_styles'] : {};
    this.$content_styles = !empty(content_styles) && isObject(content_styles) ? content_styles : {};

    if (
      !empty(this.selected_page_template_data)
    ) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
    }
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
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
  }

  dismiss() {
    const result = {
      redirectUrl: this.data['redirectUrl'],
    }
    this.activeModal.close(result);
  }

    toggleAccordion(index: number) {
    // this.open = !this.open;
    this.selectedAccordionIndex === index ? this.selectedAccordionIndex = -1 : this.selectedAccordionIndex = index;
  }

  protected readonly empty = empty
  protected readonly inArray = inArray
}
