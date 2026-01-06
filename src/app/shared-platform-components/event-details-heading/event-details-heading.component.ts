import { Component, Input, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import moment from 'moment';
import { BaseService } from '@self-config/services/base.service';
import { BASE_CONTENT_SWITCH_CAROUSEL_CONFIG, CarouselMedia, CONTENT_SWITCH_CAROUSEL_CONFIG, CurrentEventType, DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE, DynamicObjectType } from '@self-config/types';
import { count, date, empty, isArray, isObject, isString, strtolower } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';
import { SwiperOptions } from 'swiper/types';

@Component({
  selector: 'app-event-details-heading',
  templateUrl: './event-details-heading.component.html',
  styleUrls: ['./event-details-heading.component.css']
})
export class EventDetailsHeadingComponent implements OnInit {
  $header_2_background_type: string = 'image';
  $header_2_background_color: string = '';
  $header_2_background_image: string = '';
  $header_2_display: string = '';
  $header_2_uploaded_image_height: number = 0;
  $header_2_uploaded_image_width: number = 0;
  $general_template_data: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $content_styles: DynamicObjectType = {};
  $general_content_styles: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  $header_2_container_styles: SafeStyle = '';
  $current_event: DynamicObjectType = {};
  event_details_logo: SafeHtml = '';
  event_name: SafeHtml = '';
  event_date_location: SafeHtml = '';
  general_template_event_logo: SafeHtml = '';
  current_event_title: string = '';
  current_event_city: string = '';
  current_event_state: string = '';
  current_event_start: string = '';
  showEventCityAndState = false;

  default_header_2_event_name_wrapper_styles: DynamicObjectType = {};
  default_header_2_event_date_container_styles: DynamicObjectType = {};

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

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  header_2_group_content_type = 'image';
  header_text: SafeHtml = '';
  event_logo_video: SafeUrl = '';

  header_2_title_group_content_type = 'text';
  event_name_image_content_html: SafeHtml = '';
  event_name_content_switch_video: SafeUrl = '';

  header_2_event_date_group_content_type = 'text';
  event_date_location_switch_image: SafeHtml = '';
  event_date_location_switch_video: SafeUrl = '';

  header2_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  header2CarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  header_2_title_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  header2TitleCarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  header_2_event_date_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  header2EventDateCarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;
  currentTemplateGlobalStyles: DynamicObjectType = {};
  lastedUpdatedGlobalStyling: number = 0;
  currentTemplateLastUpdated: number = 0;

  constructor(
    private baseService: BaseService,
    private layoutService: LayoutService
  ) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    const $current_template_data = await this.baseService.selectedPageTemplateData();
    this.$current_event = await this.baseService.currentEvent();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$current_template_data = !empty($current_template_data) ? $current_template_data : {};
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : {};
    this.$general_template_design_settings = !empty($current_template_data) && !empty($current_template_data['general']) ? $current_template_data['general'] : {};
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['last_updated'])) {
      this.currentTemplateLastUpdated = this.$current_template_data['last_updated'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['last_updated'])) {
      this.currentTemplateLastUpdated = this.$general_template_data['last_updated'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_2_style']) && !empty(this.$current_template_data['header_2_style']['background_type'])) {
      this.$header_2_background_type = this.$current_template_data['header_2_style']['background_type'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_2_style']) && !empty(this.$general_template_data['header_2_style']['background_type'])) {
      this.$header_2_background_type = this.$general_template_data['header_2_style']['background_type'];
    }
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_2_style']) && !empty(this.$current_template_data['header_2_style']['display'])) {
      this.$header_2_display = this.$current_template_data['header_2_style']['display'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_2_style']) && !empty(this.$general_template_data['header_2_style']['display'])) {
      this.$header_2_display = this.$general_template_data['header_2_style']['display'];
    }
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.$content_styles = this.$current_template_data['content_styles'];
    }
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['content_styles'])) {
      this.$general_content_styles = this.$general_template_data['content_styles'];
    }
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_2_style']) && !empty(this.$current_template_data['header_2_style']['background-color'])) {
      this.$header_2_background_color = this.$current_template_data['header_2_style']['background-color'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_2_style']) && !empty(this.$general_template_data['header_2_style']['background-color'])) {
      this.$header_2_background_color = this.$general_template_data['header_2_style']['background-color'];
    } else if (!empty(this.accent_color_1)) {
      this.$header_2_background_color = this.accent_color_1;
    }
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_2_style']) && !empty(this.$current_template_data['header_2_style']['background-image'])) {
      this.$header_2_background_image = this.$current_template_data['header_2_style']['background-image'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_2_style']) && !empty(this.$general_template_data['header_2_style']['background-image'])) {
      this.$header_2_background_image = this.$general_template_data['header_2_style']['background-image'];
    } else if (!empty(this.$general_template_design_settings['header_2']) && !empty(this.$general_template_design_settings['header_2']['background_image'])) {
      this.$header_2_background_image = this.$general_template_design_settings['header_2']['background_image'];
    }
    this.$header_2_container_styles = !empty(this.$header_2_display) ? `display: ${this.$header_2_display};` : "";
      
    if (!empty(this.$header_2_background_type)) {
      if (this.$header_2_background_type === 'solid-color' && !empty(this.$header_2_background_color)) {
        this.$header_2_container_styles += `background: ${this.$header_2_background_color}`;
      } else if (this.$header_2_background_type === 'image' && !empty(this.$header_2_background_image)) {
        const styleObject = {
          'background-image': `url(${this.$header_2_background_image})`,
          'background-size': '100%',
          'background-color': !empty(this.$header_2_background_color) ? this.$header_2_background_color : ''
        }
        this.$header_2_container_styles = this.createObjectStyles(styleObject);
      }
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_2_style']) &&
      !empty (this.$current_template_data['header_2_style']['uploaded_image_width'])
    ) {
      this.$header_2_uploaded_image_width = this.$current_template_data['header_2_style']['uploaded_image_width'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_2_style']) &&
      !empty (this.$general_template_data['header_2_style']['uploaded_image_width'])
    ) {
      this.$header_2_uploaded_image_width = this.$general_template_data['header_2_style']['uploaded_image_width'];
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_2_style']) &&
      !empty (this.$current_template_data['header_2_style']['uploaded_image_height'])
    ) {
      this.$header_2_uploaded_image_height = this.$current_template_data['header_2_style']['uploaded_image_height'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_2_style']) &&
      !empty (this.$general_template_data['header_2_style']['uploaded_image_height'])
    ) {
      this.$header_2_uploaded_image_height = this.$general_template_data['header_2_style']['uploaded_image_height'];
    }

    if (!empty(currentTemplateGlobalStyles)) {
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

    // event logo content switching start
    if ((!empty(this.$current_template_data['header_2_group_content_type']))) {
      this.header_2_group_content_type = this.$current_template_data['header_2_group_content_type'];
    }
    if ((!empty(this.$current_template_data['header_2']) && !empty(this.$current_template_data['header_2']['event_logo']))) {
      this.event_details_logo = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_2']['event_logo']);
    } else if ((!empty(this.$general_template_data['header_2']) && !empty(this.$general_template_data['header_2']['event_logo']))) {
      this.event_details_logo = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_2']['event_logo']);
    }
    if ((!empty(this.$current_template_data['header_2']) && !empty(this.$current_template_data['header_2']['header_text']))) {
      this.header_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_2']['header_text']);
    } else if ((!empty(this.$general_template_data['header_2']) && !empty(this.$general_template_data['header_2']['header_text']))) {
      this.header_text = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_2']['header_text']);
    }
    if ((!empty(this.$current_template_data['header_2']) && !empty(this.$current_template_data['header_2']['event_date_location']))) {
      this.event_date_location = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_2']['event_date_location']);
    } else if ((!empty(this.$general_template_data['header_2']) && !empty(this.$general_template_data['header_2']['event_date_location']))) {
      this.event_date_location = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_2']['event_date_location']);
    }
    if ((!empty(this.$current_template_data['header_2']) && !empty(this.$current_template_data['header_2']['event_logo_video']))) {
      this.event_logo_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['header_2']['event_logo_video']);
    } else if ((!empty(this.$general_template_data['header_2']) && !empty(this.$general_template_data['header_2']['event_logo_video']))) {
      this.event_logo_video = this.baseService.bypassSecurityTrustResourceUrl(this.$general_template_data['header_2']['event_logo_video']);
    }
    if ((!empty(this.$current_template_data['header2_carousel_items']) && !empty(this.$current_template_data['header2_carousel_items']))) {
      const header2_carousel_items = this.$current_template_data['header2_carousel_items'] as { [key: string]: CarouselMedia };
      const carouselItemsAsArray = Object.values(header2_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
      this.header2_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
      if (!empty(this.header2_carousel_items) && this.header2_carousel_items.length > 1) {
        this.header2CarouselConfig = {
          ...CONTENT_SWITCH_CAROUSEL_CONFIG,
          navigation: {
            enabled: true,
            nextEl: '.header_2_carousel_next',
            prevEl: '.header_2_carousel_prev'
          }
        }
      }
    }
    // event logo content switching end

    // event name content switching start
    if ((!empty(this.$current_template_data['header_2_title_group_content_type']))) {
      this.header_2_title_group_content_type = this.$current_template_data['header_2_title_group_content_type'];
    }
    if ((!empty(this.$current_template_data['header_2']) && !empty(this.$current_template_data['header_2']['event_name']))) {
      this.event_name = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_2']['event_name']);
    } else if ((!empty(this.$general_template_data['header_2']) && !empty(this.$general_template_data['header_2']['event_name']))) {
      this.event_name = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_2']['event_name']);
    }

    if ((!empty(this.$current_template_data['header_2']) && !empty(this.$current_template_data['header_2']['event_name_image_content_html']))) {
      this.event_name_image_content_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_2']['event_name_image_content_html']);
    } else if ((!empty(this.$general_template_data['header_2']) && !empty(this.$general_template_data['header_2']['event_name_image_content_html']))) {
      this.event_name_image_content_html = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_2']['event_name_image_content_html']);
    }

    if ((!empty(this.$current_template_data['header_2']) && !empty(this.$current_template_data['header_2']['event_name_content_switch_video']))) {
      this.event_name_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['header_2']['event_name_content_switch_video']);
    } else if ((!empty(this.$general_template_data['header_2']) && !empty(this.$general_template_data['header_2']['event_name_content_switch_video']))) {
      this.event_name_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$general_template_data['header_2']['event_name_content_switch_video']);
    }
    if ((!empty(this.$current_template_data['header_2_title_carousel_items']) && !empty(this.$current_template_data['header_2_title_carousel_items']))) {
      const header_2_title_carousel_items = this.$current_template_data['header_2_title_carousel_items'] as { [key: string]: CarouselMedia };
      const carouselItemsAsArray = Object.values(header_2_title_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
      this.header_2_title_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
      if (!empty(this.header_2_title_carousel_items) && this.header_2_title_carousel_items.length > 1) {
        this.header2TitleCarouselConfig = {
          ...CONTENT_SWITCH_CAROUSEL_CONFIG,
          navigation: {
            enabled: true,
            nextEl: '.header_2_title_carousel_next',
            prevEl: '.header_2_title_carousel_prev'
          }
        }
      }
    }
    // event name content switching end


    // event location content switching start
    if ((!empty(this.$current_template_data['header_2_event_date_group_content_type']))) {
      this.header_2_event_date_group_content_type = this.$current_template_data['header_2_event_date_group_content_type'];
    }

    if ((!empty(this.$current_template_data['header_2']) && !empty(this.$current_template_data['header_2']['event_date_location_switch_image']))) {
      this.event_date_location_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['header_2']['event_date_location_switch_image']);
    } else if ((!empty(this.$general_template_data['header_2']) && !empty(this.$general_template_data['header_2']['event_date_location_switch_image']))) {
      this.event_date_location_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['header_2']['event_date_location_switch_image']);
    }

    if ((!empty(this.$current_template_data['header_2']) && !empty(this.$current_template_data['header_2']['event_date_location_switch_video']))) {
      this.event_date_location_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['header_2']['event_date_location_switch_video']);
    } else if ((!empty(this.$general_template_data['header_2']) && !empty(this.$general_template_data['header_2']['event_date_location_switch_video']))) {
      this.event_date_location_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$general_template_data['header_2']['event_date_location_switch_video']);
    }
    if ((!empty(this.$current_template_data['header_2_event_date_carousel_items']) && !empty(this.$current_template_data['header_2_event_date_carousel_items']))) {
      const header_2_event_date_carousel_items = this.$current_template_data['header_2_event_date_carousel_items'] as { [key: string]: CarouselMedia };
      const carouselItemsAsArray = Object.values(header_2_event_date_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => !empty(item)) as CarouselMedia[]
      this.header_2_event_date_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
      if (!empty(this.header_2_event_date_carousel_items) && this.header_2_event_date_carousel_items.length > 1) {
        this.header2EventDateCarouselConfig = {
          ...CONTENT_SWITCH_CAROUSEL_CONFIG,
          navigation: {
            enabled: true,
            nextEl: '.header_2_event_date_carousel_next',
            prevEl: '.header_2_event_date_carousel_prev'
          }
        }
      }
    }
    // event location content switching end


    if ((!empty(this.$general_template_design_settings) && !empty(this.$general_template_design_settings['event_logo']))) {
      this.general_template_event_logo = this.baseService.replaceUrlAndTransformHtml(this.$general_template_design_settings['event_logo']);
    }

    if (!empty(this.primary_color)) {
      this.default_header_2_event_name_wrapper_styles['color'] = this.primary_color;
      this.default_header_2_event_date_container_styles['color'] = this.primary_color;
    }

    if (empty(this.use_default_fonts)) {
      if (!empty(this.headline_font)) {
        this.default_header_2_event_name_wrapper_styles['font-family'] = this.headline_font;
      }
      if (!empty(this.body_font)) {
        this.default_header_2_event_date_container_styles['font-family'] = this.body_font;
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
        } else {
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
  protected readonly strtolower = strtolower
  protected readonly count = count
}
