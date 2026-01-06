import { Component, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { count, empty, isObject, isString, strtolower, trim } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';
import { SwiperOptions } from 'swiper/types';

@Component({
  selector: 'app-unavailable',
  templateUrl: './unavailable.component.html',
  styleUrls: ['./unavailable.component.css']
})
export class UnavailableComponent implements OnInit {
  $body_background_type = 'image';
  $body_background_color = "";
  $body_background_image = "";
  selected_template_page: string = '';
  $content_styles: DynamicObjectType = {};
  $general_content_styles: DynamicObjectType = {};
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
  error_header_text: SafeHtml = '';
  error_response_text: SafeHtml = '';

  error_404_heading_group_content_type: string = 'text';
  error_404_heading_content_switch_image: SafeHtml = '';
  error_404_heading_content_switch_video: SafeUrl = '';

  error_404_text_group_content_type: string = 'text';
  error_404_text_content_switch_image: SafeHtml = '';
  error_404_text_content_switch_video: SafeUrl = '';

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  headingCarouselConfig: SwiperOptions = {
    slidesPerView: 1,
    navigation: false
  }

  textContentCarouselConfig: SwiperOptions = {
    slidesPerView: 1,
    navigation: false
  }

  error_404_heading_content_switch_carousel_items?: { [key: string]: { idx: number, link: string, type: string } };
  error_404_text_content_switch_carousel_items?: { [key: string]: { idx: number, link: string, type: string } };

  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  use_default_fonts: boolean = true;
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(private baseService: BaseService, private layoutService: LayoutService) { }
  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.$current_template_data = await this.baseService.selectedPageTemplateData();
    this.$current_event = await this.baseService.currentEvent();
    this.selected_template_page = await this.baseService.selectedTemplatePage();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});
    this.$general_template_design_settings = !empty(this.$current_template_data) && !empty(this.$current_template_data['general']) ? this.$current_template_data['general'] : {};

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.$primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.$headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.$button_font = currentTemplateGlobalStyles['button_font'];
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
      isString(this.$current_template_data['error_header_text'])
      && !empty(trim(this.$current_template_data['error_header_text']))
    ) {
      this.error_header_text = this.baseService.replaceUrlAndTransformHtml(trim(this.$current_template_data['error_header_text']))
    }
    if (
      isString(this.$current_template_data['error_response_text'])
      && !empty(trim(this.$current_template_data['error_response_text']))
    ) {
      this.error_response_text = this.baseService.replaceUrlAndTransformHtml(trim(this.$current_template_data['error_response_text']))
    }

    // error404 heading content switching start
    if ((!empty(this.$current_template_data['error_404_heading_content_switch_carousel_items']) && !empty(this.$current_template_data['error_404_heading_content_switch_carousel_items']))) {
      this.error_404_heading_content_switch_carousel_items = this.$current_template_data['error_404_heading_content_switch_carousel_items'];
      if (!empty(this.error_404_heading_content_switch_carousel_items) && Object.values(this.error_404_heading_content_switch_carousel_items!).length > 1) {
        this.headingCarouselConfig = {
          ...this.headingCarouselConfig, loop: true,
          navigation: {
            nextEl: '.prev',
            prevEl: '.next',
            enabled: true
          },
          autoplay: {
            delay: 2500,
            disableOnInteraction: false
          }
        }
      }
    }

    if ((!empty(this.$current_template_data['error_404_text_content_switch_carousel_items']) && !empty(this.$current_template_data['error_404_text_content_switch_carousel_items']))) {
      this.error_404_text_content_switch_carousel_items = this.$current_template_data['error_404_text_content_switch_carousel_items'];
      if (!empty(this.error_404_text_content_switch_carousel_items) && Object.values(this.error_404_text_content_switch_carousel_items!).length > 1) {
        this.textContentCarouselConfig = {
          ...this.textContentCarouselConfig, loop: true,
          navigation: {
            nextEl: '.prev',
            prevEl: '.next',
            enabled: true
          },
          autoplay: {
            delay: 2500,
            disableOnInteraction: false
          }
        }
      }
    }

    if (!empty(this.$current_template_data['error_404_heading_media_group_type_field'])) {
      this.error_404_heading_group_content_type = this.$current_template_data['error_404_heading_media_group_type_field'];
    }

    if (!empty(this.$current_template_data['error_404_heading_content_switch_image'])) {
      this.error_404_heading_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['error_404_heading_content_switch_image']);
    }

    if (!empty(this.$current_template_data['error_404_heading_content_switch_video'])) {
      this.error_404_heading_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['error_404_heading_content_switch_video']);
    }
    // error404 heading content switching end

    // error404 description content switching start
    if (!empty(this.$current_template_data['error_404_text_media_group_type_field'])) {
      this.error_404_text_group_content_type = this.$current_template_data['error_404_text_media_group_type_field'];
    }

    if (!empty(this.$current_template_data['error_404_text_content_switch_image'])) {
      this.error_404_text_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['error_404_text_content_switch_image']);
    }

    if (!empty(this.$current_template_data['error_404_text_content_switch_video'])) {
      this.error_404_text_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['error_404_text_content_switch_video']);
    }
    // error404 description content switching end


    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background_type'])) {
      this.$body_background_type = this.$current_template_data['body_style']['background_type'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.$current_template_data['header_1_style']['background_type'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.$general_template_data['header_1_style']['background_type'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.$content_styles = this.$current_template_data['content_styles'];
    } if (!empty(this.$general_template_data) && !empty(this.$general_template_data['content_styles'])) {
      this.$general_content_styles = this.$general_template_data['content_styles'];
    }
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['last_updated'])) {
      this.currentTemplateLastUpdated = this.$current_template_data['last_updated'];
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
        this.$body_styles += `background: url(${this.$body_background_image}); background-repeat: no-repeat; background-size: 100%;${!empty(this.$body_background_color) ? 'background-color: ' + this.$body_background_color + ';' : ''}`;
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
  protected readonly strtolower = strtolower;
  protected readonly count = count
}
