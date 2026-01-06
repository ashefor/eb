import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { SafeHtml } from '@angular/platform-browser';
import { DynamicObjectType, CurrentTemplateGlobalStylesType, CurrentClientEventTemplateType } from '@self-config/types';
import { empty, isObject, isString } from '@self-config/utils/auxiliary';
import { MappedAgendaRecord } from 'src/app/website/protected/registration/types';
import { SwiperContainer } from 'swiper/element';
import { Swiper, SwiperOptions } from 'swiper/types';

@Component({
  selector: 'app-agendat-template-tab',
  templateUrl: './agendat-template-tab.component.html',
  styleUrls: ['./agendat-template-tab.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgendatTemplateTabComponent implements OnInit {
  private _selected_page_template_data: DynamicObjectType = {};
  @Input() set selected_page_template_data(value: DynamicObjectType) {
    if (!empty(value) && isObject(value)) {
      const selected_page_template_data = value;
      this._selected_page_template_data = selected_page_template_data;
      const content_styles = !empty(selected_page_template_data) && !empty(selected_page_template_data['content_styles']) ? selected_page_template_data['content_styles'] : {};

      if (
        content_styles
        && !empty(content_styles)
      ) {
        this.$content_styles = content_styles;
      }
      if (
        !empty(selected_page_template_data)
      ) {
        this.currentTemplateLastUpdated = selected_page_template_data['last_updated'];
      }
    }
  }
  get selected_page_template_data(): DynamicObjectType {
    return this._selected_page_template_data;
  }
  @Input() currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;

  private _current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  @Input() set current_client_event_template(value: CurrentClientEventTemplateType) {
    if (!empty(value) && isObject(value)) {
      const current_client_event_template = value;
      this._current_client_event_template = current_client_event_template;
      this.lastedUpdatedGlobalStyling = !empty(current_client_event_template['lasted_updated_global_styling']) ? current_client_event_template['lasted_updated_global_styling'] : 0;
    }
  }

  get current_client_event_template(): CurrentClientEventTemplateType {
    return this._current_client_event_template;
  }

  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  @Input() use_default_fonts: boolean = true;

  agendaInfoOptions: SwiperOptions = {
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev',
      enabled: true
    },
  };

  isBeginningSlide: boolean = false;
  isEndSlide: boolean = false;


  slide_previous_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-prev-icon.png'
  slide_next_icon: SafeHtml = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/slider-next-icon.png';

  private _agendaCategoryAndTemplateRecords: MappedAgendaRecord[] = [];
  @Input()
  set agendaCategoryAndTemplateRecords(value: MappedAgendaRecord[]) {
    this._agendaCategoryAndTemplateRecords = value;
    this.agendaInfoOptions = {
      ...this.agendaInfoOptions,
      breakpoints: {
      320: {
        slidesPerView: 2,
      },
      768: {
        slidesPerView: value.length <=2 ? value.length : 3,
      },
      1024: {
        slidesPerView: value.length <=2 ? value.length : 4,
      }
    }
    };
  }

  get agendaCategoryAndTemplateRecords(): MappedAgendaRecord[] {
    return this._agendaCategoryAndTemplateRecords;
  }

  @Output() agendaTabChanged: EventEmitter<MappedAgendaRecord> = new EventEmitter<MappedAgendaRecord>();

  active_agenda_tab_id: string = '';
  @Input() selectedIndex: number = 0;
  @Input() selectedAgendaAndTemplateRecord: MappedAgendaRecord | null = null;

  desktopSwiperRef: ElementRef<SwiperContainer> | undefined;
  @ViewChild('desktopSwiperRef') set sponsorSwiperRef(ref: ElementRef<SwiperContainer> | undefined) {
      if (ref) {
        this.desktopSwiperRef = ref;
        const swiperr = ref.nativeElement.swiper
        swiperr.on('slideChange', (swiper: Swiper) => {
          const isEnd = swiper.isEnd;
          const isBeginning = swiper.isBeginning;
          this.isBeginningSlide = isBeginning;
          this.isEndSlide = isEnd;
        });
      }
    }

  constructor() {
  }

  ngOnInit() {
  }

  changeAgendaTab(item: MappedAgendaRecord, index: number): void {
    this.agendaTabChanged.emit(item);
    this.selectedAgendaAndTemplateRecord = item;
    this.selectedIndex = index;
  }

  protected readonly isString = isString;
  protected readonly isObject = isObject;

  protected readonly empty = empty;
}
