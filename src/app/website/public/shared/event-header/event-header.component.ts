import { Component, OnInit } from '@angular/core';
import { BaseService } from '@self-config/services/base.service';
import { DynamicObjectType } from '@self-config/types';
import { SafeHtml } from '@angular/platform-browser';
import { empty } from '@self-config/utils/auxiliary';
import moment from 'moment';

@Component({
  selector: 'app-event-header',
  templateUrl: './event-header.component.html',
  styleUrls: ['./event-header.component.css']
})
export class EventHeaderComponent implements OnInit {

  event_logo: SafeHtml = "";
  event_title: string = "";
  event_start_date: string = "";
  event_city: string = "";
  event_state: string = "";
  $general_template_design_settings: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  currentEvent: DynamicObjectType = {}
  currentEventTemplateStyles: DynamicObjectType = {}
  currentPageStyle: string = '';
  currentEventTemplate: DynamicObjectType = {}
  event_date: string = "";

  constructor(private baseService: BaseService) {}

  async ngOnInit(): Promise<void> {
    this.currentEventTemplate = await this.baseService.selectedPageTemplateData();
    await this.event_details();
  }

  async event_details() {
    this.currentEvent = await this.baseService.currentEvent();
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
  get startDate() {
    return moment(this.currentEvent['start']).format('LL');
  }
}
