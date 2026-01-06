import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { SafeStyle } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { AttendeeType, DynamicObjectType, CurrentTemplateGlobalStylesType } from '@self-config/types';
import { empty, isObject, isString } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-partners-card',
  templateUrl: './partners-card.component.html',
  styleUrls: ['./partners-card.component.css']
})
export class PartnersCardComponent implements OnInit {
  @Input() partner: AttendeeType = {} as AttendeeType;
  @Input() display_place: string = 'speakers'
  selected_page_template_data: DynamicObjectType = {};
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  current_page_template_design_settings: DynamicObjectType = {};
  partner_avatar = '';
  partner_first_name = '';
  partner_last_name = '';
  partner_company_url_link = '';
  partner_bio = '';
  partner_title = '';
  default_speaker_headshot = '';
  primary_color: string = '';
  headline_font: string = '';
  secondary_color: string = '';
  accent_color_2: string = '';
  showReadMore = false;

  use_default_fonts: boolean = true;
  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(public baseService: BaseService, private layoutService: LayoutService) { }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData()
  }

  alterBioText() {
    this.showReadMore = !this.showReadMore;
    // this.chref.detectChanges();
  }


  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    this.current_page_template_design_settings = (!empty(design_templates) && !empty(design_templates['speakers'])) ? design_templates['speakers'] : {};

    if (!empty(this.partner) && isObject(this.partner)) {
      if (!empty(this.partner['title'])) {
        this.partner_title = this.partner['title'] || '';
      }
      if (!empty(this.partner.first_name)) {
        this.partner_first_name = this.partner.first_name || '';
      }
      if (!empty(this.partner.last_name)) {
        this.partner_last_name = this.partner.last_name || '';
      }
      if (!empty(this.partner['company_url_link'])) {
        this.partner_company_url_link = this.partner['company_url_link'] || '';
      }
      if (!empty(this.partner['bio'])) {
        this.partner_bio = this.partner['bio'] || '';
      }
      if (!empty(this.partner['avatar'])) {
        this.partner_avatar = this.partner['avatar'];
      } else if (!empty(this.selected_page_template_data['speaker_default_headshot'])) {
        this.partner_avatar = this.selected_page_template_data['speaker_default_headshot'];
      } else if (!empty(this.current_page_template_design_settings['speakers_avatar'])) {
        this.partner_avatar = this.current_page_template_design_settings['speakers_avatar'];
      } else {
        this.partner_avatar = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/default_speaker_image.png'
      }
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty(currentEventTemplateData) && !empty(currentEventTemplateData['lasted_updated_global_styling']) ? currentEventTemplateData['lasted_updated_global_styling'] : 0;

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
    }

    if(!empty(this.selected_page_template_data)) {
      if (!empty(this.selected_page_template_data['content_styles'])) {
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


  protected readonly empty = empty;
}
