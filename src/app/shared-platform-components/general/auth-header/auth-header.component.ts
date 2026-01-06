import { Component, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import moment from 'moment';
import { BaseService } from '@self-config/services/base.service';
import { DynamicObjectType } from '@self-config/types';
import { date, empty, isArray, isObject, isString } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-auth-header',
  templateUrl: './auth-header.component.html',
  styleUrls: ['./auth-header.component.css']
})
export class AuthHeaderComponent implements OnInit {
  $header_1_background_type: string = 'image';
  $header_1_background_color: string = '';
  $header_1_background_image: string = '';
  $header_1_display: string = '';
  $header_1_uploaded_image_height: number = 0;
  $header_1_uploaded_image_width: number = 0;
  $current_template_data: DynamicObjectType = {};
  $general_template_data: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $content_styles: DynamicObjectType = {};
  $general_content_styles: DynamicObjectType = {};
  $header_1_container_styles = '';
  $current_event: DynamicObjectType = {};
  event_details_logo : SafeHtml = '';
  event_name: SafeHtml = '';
  event_date_location: SafeHtml = '';
  general_template_event_logo : SafeHtml = '';
  current_event_title: string = '';
  current_event_city: string = '';
  current_event_state: string = '';
  current_event_start: string = '';
  showEventCityAndState: boolean = false;
  default_header_1_event_name_wrapper_styles: DynamicObjectType = {};
  default_header_1_event_date_container_styles: DynamicObjectType = {};

  primary_color: string = '';
  secondary_color: string = '';
  accent_color_1: string = '';
  accent_color_2: string = '';
  neutral_color_1: string = '';
  neutral_color_2: string = '';
  headline_font: string = '';
  button_font: string = '';
  body_font: string = '';
  use_default_fonts: boolean = true;
  currentTemplateGlobalStyles: DynamicObjectType = {};
  lastedUpdatedGlobalStyling: number = 0;
  currentTemplateLastUpdated: number = 0;

  constructor(
    private baseService: BaseService,
    private layoutService: LayoutService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    const $current_template_data = await this.baseService.selectedPageTemplateData();
    this.$current_event = await this.baseService.currentEvent();
    this.$current_template_data = !empty($current_template_data) ? $current_template_data : {};
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : {};
    this.$general_template_design_settings = !empty($current_template_data) && !empty($current_template_data['general']) ? $current_template_data['general'] : {};
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['last_updated'])) {
      this.currentTemplateLastUpdated = this.$current_template_data['last_updated'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['last_updated'])) {
      this.currentTemplateLastUpdated = this.$general_template_data['last_updated'];
    }

    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();

    if (
      currentTemplateGlobalStyles
      && !empty(currentTemplateGlobalStyles)
      && isObject(currentTemplateGlobalStyles)
    ) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_1'])) {
        this.accent_color_1 = currentTemplateGlobalStyles['accent_color_1'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['neutral_color_1'])) {
        this.neutral_color_1 = currentTemplateGlobalStyles['neutral_color_1'];
      }
      if (!empty(currentTemplateGlobalStyles['neutral_color_2'])) {
        this.neutral_color_2 = currentTemplateGlobalStyles['neutral_color_2'];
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
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background_type'])) {
      this.$header_1_background_type = this.$current_template_data['header_1_style']['background_type'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background_type'])) {
      this.$header_1_background_type = this.$general_template_data['header_1_style']['background_type'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['display'])) {
      this.$header_1_display = this.$current_template_data['header_1_style']['display'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['display'])) {
      this.$header_1_display = this.$general_template_data['header_1_style']['display'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.$content_styles = this.$current_template_data['content_styles'];
    }

    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['content_styles'])) {
      this.$general_content_styles = this.$general_template_data['content_styles'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-color'])) {
      this.$header_1_background_color = this.$current_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-color'])) {
      this.$header_1_background_color = this.$general_template_data['header_1_style']['background-color'];
    } else if (!empty(this.accent_color_1)) {
      this.$header_1_background_color = this.accent_color_1;
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-image'])) {
      this.$header_1_background_image = this.$current_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-image'])) {
      this.$header_1_background_image = this.$general_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_design_settings['header_1']) && !empty(this.$general_template_design_settings['header_1']['background_image'])) {
      this.$header_1_background_image = this.$general_template_design_settings['header_1']['background_image'];
    }
    this.$header_1_container_styles = !empty(this.$header_1_display) ? `display: ${this.$header_1_display};` : "";
    if (!empty(this.$header_1_background_type)) {
      if (this.$header_1_background_type === 'solid-color' && !empty(this.$header_1_background_color)) {
        this.$header_1_container_styles = `background: ${this.$header_1_background_color}`;
      } else if (this.$header_1_background_type === 'image' && !empty(this.$header_1_background_image)) {
        this.$header_1_container_styles = `background: url(${this.$header_1_background_image}); background-repeat: no-repeat; background-size: 100%;${!empty(this.$header_1_background_color) ? 'background-color: ' + this.$header_1_background_color + ';' : ''}`;
      }    
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$header_1_uploaded_image_width = this.$current_template_data['header_1_style']['uploaded_image_width'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$header_1_uploaded_image_width = this.$general_template_data['header_1_style']['uploaded_image_width'];
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$header_1_uploaded_image_height = this.$current_template_data['header_1_style']['uploaded_image_height'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$header_1_uploaded_image_height = this.$general_template_data['header_1_style']['uploaded_image_height'];
    }

    if ((!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['event_logo']))) {
      this.event_details_logo = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['event_logo']);
    } else if ((!empty(this.$general_template_data['header_1']) && !empty(this.$general_template_data['header_1']['event_logo']))) {
      this.event_details_logo = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_1']['event_logo']);
    }

    if ((!empty(this.$general_template_design_settings) && !empty(this.$general_template_design_settings['event_logo']))) {
      this.general_template_event_logo = this.baseService.replaceUrlAndTransformHtml(this.$general_template_design_settings['event_logo']);
    }

    if ((!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['event_name']))) {
      this.event_name = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['event_name']);
    } else if ((!empty(this.$general_template_data['header_1']) && !empty(this.$general_template_data['header_1']['event_name']))) {
      this.event_name = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_1']['event_name']);
    }

    if ((!empty(this.$current_template_data['header_1']) && !empty(this.$current_template_data['header_1']['event_date_location']))) {
      this.event_date_location = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_1']['event_date_location']);
    } else if ((!empty(this.$general_template_data['header_1']) && !empty(this.$general_template_data['header_1']['event_date_location']))) {
      this.event_date_location = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_1']['event_date_location']);
    }

    if (!empty(this.primary_color)) {
      this.default_header_1_event_name_wrapper_styles['color'] = this.primary_color;
      this.default_header_1_event_date_container_styles['color'] = this.primary_color;
    }

    if (empty(this.use_default_fonts)) {
      if (!empty(this.headline_font)) {
        this.default_header_1_event_name_wrapper_styles['font-family'] = this.headline_font;
      }
      if (!empty(this.body_font)) {
        this.default_header_1_event_date_container_styles['font-family'] = this.body_font;
      }
    }

    if (!empty(this.$current_event) && !empty(this.$current_event['title'])) {
      this.current_event_title = this.$current_event['title'];
    }
    if (!empty(this.$current_event) && !empty(this.$current_event['city'])) {
      this.current_event_city = this.$current_event['city'];
    }
    if (!empty(this.$current_event) && !empty(this.$current_event['state'])) {
      this.current_event_state = this.$current_event['state'];
    }
    if (!empty(this.$current_event) && !empty(this.$current_event['start'])) {
      this.current_event_start = this.$current_event['start'];
    }

    if (!empty(this.$current_event) && (!empty(this.current_event_city) || !empty(this.current_event_state))) {
      this.showEventCityAndState = true
    }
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

  get startDate() {
    return moment(this.$current_event['start']).format('LL');
  }


  protected readonly empty = empty
  protected readonly isString = isString
  protected readonly is_array = isArray
  protected readonly custom_date = date
  protected readonly isObject = isObject
}
