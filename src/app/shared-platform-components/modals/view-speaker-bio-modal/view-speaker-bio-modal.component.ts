import { Component, OnInit } from '@angular/core';
import { SafeStyle } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from '../../../services/layout.service';
import { AttendeeType, DynamicObjectType, Speaker } from '@self-config/types';
import { empty, inArray, isObject, isString } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-view-speaker-bio-modal',
  templateUrl: './view-speaker-bio-modal.component.html',
  styleUrls: ['./view-speaker-bio-modal.component.css']
})
export class ViewSpeakerBioModalComponent implements OnInit {
  speaker: AttendeeType = {} as AttendeeType;
  modal_popups: DynamicObjectType = {};
  current_page_template_design_settings: DynamicObjectType = {};
  primary_color: string = '';
  headline_font: string = '';
  button_font: string = '';
  body_font: string = '';
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  use_default_fonts: boolean = true;
  speaker_avatar = '';
  speaker_first_name = '';
  speaker_last_name = '';
  speaker_company = '';
  speaker_bio = '';
  speaker_title = '';
  constructor(
    public activeModal: NgbActiveModal,
    private baseService: BaseService,
    private layoutService: LayoutService
  ) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    this.modal_popups = (!empty(design_templates) && !empty(design_templates['modal_popups'])) ? design_templates['modal_popups'] : {};
    this.current_page_template_design_settings = (!empty(design_templates) && !empty(design_templates['speakers'])) ? design_templates['speakers'] : {};
    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.body_font = currentTemplateGlobalStyles['body_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }

      this.use_default_fonts = await this.layoutService.useDefaultFonts();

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
          this.speaker_avatar = this.speaker['avatar'];
        } else if (!empty(this.current_page_template_design_settings['speakers_avatar'])) {
          this.speaker_avatar = this.current_page_template_design_settings['speakers_avatar'];
        } else {
          this.speaker_avatar = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/default_speaker_image.png'
        }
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

  dismiss() {
    this.activeModal.close();
  }

  protected readonly empty = empty
  protected readonly inArray = inArray
}
