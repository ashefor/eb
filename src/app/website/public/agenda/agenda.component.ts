import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { count, empty, isString, isValidMedia, strtolower } from '@self-config/utils/auxiliary';
import Swiper from 'swiper';
import { SwiperOptions } from 'swiper/types/swiper-options';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { DynamicObjectType, CurrentClientEventTemplateType, BASE_CONTENT_SWITCH_CAROUSEL_CONFIG, CarouselMedia, CONTENT_SWITCH_CAROUSEL_CONFIG, DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE, CurrentTemplateGlobalStylesType } from '@self-config/types';
import { BaseService } from '@self-config/services/base.service';
import { ApiService } from 'src/app/services/api.service';
import moment from 'moment';
import { Router } from '@angular/router';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-agenda',
  templateUrl: './agenda.component.html',
  styleUrls: ['./agenda.component.css']
})

export class AgendaComponent implements AfterViewInit, OnInit {
  currentEventTemplate!: CurrentClientEventTemplateType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  currentClientEventTemplate: any;
  selectedPageTemplateData!: CurrentClientEventTemplateType;
  template_body: SafeHtml = '';
  general_template_data: DynamicObjectType = {};
  event_logo: SafeHtml = "";
  event_title: string = "";
  event_start_date: string = "";
  event_city: string = "";
  event_state: string = "";
  disabled: boolean = false;
  agendaItems: { [key: string]: any[] } = {};
  agendas: /* DynamicObjectType */ any = {};
  $general_template_design_settings: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  currentEvent: DynamicObjectType = {}
  currentEventTemplateStyles: DynamicObjectType = {}
  currentPageStyle: string = '';
  //currentEventTemplateData: DynamicObjectType = {}
  event_date: string = '';
  isActive: boolean = false;
  agenda_name: SafeHtml[] = [];
  agenda_sub_title: SafeHtml[] = [];
  agenda_image: string[] = [];
  agenda_start_time: SafeHtml[] = [];
  agenda_end_time: SafeHtml[] = [];
  agenda_location: SafeHtml[] = [];
  agenda_description: SafeHtml[] = [];
  agenda_date: String[] = [];

  agenda_page_title_text: SafeHtml = '';
  agenda_styles: DynamicObjectType = {};
  top_additional_text_html: SafeHtml = '';
  print_agenda_text: SafeHtml = '';

  @ViewChild('meetingSwiperRef') meetingSwiperRef: ElementRef<HTMLElement> | undefined;
  @ViewChild('sponsorsRef') meetingGallerySwiperRef: ElementRef<HTMLElement> | undefined;

  meetings = Array.from({ length: 9 });
  meetingSwiper?: Swiper;
  meetingGallerySwiper?: Swiper;

  meetingConfig: SwiperOptions = {
    navigation: {
      nextEl: '.meeting-overview-next',
      prevEl: '.meeting-overview-prev',
    },
    breakpoints: {
      1024: {
        slidesPerView: 3
      },
      320: {
        slidesPerView: 1
      }
    },
    spaceBetween: 0,
  }

  meetingGalleryConfig: SwiperOptions = {
    slidesPerView: 3.3,
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev',
    },
    breakpoints: {
      1024: {
        slidesPerView: 3.3
      },
      320: {
        slidesPerView: 1
      }
    },
    spaceBetween: 0,
  }

  accent_color_1 = '';
  accent_color_2 = '';
  primary_color = '';
  secondary_color = '';

  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  page_header_group_content_type = 'text';
  page_header_content_switch_image: SafeHtml = '';
  page_header_content_switch_video: SafeUrl = '';

  agenda_info_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  agendaInfoHeaderContentCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  use_default_fonts: boolean = true;
  $content_styles: DynamicObjectType = {};
  $content_mobile_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;


  constructor(
    private baseService: BaseService,
    private apiService: ApiService,
    private router: Router,
    private layoutService: LayoutService,
  ) {}

  async ngOnInit() {
    this.currentEventTemplate = await this.baseService.selectedPageTemplateData();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty(currentEventTemplateData) && !empty(currentEventTemplateData['lasted_updated_global_styling']) ? currentEventTemplateData['lasted_updated_global_styling'] : 0;
    this.apiService.agenda().subscribe({
      next: (response) => {
        if (
          response
          && !empty(response)
          && !empty(response.success)
          && !empty(response.data)
        ) {
          this.agendaItems = response.data;
          this.agendas = this.agendaItems

        }
      },
      error: ({ error }) => { }
    }
    )
    if (!empty(this.currentEventTemplate)) {
      if (!empty(this.currentEventTemplate['content_styles'])) {
        this.$content_styles = this.currentEventTemplate['content_styles'];
      }
      if (!empty(this.currentEventTemplate) && !empty(this.currentEventTemplate['content_mobile_styles'])) {
        this.$content_mobile_styles = this.currentEventTemplate['content_mobile_styles'];
      }
      if (!empty(this.currentEventTemplate['last_updated'])) {
        this.currentTemplateLastUpdated = this.currentEventTemplate['last_updated'];
      }
      //this.template_body = this.baseService.replaceUrlAndTransformHtml(trim(this.currentEventTemplate['template_body']))
    }


    this.event_details();
    await this.currentEventTemplateItems();
  }

  ngAfterViewInit(): void {
    if (this.meetingSwiperRef) {
      this.meetingSwiper = new Swiper(this.meetingSwiperRef.nativeElement, this.meetingConfig);
    }
    if (this.meetingGallerySwiperRef) {
      this.meetingGallerySwiper = new Swiper(this.meetingGallerySwiperRef.nativeElement, this.meetingGalleryConfig);
    }
  }

  event_details() {
    this.currentEvent = this.baseService.currentEvent
    this.$general_template_design_settings = !empty(this.currentEventTemplate) && !empty(this.currentEventTemplate['general']) ? this.currentEventTemplate['general'] : {};

    if (!empty(this.currentEvent) && !empty(this.currentEvent['title'])) {
      this.event_title = this.currentEvent['title']
    }

    if (!empty(this.currentEvent) && !empty(this.currentEvent['city'])) {
      this.event_city = this.currentEvent['city']
    }

    if (!empty(this.currentEvent) && !empty(this.currentEvent['location'])) {
      this.event_state = this.currentEvent['location']
    }

    if (!empty(this.currentEvent) && !empty(this.currentEvent['start'])) {
      this.event_start_date = this.currentEvent['start']
    }

    if ((!empty(this.event_logo) && !empty(this.$general_template_design_settings['event_logo']))) {
      this.event_logo = this.baseService.replaceUrlAndTransformHtml(this.$general_template_design_settings['event_logo']);
    }

    if (!empty(this.currentEventTemplateStyles) && !empty(this.currentEventTemplateStyles['content_styles'])) {
      this.currentPageStyle = this.currentEventTemplateStyles['content_styles']

    }

    this.event_date = this.event_start_date ? this.startDate : ''
  }



  async currentEventTemplateItems() {
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    if (!empty(this.currentEventTemplate)) {

      if (!empty(this.currentEventTemplate['content_styles'])) {
        this.agenda_styles = this.currentEventTemplate['content_styles'];
      }

      if (!empty(this.currentEventTemplate['top_additional_text_html'])) {
        this.top_additional_text_html = this.baseService.replaceUrlAndTransformHtml(this.currentEventTemplate['top_additional_text_html']);
      }

      if (!empty(this.currentEventTemplate['print_agenda_text'])) {
        this.print_agenda_text = this.baseService.replaceUrlAndTransformHtml(this.currentEventTemplate['print_agenda_text']);
      }

      if (!empty(this.currentEventTemplate['agenda_page_title_text'])) {
        this.agenda_page_title_text = this.baseService.replaceUrlAndTransformHtml(this.currentEventTemplate['agenda_page_title_text']);
      }

      //page title content switching start
      if (!empty(this.currentEventTemplate['agenda_header_media_group_type'])) {
        this.page_header_group_content_type = this.currentEventTemplate['agenda_header_media_group_type'];
      }

      if (!empty(this.currentEventTemplate['agenda_info_group_image_content_html'])) {
        this.page_header_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.currentEventTemplate['agenda_info_group_image_content_html']);
      }

      if (!empty(this.currentEventTemplate['agenda_info_header_content_switch_video'])) {
        this.page_header_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.currentEventTemplate['agenda_info_header_content_switch_video']);
      }
       if ((!empty(this.currentEventTemplate['agenda_info_header_carousel_items']) && !empty(this.currentEventTemplate['agenda_info_header_carousel_items']))) {
        const agenda_info_header_carousel_items = this.currentEventTemplate['agenda_info_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(agenda_info_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.agenda_info_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.agenda_info_header_carousel_items) && this.agenda_info_header_carousel_items.length > 1) {
          this.agendaInfoHeaderContentCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {
            enabled: true,
            nextEl: '.agenda_header_carousel_next',
            prevEl: '.agenda_header_carousel_prev'
          }}
        }
      }
      //page title content switching end
    }

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }

      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['$primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['$primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_1'])) {
        this.accent_color_1 = currentTemplateGlobalStyles['accent_color_1'];
      }
    }
  }


  get startDate() {
    return moment(this.currentEvent['start']).format('LL');
  }

  toggleActive() {
    this.isActive = !this.isActive;
  }

  printPage() {
    this.router.navigate(['/agenda/print']);
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    if (
      contentStyles
      && !empty(contentStyles)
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
