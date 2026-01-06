import { AfterViewInit, Component, ElementRef, OnInit, QueryList, ViewChildren } from '@angular/core';
import { BaseService } from '@self-config/services/base.service';
import { BASE_CONTENT_SWITCH_CAROUSEL_CONFIG, CarouselMedia, CONTENT_SWITCH_CAROUSEL_CONFIG, CurrentTemplateGlobalStylesType, DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE, DynamicObjectType } from '@self-config/types';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { count, empty, isObject, isString, isValidMedia, strtolower, trim } from '@self-config/utils/auxiliary';
import { SwiperOptions } from 'swiper/types';
import { LayoutService } from 'src/app/services/layout.service';


@Component({
  selector: 'app-content',
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.css']
})
export class ContentComponent implements OnInit, AfterViewInit {
  @ViewChildren('element') children!: QueryList<ElementRef>;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  $content_styles: DynamicObjectType = {};
  $content_mobile_styles: DynamicObjectType = {};
  $general_content_styles: DynamicObjectType = {};
  $current_page_template_design_settings: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  $current_event: DynamicObjectType = {};
  $body_styles = ''
  $accent_color_1 = '';
  $accent_color_2 = '';
  $primary_color = '';
  $secondary_color = '';
  $headline_font = '';
  $button_font = '';
  content_image: string = '';
  template_body: SafeHtml = '';
  page_title_text: SafeHtml = '';
  heading_text: SafeHtml = '';
  sub_heading_text: SafeHtml = '';
  top_body_text: SafeHtml = '';
  event_cta_button: SafeHtml = '';
  bottom_body_title_text: SafeHtml = '';
  bottom_body_text: SafeHtml = '';
  current_template_content_image: SafeHtml = '';

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  page_header_group_content_type = 'text';
  page_header_content_switch_image: SafeHtml = '';
  page_header_content_switch_video: SafeUrl = '';

  content_info_group_content_type = 'text';
  content_info_content_switch_image: SafeHtml = '';
  content_info_content_switch_video: SafeUrl = '';

  content_right_section_group_content_type: string = 'image';
  content_right_section_text_html: SafeHtml = '';
  content_right_section_content_switch_video: SafeUrl = '';
  show_content_right_section_group: boolean = true;

  content_info_body_group_content_type = 'text';
  content_info_body_content_switch_image: SafeHtml = '';
  content_info_body_content_switch_video: SafeUrl = '';

  content_subheading_group_content_type = 'text';
  content_info_sub_heading_content_switch_image: SafeHtml = '';
  content_info_sub_heading_content_switch_video: SafeUrl = '';

  content_bottom_group_content_type = 'text';
  content_bottom_content_switch_image: SafeHtml = '';
  content_bottom_content_switch_video: SafeUrl = '';

  content_bottom_body_group_content_type = 'text';
  content_bottom_body_content_switch_image: SafeHtml = '';
  content_bottom_body_content_switch_video: SafeUrl = '';

  content_info_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  contentInfoHeaderCarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  content_info_title_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  contentInfoTitleCarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  content_info_sub_title_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  contentInfoSubTitleCarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  content_info_title_body_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  contentInfoTitleBodyCarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  content_info_right_section_image_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  contentInfoRightSectionImageCarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  content_info_bottom_title_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  contentInfoBottomTitleCarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  content_info_bottom_body_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  contentInfoBottomBodyCarouselConfig: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;


  use_default_fonts: boolean = true;
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;


  constructor(private baseService: BaseService, private layoutService: LayoutService) {
  }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  ngAfterViewInit() {
    this.children.forEach(child => {
      if (child.nativeElement.style.display === 'none') {
        let parent = child.nativeElement.closest('.content_page_image_header');
        if (parent) {
          (parent as HTMLElement).style.display = 'none'; // Hide the parent element
        }
      }
    });
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.$current_template_data = await this.baseService.selectedPageTemplateData();
    this.$current_event = await this.baseService.currentEvent();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$current_page_template_design_settings = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']) ? $current_client_event_template['design_templates']['content'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});
    this.$general_template_design_settings = !empty(this.$current_template_data) && !empty(this.$current_template_data['general']) ? this.$current_template_data['general'] : {};
    if (!empty(this.$current_template_data['template_body'])) {
      this.template_body = this.baseService.replaceUrlAndTransformHtml(trim(this.$current_template_data['template_body']))
    }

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

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.$content_styles = this.$current_template_data['content_styles'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_mobile_styles'])) {
      this.$content_mobile_styles = this.$current_template_data['content_mobile_styles'];
    }

    if (
      !empty(this.$current_template_data)
    ) {
      if (!empty(this.$current_template_data['last_updated'])) {
        this.currentTemplateLastUpdated = this.$current_template_data['last_updated'];
      }
      if (!empty(this.$current_template_data['page_title_text'])) {
        this.page_title_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['page_title_text']);
      }
      if (!empty(this.$current_template_data['heading_text'])) {
        this.heading_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['heading_text']);
      }
      if (!empty(this.$current_template_data['sub_heading_text'])) {
        this.sub_heading_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['sub_heading_text']);
      }
      if (!empty(this.$current_template_data['top_body_text'])) {
        this.top_body_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['top_body_text']);
      }
      if (!empty(this.$current_template_data['event_cta_button'])) {
        this.event_cta_button = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_cta_button']);
      }
      if (!empty(this.$current_template_data['bottom_body_title_text'])) {
        this.bottom_body_title_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['bottom_body_title_text']);
      }
      if (!empty(this.$current_template_data['bottom_body_text'])) {
        this.bottom_body_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['bottom_body_text']);
      }
      if (!empty(this.$current_template_data['content_image'])) {
        this.current_template_content_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['content_image']);
      }

      //page title content switching start
      if (!empty(this.$current_template_data['content_info_group_content_type'])) {
        this.page_header_group_content_type = this.$current_template_data['content_info_group_content_type'];
      }

      if (!empty(this.$current_template_data['content_header_group_image_content_html'])) {
        this.page_header_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['content_header_group_image_content_html']);
      }

      if (!empty(this.$current_template_data['content_info_header_switch_video'])) {
        this.page_header_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['content_info_header_switch_video']);
      }
      if ((!empty(this.$current_template_data['content_info_header_carousel_items']) && !empty(this.$current_template_data['content_info_header_carousel_items']))) {
        const content_info_header_carousel_items = this.$current_template_data['content_info_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(content_info_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.content_info_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.content_info_header_carousel_items) && this.content_info_header_carousel_items.length > 1) {
          this.contentInfoHeaderCarouselConfig = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.page_header_next', prevEl: '.page_header_prev'}}
        }
      }
      //page title content switching end

      // content info left content switching start
      if (!empty(this.$current_template_data['content_info_title_group_content_type'])) {
        this.content_info_group_content_type = this.$current_template_data['content_info_title_group_content_type'];
      }

      if (!empty(this.$current_template_data['content_title_group_image_content_html'])) {
        this.content_info_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['content_title_group_image_content_html']);
      }

      if (!empty(this.$current_template_data['content_info_title_switch_video'])) {
        this.content_info_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['content_info_title_switch_video']);
      }
      if ((!empty(this.$current_template_data['content_info_title_carousel_items']) && !empty(this.$current_template_data['content_info_title_carousel_items']))) {
        const content_info_title_carousel_items = this.$current_template_data['content_info_title_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(content_info_title_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.content_info_title_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.content_info_title_carousel_items) && this.content_info_title_carousel_items.length > 1) {
          this.contentInfoTitleCarouselConfig = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.content_info_title_next', prevEl: '.content_info_title_prev'}}
        }
      }
      // content info left content switching end

      // content info right content switching start
      if (!empty(this.$current_template_data['content_info_right_section_image_group_content_type'])) {
        this.content_right_section_group_content_type = this.$current_template_data['content_info_right_section_image_group_content_type'];
      }

      if (!empty(this.$current_template_data['content_right_section_text_html'])) {
        this.content_right_section_text_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['content_right_section_text_html']);
      }

      if (!empty(this.$current_template_data['content_info_right_section_switch_video'])) {
        this.content_right_section_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['content_info_right_section_switch_video']);
      }

      if ((!empty(this.$current_template_data['content_info_right_section_image_carousel_items']) && !empty(this.$current_template_data['content_info_right_section_image_carousel_items']))) {
        const content_info_right_section_image_carousel_items = this.$current_template_data['content_info_right_section_image_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(content_info_right_section_image_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.content_info_right_section_image_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.content_info_right_section_image_carousel_items) && this.content_info_right_section_image_carousel_items.length > 1) {
          this.contentInfoRightSectionImageCarouselConfig = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.content_info_section_body_next', prevEl: '.content_info_section_body_prev'}}
        }
      }
      // content info right content switching end



      if (!empty(this.$current_template_data['content_info_body_media_group_type'])) {
        this.content_info_body_group_content_type = this.$current_template_data['content_info_body_media_group_type'];
      }

      if (!empty(this.$current_template_data['content_title_body_group_image_content_html'])) {
        this.content_info_body_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['content_title_body_group_image_content_html']);
      }

      if (!empty(this.$current_template_data['content_info_title_body_content_switch_video'])) {
        this.content_info_body_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['content_info_title_body_content_switch_video']);
      }
      if ((!empty(this.$current_template_data['content_info_title_body_carousel_items']) && !empty(this.$current_template_data['content_info_title_body_carousel_items']))) {
        const content_info_title_body_carousel_items = this.$current_template_data['content_info_title_body_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(content_info_title_body_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.content_info_title_body_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.content_info_title_body_carousel_items) && this.content_info_title_body_carousel_items.length > 1) {
          this.contentInfoTitleBodyCarouselConfig = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.content_info_title_body_next', prevEl: '.content_info_title_body_prev'}}
        }
      }


      // content info subtitle

      if (!empty(this.$current_template_data['content_subheading_media_group_type'])) {
        this.content_subheading_group_content_type = this.$current_template_data['content_subheading_media_group_type'];
      }

      if (!empty(this.$current_template_data['content_sub_title_group_image_content_html'])) {
        this.content_info_sub_heading_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['content_sub_title_group_image_content_html']);
      }

      if (!empty(this.$current_template_data['content_info_sub_title_switch_video'])) {
        this.content_info_sub_heading_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['content_info_sub_title_switch_video']);
      }
      if ((!empty(this.$current_template_data['content_info_sub_title_carousel_items']) && !empty(this.$current_template_data['content_info_sub_title_carousel_items']))) {
        const content_info_sub_title_carousel_items = this.$current_template_data['content_info_sub_title_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(content_info_sub_title_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.content_info_sub_title_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.content_info_sub_title_carousel_items) && this.content_info_sub_title_carousel_items.length > 1) {
          this.contentInfoSubTitleCarouselConfig = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.content_info_subtitle_next', prevEl: '.content_info_subtitle_prev'}}
        }
      }


      // content bottom
      if (!empty(this.$current_template_data['content_info_bottom_title_group_content_type'])) {
        this.content_bottom_group_content_type = this.$current_template_data['content_info_bottom_title_group_content_type'];
      }

      if (!empty(this.$current_template_data['content_bottom_title_group_image_content_html'])) {
        this.content_bottom_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['content_bottom_title_group_image_content_html']);
      }

      if (!empty(this.$current_template_data['content_info_bottom_title_switch_video'])) {
        this.content_bottom_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['content_info_bottom_title_switch_video']);
      }
      if ((!empty(this.$current_template_data['content_info_bottom_title_carousel_items']) && !empty(this.$current_template_data['content_info_bottom_title_carousel_items']))) {
        const content_info_bottom_title_carousel_items = this.$current_template_data['content_info_bottom_title_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(content_info_bottom_title_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.content_info_bottom_title_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.content_info_bottom_title_carousel_items) && this.content_info_bottom_title_carousel_items.length > 1) {
          this.contentInfoBottomTitleCarouselConfig = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.content_info_bottom_title_next', prevEl: '.content_info_bottom_title_prev'}}
        }
      }


      // content switch bottom body
      if (!empty(this.$current_template_data['content_info_bottom_body_group_content_type'])) {
        this.content_bottom_body_group_content_type = this.$current_template_data['content_info_bottom_body_group_content_type'];
      }

      if (!empty(this.$current_template_data['content_bottom_body_group_image_content_html'])) {
        this.content_bottom_body_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['content_bottom_body_group_image_content_html']);
      }

      if (!empty(this.$current_template_data['content_info_bottom_body_switch_video'])) {
        this.content_bottom_body_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['content_info_bottom_body_switch_video']);
      }
      if ((!empty(this.$current_template_data['content_info_bottom_body_carousel_items']) && !empty(this.$current_template_data['content_info_bottom_body_carousel_items']))) {
        const content_info_bottom_body_carousel_items = this.$current_template_data['content_info_bottom_body_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(content_info_bottom_body_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.content_info_bottom_body_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.content_info_bottom_body_carousel_items) && this.content_info_bottom_body_carousel_items.length > 1) {
          this.contentInfoBottomBodyCarouselConfig = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.content_info_bottom_body_next', prevEl: '.content_info_bottom_body_prev'}}
        }
      }
      

    }
    if (
      !empty(this.$current_page_template_design_settings)
    ) {
      if (!empty(this.$current_page_template_design_settings['content_image'])) {
        this.content_image = this.$current_page_template_design_settings['content_image'];
      }
    }

    if (!empty(this.content_right_section_group_content_type) && (!empty(this.$content_styles) && isObject(this.$content_styles))) {
      const contentType = this.content_right_section_group_content_type;
      const styles = this.$content_styles;
      let stylePath: string;

      switch (contentType) {
        case 'image':
          stylePath = 'content_image';
          break;
        case 'text':
          stylePath = 'content_right_section_text_container';
          break;
        case 'video':
          stylePath = 'content_right_section_main_video_container_wrapper';
          break;
        case 'carousel':
          stylePath = 'content_right_section_image_info_carousel_container';
          break;
        default:
          stylePath = '';
      }

      if (stylePath && 
        !empty(styles[stylePath]) && 
        !empty(styles[stylePath].display) && 
        strtolower(styles[stylePath].display) === 'none'
      ) {
        this.show_content_right_section_group = false;
      }
    }
  }

  hasDisplayNone(el: HTMLElement): boolean {
    if (el && el.style.display === 'none') {
      return true
    } else {
      return false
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
  protected readonly count = count;

}
