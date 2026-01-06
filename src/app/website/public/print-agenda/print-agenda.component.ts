import { Component } from '@angular/core';
import { empty, isString, strtolower, trim } from '@self-config/utils/auxiliary';
import { SafeHtml } from '@angular/platform-browser';
import { DynamicObjectType, CurrentClientEventTemplateType, CurrentTemplateGlobalStylesType } from '@self-config/types';
import { BaseService } from '@self-config/services/base.service';
import { ApiService } from 'src/app/services/api.service';
import moment from 'moment';
import { LayoutService } from 'src/app/services/layout.service';


@Component({
  selector: 'app-print-agenda',
  templateUrl: './print-agenda.component.html',
  styleUrls: ['./print-agenda.component.css']
})
export class PrintAgendaComponent {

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

  $general_template_design_settings: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  currentEvent: DynamicObjectType = {}
  currentEventTemplateStyles: DynamicObjectType = {}
  currentPageStyle: string = '';
  //currentEventTemplateData: DynamicObjectType = {}
  event_date: string = '';
  isActive: boolean = false;

  use_default_fonts: boolean = true;
  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(
    private baseService: BaseService,
    private apiService: ApiService,
    private layoutService: LayoutService,
  ) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
    this.fetchAgendaItems();
  }

  async buildTemplateData() {
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.currentEventTemplate = await this.baseService.selectedPageTemplateData();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.currentEvent = await this.baseService.currentEvent();
    this.$general_template_design_settings = !empty(this.currentEventTemplate) && !empty(this.currentEventTemplate['general']) ? this.currentEventTemplate['general'] : {};
    this.lastedUpdatedGlobalStyling = !empty(currentEventTemplateData) && !empty(currentEventTemplateData['lasted_updated_global_styling']) ? currentEventTemplateData['lasted_updated_global_styling'] : 0;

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

    this.event_date = this.event_start_date ? this.startDate : '';

     if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
    }

    if (!empty(this.currentEventTemplate)) {
      if (!empty(this.currentEventTemplate['content_styles'])) {
        this.$content_styles = this.currentEventTemplate['content_styles'];
      }
      if (!empty(this.currentEventTemplate['last_updated'])) {
        this.currentTemplateLastUpdated = this.currentEventTemplate['last_updated'];
      }
    }
  }

  fetchAgendaItems() {
    this.apiService.agenda().subscribe({
      next: (resp) => {
        this.agendaItems = resp.data;
      },
      error: error => {
        console.error("Error fetching agenda items", error);
      }
    })
  }

  get startDate() {
    return moment(this.currentEvent['start']).format('LL');
  }

  getDescriptionWithoutPTags(description: string): SafeHtml {
    return this.baseService.replaceUrlAndTransformHtml(description)
  }

  getAgendaHeading(params: string): string {
    if (!empty(params) && isString(params)) {
      const splitted_agenda = params.split(':');
      const agenda_heading = splitted_agenda[1];
      const new_agenda_heading = !empty(agenda_heading) ? agenda_heading : '';
      return new_agenda_heading
    } else {
      return ''
    }
  }

  toggleActive() {
    this.isActive = !this.isActive;
  }

   toggleDisplay(el: HTMLElement): string {
    if (el && el.style.display === 'none') {
      return 'd-none'
    } else {
      return ''
    }
  }

  protected readonly empty = empty;
  protected readonly isString = isString;
  protected readonly strtolower = strtolower;
  protected readonly trim = trim;
}
