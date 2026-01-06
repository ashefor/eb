import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { empty, isObject, isString } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';
import Swiper from 'swiper';
import { SwiperContainer } from 'swiper/element';
import { SwiperOptions } from 'swiper/types';

@Component({
  selector: 'app-meeting-overview-container',
  templateUrl: './meeting-overview-container.component.html',
  styleUrls: ['./meeting-overview-container.component.css']
})
export class MeetingOverviewContainerComponent implements OnInit {
  meetingSwiperRef: ElementRef<SwiperContainer> | undefined;
  meetingSwiperBeginning: boolean = true;
  meetingSwiperEnd: boolean = false;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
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
  _meeting_overview_agendas: DynamicObjectType = {};
  shouldDisplayMeetinOverviewSwiperArrows: boolean = false;
  shouldDisplayMeetinOverviewSwiperLength: number = 0;
  @Input()
  set meeting_overview_agendas(value: DynamicObjectType) {
    if (!empty(value) && isObject(value)) {
      const obj_array = Object.keys(value).length;
      this.shouldDisplayMeetinOverviewSwiperArrows = obj_array && obj_array > 3 ? true : false;
      this.shouldDisplayMeetinOverviewSwiperLength = obj_array
    }
    this._meeting_overview_agendas = value;
  }
  get meeting_overview_agendas(): DynamicObjectType {
    return this._meeting_overview_agendas;
  }
  @Input() slide_previous_icon: SafeUrl = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  @Input() slide_next_icon: SafeUrl = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';
  $current_template_data: DynamicObjectType = {};;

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

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  use_default_fonts: boolean = true;

  constructor(private chref: ChangeDetectorRef, private baseService: BaseService, private layoutService: LayoutService) { }

  trackByFn(index: number, item: any): any {
    return item.key;
  }

  trackByAgenda(index: number, item: any): any {
    return item._id;
  }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    const current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.lastedUpdatedGlobalStyling = !empty(current_client_event_template) && !empty(current_client_event_template['lasted_updated_global_styling']) ? current_client_event_template['lasted_updated_global_styling'] : 0;



    if (!empty(selected_page_template_data)) {
      this.$current_template_data = selected_page_template_data;
      this.currentTemplateLastUpdated = selected_page_template_data['last_updated'];
      if (!empty(selected_page_template_data['content_styles'])) {
        const content_styles = selected_page_template_data['content_styles'];
        this.$content_styles = content_styles;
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

  compareAgendaDateWithToday(display_heading: DynamicObjectType[]): boolean {
    //   const today = moment().format('DD/MM/YYYY');
    // if (!empty(display_heading)) {
    //   display_heading.some((agenda: DynamicObjectType) => {
    //     if (!empty(agenda) && !empty(agenda['date'])) {
    //       const agenda_date = moment(agenda['date']).format('DD/MM/YYYY');
    //       if (agenda_date === today) {
    //         return false;
    //       } else {
    //         return true;
    //       }
    //     } else {
    //       return true;
    //     }
    //   })
    // }
    const isTodayDate = display_heading.some((agenda: DynamicObjectType) => new Date((agenda['date'] as string)).toDateString() === new Date().toDateString());
    return !isTodayDate
  }

  protected readonly empty = empty;
  protected readonly isObject = isObject
}
