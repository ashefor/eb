import { Component, OnDestroy, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { Subject, debounceTime, distinctUntilChanged, filter, takeUntil } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import { ApiService } from 'src/app/services/api.service';
import { DynamicObjectType, CurrentTemplateGlobalStylesType, SpeakersResponseType, AttendeeType, BASE_CONTENT_SWITCH_CAROUSEL_CONFIG, CarouselMedia, DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE, CONTENT_SWITCH_CAROUSEL_CONFIG } from '@self-config/types';
import { count, empty, isArray, isObject, isString, isValidMedia, strtolower, trim } from '@self-config/utils/auxiliary';
import { SwiperOptions } from 'swiper/types';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-attendees',
  templateUrl: './attendees.component.html',
  styleUrls: ['./attendees.component.css']
})
export class AttendeesComponent implements OnInit, OnDestroy {
  selected_page_template_data: DynamicObjectType = {};
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  current_page_template_design_settings: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  header_text: SafeHtml = '';
  sort_text: SafeHtml = '';
  primary_color: string = '';
  attendees: AttendeeType[] = [];
  speakersResponse: SpeakersResponseType = {} as SpeakersResponseType;
  isFetchingSpeakers: boolean = false;
  sort_by = 'last_name';
  search_param = '';
  attendees_count = 16
  private destroy$ = new Subject<boolean>();
  private searchSubject = new Subject<string>();

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  page_header_group_content_type = 'text';
  page_header_content_switch_image: SafeHtml = '';
  page_header_content_switch_video: SafeUrl = '';

  attendees_info_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  attendeeInfoHeaderContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  use_default_fonts: boolean = true;
  $content_styles: DynamicObjectType = {};
  $content_mobile_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(public baseService: BaseService, private apiservice: ApiService, private layoutService: LayoutService) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
    this.fetchAttendees();
    this.searchAttendees();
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
    this.current_page_template_design_settings = (!empty(design_templates) && !empty(design_templates['speakers'])) ? design_templates['speakers'] : {};
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty(currentEventTemplateData) && !empty(currentEventTemplateData['lasted_updated_global_styling']) ? currentEventTemplateData['lasted_updated_global_styling'] : 0;

    if (
      !empty(this.selected_page_template_data)
    ) {
      if (
        isString(this.selected_page_template_data['header_text'])
        && !empty(trim(this.selected_page_template_data['header_text']))
      ) {
        this.header_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['header_text']))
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
      if (!empty(this.selected_page_template_data['attendees_header_media_group_type'])) {
        this.page_header_group_content_type = this.selected_page_template_data['attendees_header_media_group_type'];
      }

      if (!empty(this.selected_page_template_data['attendees_info_group_image_content_html'])) {
        this.page_header_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['attendees_info_group_image_content_html']);
      }

      if (!empty(this.selected_page_template_data['attendees_info_header_content_switch_video'])) {
        this.page_header_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['attendees_info_header_content_switch_video']);
      }
      if ((!empty(this.selected_page_template_data['attendees_info_header_carousel_items']) && !empty(this.selected_page_template_data['attendees_info_header_carousel_items']))) {
        const attendees_info_header_carousel_items = this.selected_page_template_data['attendees_info_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(attendees_info_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.attendees_info_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.attendees_info_header_carousel_items) && this.attendees_info_header_carousel_items.length > 1) {
          this.attendeeInfoHeaderContentCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {
            enabled: true,
            nextEl: '.attendee_header_carousel_next',
            prevEl: '.attendee_header_carousel_prev'
          }}
        }
      }
      //page title content switching end

      if (!empty(this.selected_page_template_data['content_styles'])) {
        this.$content_styles = this.selected_page_template_data['content_styles'];
      }
      if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['content_mobile_styles'])) {
        this.$content_mobile_styles = this.selected_page_template_data['content_mobile_styles'];
      }
      if (!empty(this.selected_page_template_data['last_updated'])) {
        this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      }
    }

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }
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

  fetchAttendees() {
    this.isFetchingSpeakers = true;
    const params = {
      ...this.sort_by && ({ sort_by: this.sort_by }),
      ...this.search_param && ({ search_param: this.search_param }),
    }
    this.apiservice.fetchAttendees(this.baseService.serializeParams(params))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({data}) => {
          if (data && !empty(data) && isObject(data)) {
            this.speakersResponse = data;
            if (!empty(this.speakersResponse.records) && isArray(this.speakersResponse.records)) {
              this.attendees = this.speakersResponse.records
            }
          } else {
            this.attendees = [];
          }
          this.isFetchingSpeakers = false;
        }, error: () => {
          this.attendees = [];
          this.isFetchingSpeakers = false;
        }
      });
  }

  onSearchInputChange() {
    this.searchSubject.next(this.search_param);
  }

  viewAllSpeakers() {
    this.attendees_count = this.speakersResponse.total_count
  }

  sortSpeakers(sort_by: any) {
    this.sort_by = sort_by;
    this.fetchAttendees();
  }

  searchAttendees() {
    this.searchSubject.pipe(filter((searchValue) => !empty(searchValue) && !empty(searchValue.trim()) && searchValue.length < 2 ? false : true), debounceTime(1000), distinctUntilChanged()).subscribe((searchValue) => {
      this.search_param = searchValue;
      this.fetchAttendees();
    })
  }

  protected readonly empty = empty;
  protected readonly is_array = isArray;
  protected readonly isObject = isObject;
  protected readonly strtolower = strtolower;
  protected readonly count = count;
}
