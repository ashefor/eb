import { Component, ElementRef, Renderer2, AfterViewInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BaseService } from '@self-config/services/base.service';
import { BASE_CONTENT_SWITCH_CAROUSEL_CONFIG, CarouselMedia, CONTENT_SWITCH_CAROUSEL_CONFIG, CurrentClientEventTemplateType, CurrentTemplateGlobalStylesType, DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE, DynamicObjectType } from '@self-config/types';
import { UnableToAttendModalComponent } from 'src/app/shared-platform-components/modals/unable-to-attend-modal/unable-to-attend-modal.component';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { count, empty, isArray, isObject, isString, isValidMedia, strtolower } from '@self-config/utils/auxiliary';
import { SwiperOptions } from 'swiper/types';
import { LayoutService } from 'src/app/services/layout.service';


@Component({
  selector: 'app-event-app',
  templateUrl: './event-app.component.html',
  styleUrls: ['./event-app.component.css']
})
export class EventAppComponent implements AfterViewInit {
  currentEventTemplate: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;

  template_body: SafeHtml = '';
  $body_background_type = 'image';
  $body_background_color = '';
  $body_background_image = '';
  $header_1_display = '';
  selected_template_page: string = ''
  $general_content_styles: DynamicObjectType = {};
  $content_styles: DynamicObjectType = {};
  $content_mobile_styles: DynamicObjectType = {};
  $general_template_data: DynamicObjectType = {};
  $current_page_template_design_settings: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  $current_event: DynamicObjectType = {};
  $accent_color_1 = '';
  $accent_color_2 = '';
  $primary_color = '';
  $secondary_color = '';
  $body_styles = '';

  current_event_name: SafeHtml = '';
  page_title_text: SafeHtml = '';
  top_download_inscription: SafeHtml = ''
  event_app_logo: SafeHtml = '';
  event_app_store_logo: SafeHtml = '';
  download_instructions: SafeHtml = ''
  event_play_store_logo: SafeHtml = '';

  event_app_logo_url = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/event_app_logo_2x.png';
  event_app_store_logo_url = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/app_store_button.png';
  event_play_store_logo_url = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/playstore_button.png';

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  page_header_group_content_type = 'text';
  page_header_content_switch_image: SafeHtml = '';
  page_header_content_switch_video: SafeUrl = '';

  event_app_description_group_content_type = 'text';
  event_description_image_content_html: SafeHtml = '';
  event_header_switch_video: SafeUrl = '';

  event_app_info_group_content_type = 'text';
  event_app_info_content_switch_image: SafeHtml = '';
  event_app_info_content_switch_video: SafeUrl = '';

  event_app_description_logo_group_content_type = 'image';
  event_app_logo_text_html: SafeHtml = '';
  event_app_description_content_switch_video: SafeUrl = '';

  event_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  eventHeaderContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  event_app_body_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  eventBodyContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  event_app_description_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  eventDescriptionContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  event_app_description_logo_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  eventDescriptionLogoContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  use_default_fonts: boolean = true;
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(
    private baseService: BaseService,
    private el: ElementRef,
    private renderer: Renderer2,
    private modalService: NgbModal,
    private layoutService: LayoutService,
  ) {}



  async ngAfterViewInit() {
    this.currentEventTemplate = await this.baseService.selectedPageTemplateData();
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$current_template_data = await this.baseService.selectedPageTemplateData();
    this.$current_event = await this.baseService.currentEvent();
    this.selected_template_page = await this.baseService.selectedTemplatePage();

    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});

    this.$current_page_template_design_settings = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['event_app']) ? $current_client_event_template['design_templates']['event_app'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});

    this.$general_template_design_settings = !empty(this.$current_template_data) && !empty(this.$current_template_data['general']) ? this.$current_template_data['general'] : {};

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.$primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.$secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }

      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.$accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
    }
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['body_style']) && !empty(this.$general_template_data['body_style']['background_type'])) {
      this.$body_background_type = this.$general_template_data['body_style']['background_type'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.$content_styles = this.$current_template_data['content_styles'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_mobile_styles'])) {
      this.$content_mobile_styles = this.$current_template_data['content_mobile_styles'];
    }
    

    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['content_styles'])) {
      this.$general_content_styles = this.$general_template_data['content_styles'];
    }

    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['body_style']) && !empty(this.$general_template_data['body_style']['background-color'])) {
      this.$body_background_color = this.$general_template_data['body_style']['background-color'];
    } else if (!empty(this.$primary_color)) {
      this.$body_background_color = this.$primary_color;
    }

    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['body_style']) && !empty(this.$general_template_data['body_style']['background-image'])) {
      this.$body_background_image = this.$general_template_data['body_style']['background-image'];
    }

    this.$body_styles = !empty(this.$header_1_display) ? `display: ${this.$header_1_display}` : "";
    if (!empty(this.$body_background_type)) {
      if (this.$body_background_type === 'solid-color' && !empty(this.$body_background_color)) {
        this.$body_styles = `background: ${this.$body_background_color}`
      } else if (this.$body_background_type === 'image' && !empty(this.$body_background_image)) {
        this.$body_styles = `background: url(${this.$body_background_image}); background-repeat: no-repeat; background-size: 100%; ${!empty(this.$body_background_color) ? 'background-color: ' + this.$body_background_color + ';' : ''}`;
      }
    }

    if ((!empty(this.$current_event) && !empty(this.$current_event['name']))) {
      this.current_event_name = this.$current_event['name']
    }

    if (!empty(this.$current_template_data)) {
      if (!empty(this.$current_template_data['last_updated'])) {
        this.currentTemplateLastUpdated = this.$current_template_data['last_updated'];
      }
      if (!empty(this.$current_template_data['event_app_logo'])) {
        this.event_app_logo = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_app_logo']);
      }

      if (!empty(this.$current_template_data['event_app_logo'])) {
        this.event_app_logo_url = this.$current_template_data['event_app_logo']
      }

      if (!empty(this.$current_template_data['event_app_store_logo'])) {
        this.event_app_store_logo = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_app_store_logo']);
      }

      if (!empty(this.$current_template_data['event_app_store_logo'])) {
        this.event_app_store_logo_url = this.$current_template_data['event_app_store_logo'];
      }

      if (!empty(this.$current_template_data['download_instructions'])) {
        this.download_instructions = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['download_instructions']);
      }


      if (!empty(this.$current_template_data['event_play_store_logo'])) {
        this.event_play_store_logo = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_play_store_logo']);
      }

      if (!empty(this.$current_template_data['event_play_store_logo'])) {
        this.event_play_store_logo_url = this.$current_template_data['event_play_store_logo'];
      }

      if (!empty(this.$current_template_data['page_title_text'])) {
        this.page_title_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['page_title_text']);
      }

      if (!empty(this.$current_template_data['top_download_inscription'])) {
        this.top_download_inscription = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['top_download_inscription']);
      }

      //page title content switching start
      if (!empty(this.$current_template_data['event_info_group_content_type'])) {
        this.page_header_group_content_type = this.$current_template_data['event_info_group_content_type'];
      }

      if (!empty(this.$current_template_data['event_header_group_image_content_html'])) {
        this.page_header_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_header_group_image_content_html']);
      }

      if (!empty(this.$current_template_data['event_header_switch_video'])) {
        this.page_header_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['event_header_switch_video']);
      }
      if ((!empty(this.currentEventTemplate['event_header_carousel_items']) && !empty(this.currentEventTemplate['event_header_carousel_items']))) {
        const event_header_carousel_items = this.currentEventTemplate['event_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(event_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.event_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.event_header_carousel_items) && this.event_header_carousel_items.length > 1) {
          this.eventHeaderContentCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.event-header-carousel-next',
              prevEl: '.event-header-carousel-prev'
            }
          }
        }
      }
      //page title content switching end

      // event app instructions content switching start
      if (!empty(this.$current_template_data['event_app_body_group_content_type'])) {
        this.event_app_info_group_content_type = this.$current_template_data['event_app_body_group_content_type'];
      }

      if (!empty(this.$current_template_data['event_app_body_group_image_content_html'])) {
        this.event_app_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_app_body_group_image_content_html']);
      }

      if (!empty(this.$current_template_data['event_app_info_content_switch_video'])) {
        this.event_app_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['event_app_info_content_switch_video']);
      }
      if ((!empty(this.currentEventTemplate['event_app_body_carousel_items']) && !empty(this.currentEventTemplate['event_app_body_carousel_items']))) {
        const event_app_body_carousel_items = this.currentEventTemplate['event_app_body_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(event_app_body_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.event_app_body_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.event_app_body_carousel_items) && this.event_app_body_carousel_items.length > 1) {
          this.eventBodyContentCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.event-body-carousel-next',
              prevEl: '.event-body-carousel-prev'
            }
          }
        }
      }
      // event app instructions content switching end

       // event app instructions title content switching start
       if (!empty(this.$current_template_data['event_app_description_group_content_type'])) {
        this.event_app_description_group_content_type = this.$current_template_data['event_app_description_group_content_type'];
      }

      if (!empty(this.$current_template_data['event_description_image_content_html'])) {
        this.event_description_image_content_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_description_image_content_html']);
      }

      if (!empty(this.$current_template_data['event_header_switch_video'])) {
        this.event_header_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['event_header_switch_video']);
      }
      if ((!empty(this.currentEventTemplate['event_app_description_carousel_items']) && !empty(this.currentEventTemplate['event_app_description_carousel_items']))) {
        const event_app_description_carousel_items = this.currentEventTemplate['event_app_description_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(event_app_description_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.event_app_description_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.event_app_description_carousel_items) && this.event_app_description_carousel_items.length > 1) {
          this.eventDescriptionContentCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.event-instructions-text-carousel-next',
              prevEl: '.event-instructions-text-carousel-prev'
            }
          }
        }
      }
      // event app instructions title content switching end

       // event app logo content switching start
       if (!empty(this.$current_template_data['event_app_description_logo_group_content_type'])) {
        this.event_app_description_logo_group_content_type = this.$current_template_data['event_app_description_logo_group_content_type'];
      }

      if (!empty(this.$current_template_data['event_app_logo_text_html'])) {
        this.event_app_logo_text_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_app_logo_text_html']);
      }

      if (!empty(this.$current_template_data['event_app_description_content_switch_video'])) {
        this.event_app_description_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['event_app_description_content_switch_video']);
      }
      if ((!empty(this.currentEventTemplate['event_app_description_logo_carousel_items']) && !empty(this.currentEventTemplate['event_app_description_logo_carousel_items']))) {
        const event_app_description_logo_carousel_items = this.currentEventTemplate['event_app_description_logo_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(event_app_description_logo_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.event_app_description_logo_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.event_app_description_logo_carousel_items) && this.event_app_description_logo_carousel_items.length > 1) {
          this.eventDescriptionLogoContentCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.event-description-logo-carousel-next',
              prevEl: '.event-description-logo-carousel-prev'
            }
          }
        }
      }
      // event app logo content switching end
    }

    this.attachClickEventToButton();
  }

  private attachClickEventToButton() {
    const buttonElement = this.el.nativeElement.querySelector('.event_opt_out_button');

    if (buttonElement) {
      this.renderer.listen(buttonElement, 'click', () => {
        this.handleButtonClick();
      });
    }
  }

  private handleButtonClick() {
    const modalRef = this.modalService.open(UnableToAttendModalComponent, {
      animation: true,
      centered: false,
      backdrop: 'static',
      keyboard: false,
      modalDialogClass: 'custom-modal',
    })
    modalRef.componentInstance.type = 'open'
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
        return "";
      }
    } else {
      return ''
    }
  }


  protected readonly empty = empty
  protected readonly isString = isString
  protected readonly is_array = isArray
  protected readonly isObject = isObject
  protected readonly strtolower = strtolower;
  protected readonly count = count
}
