import { Component, Input, OnInit } from '@angular/core';
import { SafeStyle } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { EventData } from '@self-config/services/event.class';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { DynamicObjectType, CurrentTemplateGlobalStylesType, AttendeeType } from '@self-config/types';
import { empty, isObject, isString} from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-speaker-item',
  templateUrl: './speaker-item.component.html',
  styleUrls: ['./speaker-item.component.css']
})
export class SpeakerItemComponent implements OnInit {
  @Input() speaker: AttendeeType = {} as AttendeeType;
  @Input() display_place: string = 'speakers'
  selected_page_template_data: DynamicObjectType = {};
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  current_page_template_design_settings: DynamicObjectType = {};
  speaker_avatar = '';
  speaker_first_name = '';
  speaker_last_name = '';
  speaker_company = '';
  speaker_bio = '';
  speaker_title = '';

  use_default_fonts: boolean = true;
  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(public baseService: BaseService, private layoutService: LayoutService, private eventEmitterService: EventEmitterService) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData()
  }


  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    this.current_page_template_design_settings = (!empty(design_templates) && !empty(design_templates['speakers'])) ? design_templates['speakers'] : {};

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty(currentEventTemplateData) && !empty(currentEventTemplateData['lasted_updated_global_styling']) ? currentEventTemplateData['lasted_updated_global_styling'] : 0;

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
    }

    if (!empty(this.speaker) && isObject(this.speaker)) {
      if (!empty(this.speaker['title'])) {
        this.speaker_title = this.speaker['title'] || '';
      }
      if (!empty(this.speaker.first_name)) {
        this.speaker_first_name = this.speaker.first_name || '';
      }
      if (!empty(this.speaker.last_name)) {
        this.speaker_last_name = this.speaker.last_name || '';
      }
      if (!empty(this.speaker['company'])) {
        this.speaker_company = this.speaker['company'] || '';
      }
      if (!empty(this.speaker['bio'])) {
        this.speaker_bio = this.speaker['bio'] || '';
      }
      if (!empty(this.speaker['avatar'])) {
        this.speaker_avatar = this.baseService.replaceUrlWithCloudFrontUrl(this.speaker['avatar']);
      } else if (!empty(this.selected_page_template_data['speaker_default_headshot'])) {
        this.speaker_avatar = this.baseService.replaceUrlWithCloudFrontUrl(this.selected_page_template_data['speaker_default_headshot']);
      } else if (!empty(this.current_page_template_design_settings['speakers_avatar'])) {
        this.speaker_avatar = this.baseService.replaceUrlWithCloudFrontUrl(this.current_page_template_design_settings['speakers_avatar']);
      } else {
        this.speaker_avatar = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/default_speaker_image.png'
      }

      if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['content_styles'])) {
        this.$content_styles = this.selected_page_template_data['content_styles'];
      }

      if (!empty(this.selected_page_template_data['last_updated'])) {
        this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      }
    }
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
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
  }

  readBio(speaker: AttendeeType) {
    this.eventEmitterService.emit(new EventData('read-speaker-bio', speaker));
  }

  protected readonly empty = empty;
}
