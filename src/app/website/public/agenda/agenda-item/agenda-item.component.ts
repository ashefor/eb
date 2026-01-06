import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { empty, trim, isString } from '@self-config/utils/auxiliary';
import { ApiService } from 'src/app/services/api.service';
import { BaseService } from '@self-config/services/base.service';
import { CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { lastValueFrom } from 'rxjs';
import { CurrentClientEventTemplateType } from '@self-config/types';
import Swiper from 'swiper';
import { SwiperOptions } from 'swiper/types';
import { Router } from '@angular/router';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-agenda-item',
  templateUrl: './agenda-item.component.html',
  styleUrls: ['./agenda-item.component.css']
})
export class AgendaItemComponent {

  currentEventTemplate!: CurrentClientEventTemplateType;
  isActive: boolean = false;
  agendaItems: any = {};
  agendas: DynamicObjectType = {};
  agenda_styles: DynamicObjectType = {};
  activeAccordionItem: string = '';
  accent_color_1 = '';
  accent_color_2 = '';
  primary_color = '';
  secondary_color = '';


  activeAccordionItems: string[] = [];

  @ViewChild('accordionContainer') accordionContainer: ElementRef<HTMLElement> | undefined;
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
      768: {
        slidesPerView: 2
      },
      320: {
        slidesPerView: 1.6
      }
    },
    spaceBetween: 0,
  }

  meetingGalleryConfig: SwiperOptions = {
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev',
    },
    breakpoints: {
      1024: {
        slidesPerView: 3.3
      },
      768: {
        slidesPerView: 2
      },
      320: {
        slidesPerView: 1.3
      }
    },
    spaceBetween: 0,
  }

  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  use_default_fonts: boolean = true;
  $content_styles: DynamicObjectType = {};
  $content_mobile_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(
    private apiService: ApiService,
    private baseService: BaseService,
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
          
          
          this.agendaItems = response;
          if (!empty(this.agendaItems)) {
            const firstAgendaItem = Object.keys(this.agendaItems['data'])[0];
            this.activeAccordionItem = firstAgendaItem.split(':')[1];
          }
          
          
        }
      },
      error: ({ error }) => {}
    })

    this.getAgenda();
    await this.currentEventTemplateItems();
  }

  async getAgenda() {
    const response = await lastValueFrom(this.apiService.agenda())

    for (const date in this.agendas) {
      if (this.agendas.hasOwnProperty(date)) {
        
      }
    }
   // this.agenda_description.push(this.baseService.replaceUrlAndTransformHtml(trim(day.description)))
  }

  async currentEventTemplateItems() {
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    if (!empty(this.currentEventTemplate)) {
      if(!empty(this.currentEventTemplate['content_styles'])) {
        this.agenda_styles = this.currentEventTemplate['content_styles']
      }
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

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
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

  getDescriptionWithoutPTags(description: string): SafeHtml {
    return this.baseService.replaceUrlAndTransformHtml(description)
  }

  toggleAccordion(date: string) {
    // Close all other accordion items
    this.closeAllAccordionItems();

    // Toggle the state of the clicked accordion item
    if (this.activeAccordionItem === date) {
        this.activeAccordionItem = ''; // Close the accordion item if already open
    } else {
        this.activeAccordionItem = date; // Open the clicked accordion item
        // Scroll to the opened accordion item
        this.scrollToAccordionItem(date);
    }
  }

  toggleDisplay(el: HTMLElement): string {
    if (el && el.style.display === 'none') {
      return 'd-none'
    } else {
      return ''
    }
  }

  closeAllAccordionItems() {
    this.activeAccordionItem = '';
  }

  isActiveAccordion(date: string): boolean {
    return this.activeAccordionItem === date;
  }

  toggleActive() {
    this.isActive = !this.isActive;
  }

  scrollToAccordionItem(date: string) {
    if (date) {
        const accordionItemElement = this.accordionContainer?.nativeElement.querySelector(`[ngbAccordionItem="${date}"]`);
        if (accordionItemElement) {
            accordionItemElement.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
        }
    }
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
          }  else {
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

  getAgendaHeading(params: string): string {
    if (!empty(params) && isString(params)) {
      const splitted_agenda = params.split(':');
    const agenda_heading = splitted_agenda[1];
    const new_agenda_heading = !empty(agenda_heading) ? agenda_heading: '';
    return new_agenda_heading
    } else {
      return ''
    }
  }
  protected readonly empty = empty
}
