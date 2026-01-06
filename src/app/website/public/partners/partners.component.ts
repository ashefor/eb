import { Component, OnDestroy, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { Subject, debounceTime, distinctUntilChanged, filter, takeUntil } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import { ApiService } from 'src/app/services/api.service';
import { DynamicObjectType, CurrentTemplateGlobalStylesType, AttendeeType, SpeakersResponseType, BASE_CONTENT_SWITCH_CAROUSEL_CONFIG, CarouselMedia, DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE, CONTENT_SWITCH_CAROUSEL_CONFIG } from '@self-config/types';
import { count, empty, isArray, isObject, isString, isValidMedia, strtolower, trim } from '@self-config/utils/auxiliary';
import { SwiperOptions } from 'swiper/types';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-partners',
  templateUrl: './partners.component.html',
  styleUrls: ['./partners.component.css']
})
export class PartnersComponent implements OnInit, OnDestroy {
  selected_page_template_data: DynamicObjectType = {};
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  current_page_template_design_settings: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  header_text: SafeHtml = '';
  sort_text: SafeHtml = '';
  partners_top_content_text: SafeHtml = '';
  primary_color: string = '';
  secondary_color: string = '';
  content_logo: string = ''
  content_logos: SafeStyle[] = [];
  partners_count = 16
  private destroy$ = new Subject<boolean>();
  private searchSubject = new Subject<string>();
  private readonly debounceTimeMs = 500;
  partners: AttendeeType[] = [];
  partnersResponse: SpeakersResponseType = {} as SpeakersResponseType;
  isFetchingPartners: boolean = false;
  sort_by = 'last_name';
  search_param = '';

  page_header_group_content_type = 'carousel';
  page_header_content_switch_image: SafeHtml = '';
  page_header_content_switch_video: SafeUrl = '';

  partners_top_group_content_type = 'carousel';
  partners_top_content_switch_image: SafeHtml = '';
  partners_top_content_switch_video: SafeUrl = '';

  partners_info_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  partnersInfoHeaderCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  partners_top_content_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  partnersTopCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  use_default_fonts: boolean = true;
  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(public baseService: BaseService, private layoutService: LayoutService, private apiService: ApiService) { }


  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
    this.fetchPartners();
    this.searchPartners();
  }

  ngOnDestroy(): void {
    this.destroy$.next(false);
    this.destroy$.complete();
    this.searchSubject.complete();
  }


  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    const $general_template_data = !empty(design_templates) && !empty(design_templates['general']) ? design_templates['general'] : (!empty(this.selected_page_template_data) ? this.selected_page_template_data : {});
    this.current_page_template_design_settings = (!empty(design_templates) && !empty(design_templates['speakers'])) ? design_templates['speakers'] : {};
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty(currentEventTemplateData) && !empty(currentEventTemplateData['lasted_updated_global_styling']) ? currentEventTemplateData['lasted_updated_global_styling'] : 0;

    if (
      !empty(this.selected_page_template_data)
    ) {
      if (isString(this.selected_page_template_data['slide_previous_icon']) && !empty(trim(this.selected_page_template_data['slide_previous_icon']))) {
        this.slide_previous_icon = this.selected_page_template_data['slide_previous_icon']
      } else if (isString($general_template_data['slide_previous_icon']) && !empty(trim($general_template_data['slide_previous_icon']))) {
        this.slide_previous_icon = $general_template_data['slide_previous_icon']
      }
      
      if (isString(this.selected_page_template_data['slide_next_icon']) && !empty(trim(this.selected_page_template_data['slide_next_icon']))) {
        this.slide_next_icon = this.selected_page_template_data['slide_next_icon']
      } else if (isString($general_template_data['slide_next_icon']) && !empty(trim($general_template_data['slide_next_icon']))) {
        this.slide_next_icon = $general_template_data['slide_next_icon']
      }
      if (
        isString(this.selected_page_template_data['header_text'])
        && !empty(trim(this.selected_page_template_data['header_text']))
      ) {
        this.header_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['header_text']))
      }

      if (
        isString(this.selected_page_template_data['partners_top_content_text'])
        && !empty(trim(this.selected_page_template_data['partners_top_content_text']))
      ) {
        this.partners_top_content_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['partners_top_content_text']))
      }

      if (
        isString(this.selected_page_template_data['sort_text'])
        && !empty(trim(this.selected_page_template_data['sort_text']))
      ) {
        this.sort_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['sort_text']))
      }
      if (
        isString(this.selected_page_template_data['sort_text'])
        && !empty(trim(this.selected_page_template_data['sort_text']))
      ) {
        this.sort_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['sort_text']))
      }

       //page title content switching start
       if (!empty(this.selected_page_template_data['partners_header_media_group_type'])) {
        this.page_header_group_content_type = this.selected_page_template_data['partners_header_media_group_type'];
      }

      if (!empty(this.selected_page_template_data['partners_info_group_image_content_html'])) {
        this.page_header_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['partners_info_group_image_content_html']);
      }

      if (!empty(this.selected_page_template_data['partners_header_content_switch_video'])) {
        this.page_header_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['partners_header_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['partners_info_header_carousel_items']) && !empty(this.selected_page_template_data['partners_info_header_carousel_items']))) {
        const partners_info_header_carousel_items = this.selected_page_template_data['partners_info_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(partners_info_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.partners_info_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.partners_info_header_carousel_items) && this.partners_info_header_carousel_items.length > 1) {
          this.partnersInfoHeaderCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.header-carousel-next',
              prevEl: '.header-carousel-prev'
            }
          }
        }
      }
      //page title content switching end 

      // partners title content switching start
      if (!empty(this.selected_page_template_data['partners_top_content_media_group_type'])) {
        this.partners_top_group_content_type = this.selected_page_template_data['partners_top_content_media_group_type'];
      }

      if (!empty(this.selected_page_template_data['partners_top_content_group_image_content_html'])) {
        this.partners_top_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['partners_top_content_group_image_content_html']);
      }

      if (!empty(this.selected_page_template_data['partners_top_content_switch_video'])) {
        this.partners_top_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['partners_top_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['partners_top_content_carousel_items']) && !empty(this.selected_page_template_data['partners_top_content_carousel_items']))) {
        const partners_top_content_carousel_items = this.selected_page_template_data['partners_top_content_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(partners_top_content_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.partners_top_content_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.partners_top_content_carousel_items) && this.partners_top_content_carousel_items.length > 1) {
          this.partnersTopCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {
              enabled: true,
              nextEl: '.partners-top-carousel-next',
              prevEl: '.partners-top-carousel-prev'
            }
          }
        }
      }
      // partners title content switching end

      if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['content_styles'])) {
        this.$content_styles = this.selected_page_template_data['content_styles'];
      }

      if (!empty(this.selected_page_template_data['last_updated'])) {
        this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      }
    }

    if (
      !empty(this.current_page_template_design_settings)
    ) {
      if (
        isString(this.current_page_template_design_settings['content_logo'])
        && !empty(trim(this.current_page_template_design_settings['content_logo']))
      ) {
        this.content_logo = trim(this.current_page_template_design_settings['content_logo'])
      }
    }

    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }

      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
    }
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


  fetchPartners() {
    this.isFetchingPartners = true;
    const params = {
      ...this.sort_by && ({ sort_by: this.sort_by }),
      ...this.search_param && ({ search_param: this.search_param }),
    }
    this.apiService.fetchPartners(this.baseService.serializeParams(params))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({data}) => {
          if (data && !empty(data) && isObject(data)) {
            this.partnersResponse = data;
            if (!empty(this.partnersResponse.records) && isArray(this.partnersResponse.records)) {
              this.partners = this.partnersResponse.records
            }
          } else {
            this.partners = [];
          }
          this.isFetchingPartners = false;
        }, error: () => {
          this.partners = [];
          this.isFetchingPartners = false;
        }
      });
  }

  onSearchInputChange() {
    this.searchSubject.next(this.search_param);
  }

  viewAllPartners() {
    this.partners_count = this.partnersResponse.total_count
  }

  sortPartners(sort_by: any) {
    this.sort_by = sort_by;
    this.fetchPartners();
  }

  searchPartners() {
    this.searchSubject.pipe(filter((searchValue) => !empty(searchValue) && !empty(searchValue.trim()) && searchValue.length < 2 ? false : true), debounceTime(1000), distinctUntilChanged()).subscribe((searchValue) => {
      this.search_param = searchValue;
      this.fetchPartners();
    })
  }

  protected readonly empty = empty;
  protected readonly is_array = isArray;
  protected readonly isObject = isObject;
  protected readonly strtolower = strtolower;
  protected readonly count = count;
}

