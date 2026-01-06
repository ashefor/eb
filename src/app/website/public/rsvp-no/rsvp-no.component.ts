import { Component, OnInit, ElementRef, Renderer2 } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CurrentClientEventTemplateType, DynamicObjectType } from '@self-config/types';
import { BaseService } from '@self-config/services/base.service';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { empty, isObject, isString, trim } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-rsvp-no',
  templateUrl: './rsvp-no.component.html',
  styleUrls: ['./rsvp-no.component.css']
})
export class RsvpNoComponent implements OnInit {
  $body_background_type: string = 'image';
  $body_background_color: string = "";
  $body_background_image: string = "";
  selected_template_page: string = '';
  $content_styles: DynamicObjectType = {};
  $general_template_data: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  $current_event: DynamicObjectType = {};
  $body_styles: string = ''
  $body_background_uploaded_image_height: number = 0;
  $body_background_uploaded_image_width: number = 0;
  $accent_color_1: string = '';
  $accent_color_2: string = '';
  $primary_color: string = '';
  $secondary_color: string = '';
  $headline_font: string = '';
  $button_font: string = '';
  $body_font: string = '';
  use_default_fonts: boolean = true;
  response_text: SafeHtml = '';
  response_text_2: SafeHtml = '';
  default_response_text_container_styles: DynamicObjectType = {};
  default_sorry_text_container_styles: DynamicObjectType = {};

  constructor(
    private activeModals: NgbModal,
    private baseService: BaseService,
    private layoutService: LayoutService,
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    this.activeModals.dismissAll();
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.$current_template_data = await this.baseService.selectedPageTemplateData();
    this.$current_event = this.baseService.currentEvent;
    this.selected_template_page = await this.baseService.selectedTemplatePage();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});
    this.$general_template_design_settings = !empty(this.$current_template_data) && !empty(this.$current_template_data['general']) ? this.$current_template_data['general'] : {};
    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.$primary_color = currentTemplateGlobalStyles['primary_color'];
        this.default_response_text_container_styles['color'] = this.$primary_color;
        this.default_sorry_text_container_styles['color'] = this.$primary_color;
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.$headline_font = currentTemplateGlobalStyles['headline_font'];
        if (empty(this.use_default_fonts)) {
          this.default_response_text_container_styles['font-family'] = this.$headline_font;
          this.default_sorry_text_container_styles['font-family'] = this.$headline_font;
        }
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.$button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.$body_font = currentTemplateGlobalStyles['body_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.$secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.$accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_1'])) {
        this.$accent_color_1 = currentTemplateGlobalStyles['accent_color_1'];
      }
    }

    if (
      !empty(trim(this.$current_template_data['response_text']))
      && isString(this.$current_template_data['response_text'])
    ) {
      this.response_text = this.baseService.replaceUrlAndTransformHtml(trim(this.$current_template_data['response_text']))
    }
    if (
      !empty(trim(this.$current_template_data['response_text_2']))
      && isString(this.$current_template_data['response_text_2'])
    ) {
      this.response_text_2 = this.baseService.replaceUrlAndTransformHtml(trim(this.$current_template_data['response_text_2']))
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background_type'])) {
      this.$body_background_type = this.$current_template_data['body_style']['background_type'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.$current_template_data['header_1_style']['background_type'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.$general_template_data['header_1_style']['background_type'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.$content_styles = this.$current_template_data['content_styles'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background-color'])) {
      this.$body_background_color = this.$current_template_data['body_style']['background-color'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-color'])) {
      this.$body_background_color = this.$current_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-color'])) {
      this.$body_background_color = this.$general_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$accent_color_1)) {
      this.$body_background_color = this.$accent_color_1;
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background-image'])) {
      this.$body_background_image = this.$current_template_data['body_style']['background-image'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-image'])) {
      this.$body_background_image = this.$current_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-image'])) {
      this.$body_background_image = this.$general_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_design_settings['header_1']) && !empty(this.$general_template_design_settings['header_1']['background_image'])) {
      this.$body_background_image = this.$general_template_design_settings['header_1']['background_image'];
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['body_style']) &&
      !empty (this.$current_template_data['body_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$current_template_data['body_style']['uploaded_image_height'];
    } else if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$current_template_data['header_1_style']['uploaded_image_height'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$general_template_data['header_1_style']['uploaded_image_height'];
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['body_style']) &&
      !empty (this.$current_template_data['body_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$current_template_data['body_style']['uploaded_image_width'];
    } else if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$current_template_data['header_1_style']['uploaded_image_width'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$general_template_data['header_1_style']['uploaded_image_width'];
    }

    this.$body_styles = "";
    if (!empty(this.$body_background_type)) {
      if (this.$body_background_type === 'solid-color' && !empty(this.$body_background_color)) {
        this.$body_styles += `background: ${this.$body_background_color};`
      } else if (this.$body_background_type === 'image' && !empty(this.$body_background_image)) {
        this.$body_styles += `background: url(${this.$body_background_image}); background-repeat: no-repeat; background-size: cover; ${!empty(this.$body_background_color) ? 'background-color: ' + this.$body_background_color + ';' : ''}`;
      }
    }
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    if (
      !empty(contentStyles)
      && isObject(contentStyles)
    ) {
      Object.keys(contentStyles).forEach((prop) => {
        if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
          if (prop === 'border') {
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
    }
    return '';
  }

  protected readonly empty = empty;
}
