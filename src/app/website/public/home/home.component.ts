import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { Subject, takeUntil } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import { count, empty, isArray, isObject, isString, isValidMedia, reindex, strtolower, trim } from '@self-config/utils/auxiliary';
import Swiper from 'swiper';
import { SwiperContainer } from 'swiper/element';
import { SwiperOptions } from 'swiper/types';
import { AttendeeType, BASE_CONTENT_SWITCH_CAROUSEL_CONFIG, CarouselMedia, CONTENT_SWITCH_CAROUSEL_CONFIG, CurrentTemplateGlobalStylesType, DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE, DynamicObjectType, SpeakersResponseType } from '@self-config/types';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { AuthService } from '@self-config/services/auth.service';
import { EventData } from '@self-config/services/event.class';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { SessionService } from '@self-config/services/session.service';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements AfterViewInit, OnInit, OnDestroy {
  template1!: TemplateRef<any>;
  template2!: TemplateRef<any>;
  template3!: TemplateRef<any>;
  template4!: TemplateRef<any>;
  template5!: TemplateRef<any>;
  template6!: TemplateRef<any>;
  template7!: TemplateRef<any>;
  @ViewChild('sponsorsTemplateRef', { read: TemplateRef }) sponsorsTemplateRef?: TemplateRef<any>;
  @ViewChild('eventOverviewTemplateRef', { read: TemplateRef }) event_overviewTemplateRef?: TemplateRef<any>;
  @ViewChild('speakersTemplateRef', { read: TemplateRef }) featured_speakersTemplateRef?: TemplateRef<any>;
  @ViewChild('meetingOverviewTemplateRef', { read: TemplateRef }) meeting_overviewTemplateRef?: TemplateRef<any>;
  @ViewChild('galleryTemplateRef', { read: TemplateRef }) galleryTemplateRef?: TemplateRef<any>;
  @ViewChild('hotelTemplateRef', { read: TemplateRef }) hotel_informationTemplateRef?: TemplateRef<any>;
  @ViewChild('faqTemplateRef', { read: TemplateRef }) faqTemplateRef?: TemplateRef<any>;
  templateRefs: DynamicObjectType = {}
  sponsorsSwiper?: Swiper;
  meetingSwiper?: Swiper;
  meetingGallerySwiper?: Swiper;
  meetingGallerySwiperRef: ElementRef<any> | undefined;
  meetingSwiperRef: ElementRef<SwiperContainer> | undefined;
  sponsorsRef: ElementRef<SwiperContainer> | undefined;
  meetingSwiperBeginning: boolean = true;
  meetingSwiperEnd: boolean = false;
  @ViewChild('sponsorsRef') set sponsorSwiperRef(ref: ElementRef<SwiperContainer> | undefined) {
    if (ref) {
      this.sponsorsRef = ref;
      const swiperr = ref.nativeElement.swiper
      swiperr.on('slideChange', (swiper: Swiper) => {
        this.currentSponsorIndex = swiper.realIndex;
        this.chref.detectChanges();
      });
    }
  }
  @ViewChild('meetingSwiperRef') set meetingRef(ref: ElementRef<SwiperContainer> | undefined) {
    if (ref) {
      this.meetingSwiperRef = ref;
      const meetingOverSwiper = ref.nativeElement.swiper
      meetingOverSwiper.on('slideChange', (swiper: Swiper) => {
        this.meetingSwiperBeginning = swiper.isBeginning;
        this.meetingSwiperEnd = swiper.isEnd;
        this.chref.detectChanges();
      })
    }
  }
  @ViewChild('meetingGallerySwiperRef') set meetingGalleryRef(ref: ElementRef<SwiperContainer> | undefined) {
    if (ref) {
      this.meetingGallerySwiperRef = ref;
    }
  }
  sponsorsConfig: SwiperOptions = {
    spaceBetween: 24,
    loop: true,
    autoplay: {
      delay: 2500,
      disableOnInteraction: false
    },
    breakpoints: {
      1024: {
        slidesPerView: 5,
      },
      768: {
        slidesPerView: 3,
      },
      320: {
        slidesPerView: 2,
      }
    },
    pagination: {
      enabled: true,
      clickable: true,
      el: '.sponsors-paginators'
    }
  }
  currentSponsorIndex = 0
  currentGalleryIndex = 0
  meetingConfig: SwiperOptions = {
    navigation: {
      nextEl: '.meeting-overview-next',
      prevEl: '.meeting-overview-prev',
    },
    breakpoints: {
      1024: {
        slidesPerView: 3
      },
      768: {
        slidesPerView: 2
      },
      320: {
        slidesPerView: 1
      }
    }
  }
  meetingGalleryConfig: SwiperOptions = {
    slidesPerView: 1,
    loop: true,
    slidesPerGroup: 1,
    enabled: true,
    navigation: {
      nextEl: '.meeting-gallery-control-next',
      prevEl: '.meeting-gallery-control-prev',
    },
  }
  faqs: DynamicObjectType[][] = [];
  agendas: DynamicObjectType[] = [];
  meeting_overview_agendas: DynamicObjectType = {};
  speakers: AttendeeType[] = [];
  speakersResponse: SpeakersResponseType = {} as SpeakersResponseType;
  isFetchingFaqs = false;
  isFetchingSpeakers = false;
  isFetchingAgendas = false;
  private readonly destroy$ = new Subject<void>();
  $current_template_data: DynamicObjectType = {};

  sponsors_heading_html: SafeHtml = '';
  sponsors_art_html: SafeHtml = '';
  see_all_speakers_button: SafeHtml = '';
  more_text_html: SafeHtml = '';
  meeting_overview_heading_html: SafeHtml = '';
  meeting_overview_art_html: SafeHtml = '';
  hotel_venue_html: SafeHtml = '';
  hotel_map_html: SafeHtml = '';
  hotel_map_art_html: SafeHtml = '';
  hotel_logo_html: SafeHtml = '';
  hotel_information_heading_html: SafeHtml = '';
  hotel_image_html: SafeHtml = '';
  gallery_heading_html: SafeHtml = '';
  gallery_art_html: SafeHtml = '';
  featured_speaker_header_html: SafeHtml = '';
  faq_heading_html: SafeHtml = '';
  faq_coming_soon_html: SafeHtml = '';
  event_overview_header_text: SafeHtml = '';
  event_overview_content_html: SafeHtml = '';
  event_overview_art_html: SafeHtml = '';
  templateBody: SafeHtml = '';

  $sponsors_logos_gallery: any[] = [];
  $gallery_images: string[] = [];
  $general_template_design_settings: DynamicObjectType = {};
  $general_template_data: DynamicObjectType = {};
  accent_color_1 = '';
  accent_color_2 = '';
  primary_color = '';
  secondary_color = '';
  button_font = ''
  headline_font = '';
  $current_event: DynamicObjectType = {};
  sponsors_section_art: SafeHtml = '';
  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';
  event_overview_section_art: SafeHtml = '';
  meeting_overview_section_art: SafeHtml = '';
  gallery_section_art: SafeHtml = '';
  hotel_logo: SafeHtml = '';
  hotel_image: SafeHtml = '';
  map_section_art: SafeHtml = '';
  map_image: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/map_2x.jpg';
  faq_section_art: SafeHtml = '';
  isLoggedIn: boolean = false;

  sponsors_heading_media_group_type = 'text';
  sponsors_heading_content_switch_video: SafeUrl = '';
  sponsors_heading_content_switch_image: SafeHtml = '';

  sponsors_group_content_type = 'default';
  sponsor_video: SafeUrl = '';
  sponsors_image_content: SafeHtml = '';
  sponsor_text: SafeHtml = '';

  event_overview_media_group_type = 'text';
  event_overview_content_switch_image: SafeHtml = '';
  event_overview_content_switch_video: SafeUrl = '';

  event_overview_heading_group_content_type = 'text';
  event_overview_heading_content_switch_image: SafeHtml = '';
  event_overview_heading_content_switch_video: SafeUrl = '';
  
  meeting_overview_heading_group_content_type = 'text';
  meeting_overview_heading_content_switch_image: SafeHtml = '';
  meeting_overview_heading_content_switch_video: SafeUrl = '';

  gallery_heading_group_content_type = 'text';
  gallery_heading_content_switch_image: SafeHtml = '';
  gallery_heading_content_switch_video: SafeUrl = '';

  featured_speakers_media_group_type = 'text';
  featured_speakers_content_switch_video: SafeUrl = '';
  featured_speakers_content_switch_image: SafeHtml = '';

  hotel_info_heading_group_content_type = 'text';
  hotel_info_heading_content_switch_image: SafeHtml = '';
  hotel_info_heading_content_switch_video: SafeUrl = '';

  hotel_info_media_group_type = 'image';
  hotel_info_media_content_switch_video: SafeUrl = '';
  hotel_info_media_content_switch_text_html: SafeHtml = '';

  hotel_info_map_media_group_type = 'image';
  hotel_info_map_content_switch_video: SafeUrl = '';
  hotel_info_map_content_switch_text_html: SafeHtml = '';

  faq_header_group_content_type = "text";
  faq_header_video: SafeUrl = '';
  faq_header_content_switch_image: SafeHtml = '';

  hotel_info_text_group_content_type = 'text';
  hotel_info_text_video: SafeUrl = '';
  hotel_text_section_content_switch_image: SafeHtml = '';

  sponsors_heading_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  sponsorsHeaderCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  sponsors_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  sponsorsCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  event_overview_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  eventOverviewHeaderCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  event_overview_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  eventOverviewCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  meeting_overview_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  meetingOverviewCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  gallery_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  galleryHeaderCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  featured_speakers_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  featuredSpeakersCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  hotel_info_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  hotelInfoHeaderCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  hotel_info_media_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  hotelInfoMediaCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  hotel_info_map_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  hotelInfoMapCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  hotel_info_text_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  hotelInfoTextCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;

  faq_header_carousel_items: CarouselMedia[] = DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
  faqHeaderCarouselOptions: SwiperOptions = BASE_CONTENT_SWITCH_CAROUSEL_CONFIG;
  use_default_fonts: boolean = true;
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  content_styles: DynamicObjectType = {};
  $content_mobile_styles: DynamicObjectType = {};


  constructor(
    private httpReqService: HttpRequestService,
    private router: Router,
    private eventEmitterService: EventEmitterService,
    private sessionService: SessionService,
    private baseService: BaseService,
    private authService: AuthService,
    private apiService: ApiService,
    private chref: ChangeDetectorRef,
    private route: ActivatedRoute,
    private layoutService: LayoutService
  ) {}

  async ngOnInit(): Promise<void> {
    this.isLoggedIn = await this.authService.isLoggedIn();
    await this.buildTemplateData();
    this.fetchFaqs();
    this.fetchSpeakers();
    this.fetchAgendas();

    this.route.queryParams.subscribe(params => {
      const emailFromUrl = !empty(params['email']) ? decodeURIComponent(params['email']) : '';
      const performRsvpNoActionFromUrl = !empty(params['perform_rsvp_no_action']) ? params['perform_rsvp_no_action'] : '';
      if (
        emailFromUrl
        && performRsvpNoActionFromUrl
        && !empty(emailFromUrl)
        && !empty(performRsvpNoActionFromUrl)
      ) {
        const post_data = {
          email: emailFromUrl
        }

        this.processRsvpNoRequest(post_data)
      }
    });
    
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async ngAfterViewInit(): Promise<void> {
    await this.renderHomePageSections();
    setTimeout(() => {
      if (this.baseService.isBrowserRequest) {
        this.sponsorsSwiper = this.sponsorsRef?.nativeElement.swiper;
        this.meetingGallerySwiper = this.meetingGallerySwiperRef?.nativeElement.swiper;
        this.meetingGallerySwiper?.on('slideChange', (swiper: Swiper) => {
          this.currentGalleryIndex = swiper.realIndex;
          this.chref.detectChanges();
        });
      }
    }, 500);
  }


  get shouldDisplayMeetinOverviewSwiperArrows(): boolean {
    if (!empty(this.meeting_overview_agendas)) {
      const obj_array = Object.keys(this.meeting_overview_agendas).length;
      if (obj_array && obj_array > 3) {
        return true;
      }
    }
    return false
  }

  get shouldDisplayMeetinOverviewSwiperLength(): number {
    if (!empty(this.meeting_overview_agendas)) {
      const obj_array = Object.keys(this.meeting_overview_agendas).length;
      return obj_array;
    }
    return 0
  }

  sortNavArray($nav_items: Array<DynamicObjectType> = [], $sort_field = 'order'): Array<DynamicObjectType> {
    if ($nav_items && !empty($nav_items) && isArray($nav_items)) {
      $nav_items.sort((current, next) => {
        if (current && current[$sort_field] && next && next[$sort_field]) {
          if (parseInt(current[$sort_field]) > parseInt(next[$sort_field])) {
            return 1;
          } else {
            return -1;
          }
        }
        return 0;
      });
    }
    return $nav_items;
  }

  async renderHomePageSections() {
    const current_client_event_template = await this.baseService.currentClientEventTemplate();
    const reIndexedNav = reindex(current_client_event_template.site_pages, 'slug');
    const homepageNav = reIndexedNav['homepage'];
    if (!empty(homepageNav)) {
      const homepage_sub_nav = homepageNav.sub_nav_items as Array<DynamicObjectType>;
      if (!empty(homepage_sub_nav) && isArray(homepage_sub_nav)) {
        const sortedHomeNavs = this.sortNavArray(homepage_sub_nav, 'order');
        const indexed_nav = reindex(sortedHomeNavs, 'slug');
        const indexed_nav_keys = Object.keys(indexed_nav);
        if (!empty(indexed_nav_keys) && isArray(indexed_nav_keys)) {
          this.template1 = this.buildTemplateRef(indexed_nav_keys[0]);
          this.template2 = this.buildTemplateRef(indexed_nav_keys[1]);
          this.template3 = this.buildTemplateRef(indexed_nav_keys[2]);
          this.template4 = this.buildTemplateRef(indexed_nav_keys[3]);
          this.template5 = this.buildTemplateRef(indexed_nav_keys[4]);
          this.template6 = this.buildTemplateRef(indexed_nav_keys[5]);
          this.template7 = this.buildTemplateRef(indexed_nav_keys[6]);
        }
      }
    }
  }

  buildTemplateRef(template: string): TemplateRef<any> {
    const templateRefs = {
      sponsors: this.sponsorsTemplateRef,
      event_overview: this.event_overviewTemplateRef,
      featured_speakers: this.featured_speakersTemplateRef,
      meeting_overview: this.meeting_overviewTemplateRef,
      gallery: this.galleryTemplateRef,
      hotel_information: this.hotel_informationTemplateRef,
      faq: this.faqTemplateRef
    }
    return templateRefs[template as keyof typeof templateRefs]!
  }


  fetchFaqs() {
    this.isFetchingFaqs = true;
    this.eventEmitterService.emit(new EventData('use-interceptor-loader', false));
    this.httpReqService.get('/faqs')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.data && !empty(response.data)) {
            this.faqs = Object.values(response.data).map((faq: any) => {
              if (faq && !empty(faq) && !empty(faq['faq_contents']) && isArray(faq['faq_contents'])) {
                return faq['faq_contents'].sort((a: any, b: any) => a.idx - b.idx)
              } else {
                return [];
              }
            })
          } else {
            this.faqs = [];
          }
          this.isFetchingFaqs = false;
        }, error: () => {
          this.faqs = [];
          this.isFetchingFaqs = false;
        }
      });
  }
  fetchSpeakers() {
    this.eventEmitterService.emit(new EventData('use-interceptor-loader', false));
    this.isFetchingSpeakers = true;
    this.httpReqService.get('/speakers')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ data }) => {
          if (data && !empty(data) && isObject(data)) {
            this.speakersResponse = data;
            if (!empty(this.speakersResponse.records) && isArray(this.speakersResponse.records)) {
              this.speakers = this.speakersResponse.records
            }
          } else {
            this.speakers = [];
          }
          this.isFetchingSpeakers = false;
        }, error: () => {
          this.speakers = [];
          this.isFetchingSpeakers = false;
        }
      });
  }

  fetchAgendas() {
    this.eventEmitterService.emit(new EventData('use-interceptor-loader', false));
    this.isFetchingAgendas = true;
    const category = 'Meeting Overview'
    this.httpReqService.get(`/agenda?category=${encodeURIComponent(category)}`)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ data }) => {
          if (!empty(data) && isObject(data)) {
            this.meeting_overview_agendas = data;
          } else {
            this.meeting_overview_agendas = {};
          }
          this.isFetchingAgendas = false;
        }, error: () => {
          this.agendas = [];
          this.isFetchingAgendas = false;
        }
      });
  }

  toggleDisplay(el: HTMLElement): string {
    if (el && el.style.display === 'none') {
      return 'd-none'
    } else {
      return ''
    }
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.$current_template_data = await this.baseService.selectedPageTemplateData();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const $current_page_template_design_settings = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['homepage']) ? $current_client_event_template['design_templates']['homepage'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});
    this.$current_event = await this.baseService.currentEvent();
    this.$general_template_design_settings = !empty(this.$current_template_data) && !empty(this.$current_template_data['general']) ? this.$current_template_data['general'] : {};
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['$primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['$primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.headline_font = currentTemplateGlobalStyles['headline_font'];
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
    if (!empty(this.$current_template_data['sponsors_logos'])) {
      const $sponsors_logos_gallery = this.$current_template_data['sponsors_logos'] as DynamicObjectType;
      this.$sponsors_logos_gallery = Object.values($sponsors_logos_gallery).filter(image => !empty(image));
    }
    if (empty(this.$sponsors_logos_gallery) && !empty($current_page_template_design_settings['sponsors_logos'])) {
      this.$sponsors_logos_gallery = Object.values($current_page_template_design_settings['sponsors_logos']).filter(image => !empty(image));
    }

    if (!empty(this.$current_template_data['gallery_images'])) {
      const $gallery_images = this.$current_template_data['gallery_images'] as DynamicObjectType;
      this.$gallery_images = Object.values($gallery_images);
    }

    if (empty(this.$gallery_images) && !empty($current_page_template_design_settings['gallery_images'])) {
      this.$gallery_images = Object.values($current_page_template_design_settings['gallery_images']);
    }

    if (!empty($current_page_template_design_settings)) {
      if (isString($current_page_template_design_settings['sponsors_section_art']) && !empty(trim($current_page_template_design_settings['sponsors_section_art']))) {
        this.sponsors_section_art = $current_page_template_design_settings['sponsors_section_art'];
      }
      if (isString($current_page_template_design_settings['slide_previous_icon']) && !empty(trim($current_page_template_design_settings['slide_previous_icon']))) {
        this.slide_previous_icon = $current_page_template_design_settings['slide_previous_icon']
      }
      if (isString($current_page_template_design_settings['slide_next_icon']) && !empty(trim($current_page_template_design_settings['slide_next_icon']))) {
        this.slide_next_icon = $current_page_template_design_settings['slide_next_icon']
      }

      if (isString($current_page_template_design_settings['event_overview_section_art']) && !empty(trim($current_page_template_design_settings['event_overview_section_art']))) {
        this.event_overview_section_art = $current_page_template_design_settings['event_overview_section_art'];
      }

      if (isString($current_page_template_design_settings['meeting_overview_section_art']) && !empty(trim($current_page_template_design_settings['meeting_overview_section_art']))) {
        this.meeting_overview_section_art = this.baseService.replaceUrlWithCloudFrontUrl($current_page_template_design_settings['meeting_overview_section_art']);
      }

      if (isString($current_page_template_design_settings['gallery_section_art']) && !empty(trim($current_page_template_design_settings['gallery_section_art']))) {
        this.gallery_section_art = $current_page_template_design_settings['gallery_section_art'];
      }

      if (isString($current_page_template_design_settings['hotel_logo']) && !empty(trim($current_page_template_design_settings['hotel_logo']))) {
        this.hotel_logo = this.baseService.replaceUrlWithCloudFrontUrl($current_page_template_design_settings['hotel_logo']);
      }

      if (isString($current_page_template_design_settings['hotel_image']) && !empty(trim($current_page_template_design_settings['hotel_image']))) {
        this.hotel_image = this.baseService.replaceUrlWithCloudFrontUrl($current_page_template_design_settings['hotel_image']);
      }

      if (isString($current_page_template_design_settings['map_section_art']) && !empty(trim($current_page_template_design_settings['map_section_art']))) {
        this.map_section_art = this.baseService.replaceUrlWithCloudFrontUrl($current_page_template_design_settings['map_section_art']);
      }

      if (isString($current_page_template_design_settings['map_image']) && !empty(trim($current_page_template_design_settings['map_image']))) {
        this.map_image = this.baseService.replaceUrlWithCloudFrontUrl($current_page_template_design_settings['map_image']);
      }

      if (isString($current_page_template_design_settings['faq_section_art']) && !empty(trim($current_page_template_design_settings['faq_section_art']))) {
        this.faq_section_art = this.baseService.replaceUrlWithCloudFrontUrl($current_page_template_design_settings['faq_section_art']);
      }
    }

    if (!empty(this.$current_template_data)) {
      if (!empty(this.$current_template_data['sponsors_art_html'])) {
        this.sponsors_art_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['sponsors_art_html']);
      }
      if (!empty(this.$current_template_data['sponsors_heading_html'])) {
        this.sponsors_heading_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['sponsors_heading_html']);
      }

      if (!empty(this.$current_template_data['faq_coming_soon_html'])) {
        this.faq_coming_soon_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['faq_coming_soon_html']);
      }

      if (!empty(this.$current_template_data['event_overview_header_text'])) {
        this.event_overview_header_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_overview_header_text']);
      }
      if (!empty(this.$current_template_data['event_overview_content_html'])) {
        this.event_overview_content_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_overview_content_html']);
      }

      if (!empty(this.$current_template_data['event_overview_art_html'])) {
        this.event_overview_art_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_overview_art_html']);
      }

      if (!empty(this.$current_template_data['featured_speaker_header_html'])) {
        this.featured_speaker_header_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['featured_speaker_header_html']);
      }

      if (!empty(this.$current_template_data['see_all_speakers_button'])) {
        this.see_all_speakers_button = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['see_all_speakers_button']);
      }

      if (!empty(this.$current_template_data['meeting_overview_heading_html'])) {
        this.meeting_overview_heading_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['meeting_overview_heading_html']);
      }

      if (!empty(this.$current_template_data['meeting_overview_art_html'])) {
        this.meeting_overview_art_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['meeting_overview_art_html']);
      }

      if (!empty(this.$current_template_data['gallery_heading_html'])) {
        this.gallery_heading_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['gallery_heading_html']);
      }

      if (!empty(this.$current_template_data['gallery_art_html'])) {
        this.gallery_art_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['gallery_art_html']);
      }

      if (!empty(this.$current_template_data['hotel_information_heading_html'])) {
        this.hotel_information_heading_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_information_heading_html']);
      }

      if (!empty(this.$current_template_data['hotel_logo_html'])) {
        this.hotel_logo_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_logo_html']);
      }

      if (!empty(this.$current_template_data['hotel_venue_html'])) {
        this.hotel_venue_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_venue_html']);
      }

      if (!empty(this.$current_template_data['more_text_html'])) {
        this.more_text_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['more_text_html']);
      }
      if (!empty(this.$current_template_data['hotel_image_html'])) {
        this.hotel_image_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_image_html']);
      }

      if (!empty(this.$current_template_data['hotel_map_art_html'])) {
        this.hotel_map_art_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_map_art_html']);
      }

      if (!empty(this.$current_template_data['faq_heading_html'])) {
        this.faq_heading_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['faq_heading_html']);
      }

      if (!empty(this.$current_template_data['hotel_map_html'])) {
        this.hotel_map_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_map_html']);
      }

      // sponsors content switching start

      //sponsors heading start
      if (!empty(this.$current_template_data['sponsors_heading_media_group_type'])) {
        this.sponsors_heading_media_group_type = this.$current_template_data['sponsors_heading_media_group_type'];
      }

      if (!empty(this.$current_template_data['sponsors_heading_content_switch_image'])) {
        this.sponsors_heading_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['sponsors_heading_content_switch_image']);
      }

      if (!empty(this.$current_template_data['sponsors_heading_content_switch_video'])) {
        this.sponsors_heading_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['sponsors_heading_content_switch_video']);
      }
      if ((!empty(this.$current_template_data['sponsors_heading_carousel_items']) && !empty(this.$current_template_data['sponsors_heading_carousel_items']))) {
        const sponsors_heading_carousel_items = this.$current_template_data['sponsors_heading_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(sponsors_heading_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.sponsors_heading_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.sponsors_heading_carousel_items) && this.sponsors_heading_carousel_items.length > 1) {
          this.sponsorsHeaderCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {enabled: true, nextEl: '.sponsors_header_carousel_next', prevEl: '.sponsors_header_carousel_prev'}
          }
        }
      }
      //sponsors heading end

      //sponsors content start
      if (!empty(this.$current_template_data['sponsor_media_group_content_type'])) {
        this.sponsors_group_content_type = this.$current_template_data['sponsor_media_group_content_type'];
      }

      if (!empty(this.$current_template_data['sponsors_image_content'])) {
        this.sponsors_image_content = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['sponsors_image_content']);
      }

      if ((!empty(this.$current_template_data['sponsor_video']))) {
        this.sponsor_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['sponsor_video']);
      }

      if ((!empty(this.$current_template_data['sponsor_text']))) {
        this.sponsor_text = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['sponsor_text']);
      }

      if ((!empty(this.$current_template_data['sponsors_carousel_items']) && !empty(this.$current_template_data['sponsors_carousel_items']))) {
        const sponsors_carousel_items = this.$current_template_data['sponsors_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(sponsors_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.sponsors_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.sponsors_carousel_items) && this.sponsors_carousel_items.length > 1) {
          this.sponsorsCarouselOptions = {
            ...CONTENT_SWITCH_CAROUSEL_CONFIG,
            navigation: {enabled: true, nextEl: '.sponsors_carousel_next', prevEl: '.sponsors_carousel_prev'}
          }
        }
      }
      //sponsors content end

      // event overview content switching start

      //event overview heading
      if (!empty(this.$current_template_data['event_overview_header_media_group_type'])) {
        this.event_overview_heading_group_content_type = this.$current_template_data['event_overview_header_media_group_type'];
      }

      if (!empty(this.$current_template_data['event_overview_header_image'])) {
        this.event_overview_heading_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_overview_header_image']);
      }

      if (!empty(this.$current_template_data['event_overview_header_video'])) {
        this.event_overview_heading_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['event_overview_header_video']);
      }

      if ((!empty(this.$current_template_data['event_overview_header_carousel_items']) && !empty(this.$current_template_data['event_overview_header_carousel_items']))) {
        const event_overview_header_carousel_items = this.$current_template_data['event_overview_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(event_overview_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.event_overview_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.event_overview_header_carousel_items) && this.event_overview_header_carousel_items.length > 1) {
          this.eventOverviewHeaderCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.event_overview_header_carousel_next', prevEl: '.event_overview_header_carousel_prev'}}
        }
      }

      // event overview content
      if (!empty(this.$current_template_data['event_overview_media_group_type'])) {
        this.event_overview_media_group_type = this.$current_template_data['event_overview_media_group_type'];
      }

      if (!empty(this.$current_template_data['event_overview_content_switch_image'])) {
        this.event_overview_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['event_overview_content_switch_image']);
      }

      if (!empty(this.$current_template_data['event_overview_content_switch_video'])) {
        this.event_overview_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['event_overview_content_switch_video']);
      }

      if ((!empty(this.$current_template_data['event_overview_carousel_items']) && !empty(this.$current_template_data['event_overview_carousel_items']))) {
        const event_overview_carousel_items = this.$current_template_data['event_overview_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(event_overview_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.event_overview_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.event_overview_carousel_items) && this.event_overview_carousel_items.length > 1) {
          this.eventOverviewCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.event_overview_carousel_next', prevEl: '.event_overview_carousel_prev'}}
        }
      }
      // event overview content switching end


      // meeting overview content switching start

      //meeting overview heading
      if (!empty(this.$current_template_data['meeting_overview_media_group_type'])) {
        this.meeting_overview_heading_group_content_type = this.$current_template_data['meeting_overview_media_group_type'];
      }

      if (!empty(this.$current_template_data['meeting_overview_heading_content_switch_image'])) {
        this.meeting_overview_heading_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['meeting_overview_heading_content_switch_image']);
      }

      if (!empty(this.$current_template_data['meeting_overview_heading_content_switch_video'])) {
        this.meeting_overview_heading_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['meeting_overview_heading_content_switch_video']);
      }

      if ((!empty(this.$current_template_data['meeting_overview_carousel_items']) && !empty(this.$current_template_data['meeting_overview_carousel_items']))) {
        const meeting_overview_carousel_items = this.$current_template_data['meeting_overview_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(meeting_overview_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.meeting_overview_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.meeting_overview_carousel_items) && this.meeting_overview_carousel_items.length > 1) {
          this.meetingOverviewCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.meeting_overview_header_carousel_next', prevEl: '.meeting_overview_header_carousel_prev'}}
        }
      }

      // meeting overview content switching end

      // gallery content switching start

      if (!empty(this.$current_template_data['gallery_header_media_group_type'])) {
        this.gallery_heading_group_content_type = this.$current_template_data['gallery_header_media_group_type'];
      }

      if (!empty(this.$current_template_data['gallery_header_content_switch_image'])) {
        this.gallery_heading_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['gallery_header_content_switch_image']);
      }

      if (!empty(this.$current_template_data['gallery_heading_content_switch_video'])) {
        this.gallery_heading_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['gallery_heading_content_switch_video']);
      }
      if ((!empty(this.$current_template_data['gallery_header_carousel_items']) && !empty(this.$current_template_data['gallery_header_carousel_items']))) {
        const gallery_header_carousel_items = this.$current_template_data['gallery_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(gallery_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.gallery_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.gallery_header_carousel_items) && this.gallery_header_carousel_items.length > 1) {
          this.galleryHeaderCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.gallery_header_carousel_next', prevEl: '.gallery_header_carousel_prev'}}
        }
      }
      // gallery content switching end

      // hotel information content switching start

      // hotel infomation header heading
      if (!empty(this.$current_template_data['hotel_info_section_heading_media_group_type'])) {
        this.hotel_info_heading_group_content_type = this.$current_template_data['hotel_info_section_heading_media_group_type'];
      }

      if (!empty(this.$current_template_data['hotel_info_heading_content_switch_image'])) {
        this.hotel_info_heading_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_info_heading_content_switch_image']);
      }

      if (!empty(this.$current_template_data['hotel_info_heading_content_switch_video'])) {
        this.hotel_info_heading_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['hotel_info_heading_content_switch_video']);
      }
      if ((!empty(this.$current_template_data['hotel_info_header_carousel_items']) && !empty(this.$current_template_data['hotel_info_header_carousel_items']))) {
        const hotel_info_header_carousel_items = this.$current_template_data['hotel_info_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(hotel_info_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.hotel_info_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.hotel_info_header_carousel_items) && this.hotel_info_header_carousel_items.length > 1) {
          this.hotelInfoHeaderCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.hotel_info_header_carousel_next', prevEl: '.hotel_info_header_carousel_prev'}}
        }
      }

      if (!empty(this.$current_template_data['hotel_info_text_group_type'])) {
        this.hotel_info_text_group_content_type = this.$current_template_data['hotel_info_text_group_type'];
      }

      if (!empty(this.$current_template_data['hotel_text_section_content_switch_image'])) {
        this.hotel_text_section_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_text_section_content_switch_image']);
      }

      if (!empty(this.$current_template_data['hotel_info_text_video'])) {
        this.hotel_info_text_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['hotel_info_text_video']);
      }
      if ((!empty(this.$current_template_data['hotel_info_text_carousel_items']) && !empty(this.$current_template_data['hotel_info_text_carousel_items']))) {
        const hotel_info_text_carousel_items = this.$current_template_data['hotel_info_text_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(hotel_info_text_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[];
        this.hotel_info_text_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.hotel_info_text_carousel_items) && this.hotel_info_text_carousel_items.length > 1) {
          this.hotelInfoTextCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.hotel_info_text_carousel_next', prevEl: '.hotel_info_text_carousel_prev'}}
        }
      }

      // hotel information content

      if (!empty(this.$current_template_data['hotel_info_media_group_type'])) {
        this.hotel_info_media_group_type = this.$current_template_data['hotel_info_media_group_type'];
      }

      if (!empty(this.$current_template_data['hotel_info_media_content_switch_text_html'])) {
        this.hotel_info_media_content_switch_text_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_info_media_content_switch_text_html']);
      }

      if (!empty(this.$current_template_data['hotel_info_media_video'])) {
        this.hotel_info_media_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['hotel_info_media_video']);
      }
      if ((!empty(this.$current_template_data['hotel_info_media_carousel_items']) && !empty(this.$current_template_data['hotel_info_media_carousel_items']))) {
        const hotel_info_media_carousel_items = this.$current_template_data['hotel_info_media_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(hotel_info_media_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.hotel_info_media_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.hotel_info_media_carousel_items) && this.hotel_info_media_carousel_items.length > 1) {
          this.hotelInfoMediaCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.hotel_info_media_carousel_next', prevEl: '.hotel_info_media_carousel_prev'}}
        }
      }

// hotel information map
      if (!empty(this.$current_template_data['hotel_info_map_group_type'])) {
        this.hotel_info_map_media_group_type = this.$current_template_data['hotel_info_map_group_type'];
      }

      if (!empty(this.$current_template_data['hotel_info_map_content_switch_text_html'])) {
        this.hotel_info_map_content_switch_text_html = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['hotel_info_map_content_switch_text_html']);
      }

      if (!empty(this.$current_template_data['hotel_info_map_content_switch_video'])) {
        this.hotel_info_map_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['hotel_info_map_content_switch_video']);
      }
      if ((!empty(this.$current_template_data['hotel_info_map_carousel_items']) && !empty(this.$current_template_data['hotel_info_map_carousel_items']))) {
        const hotel_info_map_carousel_items = this.$current_template_data['hotel_info_map_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(hotel_info_map_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[];
        this.hotel_info_map_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.hotel_info_map_carousel_items) && this.hotel_info_map_carousel_items.length > 1) {
          this.hotelInfoMapCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.hotel_info_map_carousel_next', prevEl: '.hotel_info_map_carousel_prev'}}
        }
      }

      // hotel information content switching end



      if (!empty(this.$current_template_data['featured_speakers_media_group_type'])) {
        this.featured_speakers_media_group_type = this.$current_template_data['featured_speakers_media_group_type'];
      }

      if (!empty(this.$current_template_data['featured_speakers_content_switch_image'])) {
        this.featured_speakers_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['featured_speakers_content_switch_image']);
      }

      if (!empty(this.$current_template_data['featured_speakers_content_switch_video'])) {
        this.featured_speakers_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['featured_speakers_content_switch_video']);
      }
      if ((!empty(this.$current_template_data['featured_speakers_carousel_items']) && !empty(this.$current_template_data['featured_speakers_carousel_items']))) {
        const featured_speakers_carousel_items = this.$current_template_data['featured_speakers_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(featured_speakers_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[]
        this.featured_speakers_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.featured_speakers_carousel_items) && this.featured_speakers_carousel_items.length > 1) {
          this.featuredSpeakersCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.speakers_carousel_next', prevEl: '.speakers_carousel_prev'}}
        }
      }


      // faq header content switching start
      if (!empty(this.$current_template_data['faq_header_media_group_type'])) {
        this.faq_header_group_content_type = this.$current_template_data['faq_header_media_group_type'];
      }

      if (!empty(this.$current_template_data['faq_header_content_switch_image'])) {
        this.faq_header_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['faq_header_content_switch_image']);
      }

      if (!empty(this.$current_template_data['faq_header_video'])) {
        this.faq_header_video = this.baseService.bypassSecurityTrustResourceUrl(this.$current_template_data['faq_header_video']);
      }
      if ((!empty(this.$current_template_data['faq_header_carousel_items']) && !empty(this.$current_template_data['faq_header_carousel_items']))) {
        const faq_header_carousel_items = this.$current_template_data['faq_header_carousel_items'] as { [key: string]: CarouselMedia };
        const carouselItemsAsArray = Object.values(faq_header_carousel_items).sort((a: CarouselMedia, b: CarouselMedia) => Number(a.idx) - Number(b.idx)).filter((item: CarouselMedia) => isValidMedia(item)) as CarouselMedia[];
        this.faq_header_carousel_items = !empty(carouselItemsAsArray) ? carouselItemsAsArray : DEFAULT_CONTENT_SWITCH_CAROUSEL_SLIDE;
        if (!empty(this.faq_header_carousel_items) && this.faq_header_carousel_items.length > 1) {
          this.faqHeaderCarouselOptions = {...CONTENT_SWITCH_CAROUSEL_CONFIG, navigation: {enabled: true, nextEl: '.faq_header_carousel_next', prevEl: '.faq_header_carousel_prev'}}
        }
      }
      // faq header content switching end

      if (!empty(this.$current_template_data['last_updated'])) {
        this.currentTemplateLastUpdated = this.$current_template_data['last_updated'];
      }

      if (!empty(this.$current_template_data['content_styles'])) {
        this.content_styles = this.$current_template_data['content_styles'];
      }

      if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_mobile_styles'])) {
      this.$content_mobile_styles = this.$current_template_data['content_mobile_styles'];
    }
    }

    const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
    if (!empty(authSessionUser)) {
      if (isObject(authSessionUser)) {
        const newSessionUser = {
          ...authSessionUser,
          main_attendee_id: ''
        };
        await this.sessionService.setUser(newSessionUser);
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

  processRsvpNoRequest(params: DynamicObjectType) {
    if (
      !empty(params)
      && !empty(params['email'])
    ) {
      this.apiService.rsvp_no(params).subscribe({
        next: ({ data }) => {
          return this.router.navigate(["/rsvp_no"]);
        },
        error: ({ error }) => {
          this.eventEmitterService.emit({
            name: "display-errors",
            value: { errors: error }
          })
        }
      });
    }
  }

  navigateToSpeakers() {
    this.router.navigate(['/speakers'])
  }

  sponsorsSwiperSlide(index: number) {
    this.sponsorsSwiper?.slideToLoop(index);
    this.chref.detectChanges();
  }

  meetingGallerySwiperSlide(index: number) {
    this.meetingGallerySwiper?.slideTo(index, 1000);
    this.chref.detectChanges();
  }

  protected readonly empty = empty;
  protected readonly is_array = isArray;
  protected readonly isObject = isObject
  protected readonly strtolower = strtolower;
  protected readonly count = count;
}
