import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from '../../../services/layout.service';
import { DynamicObjectType } from '@self-config/types/global.data';
import { date, empty, isArray, isObject, isString } from '@self-config/utils/auxiliary';
import { SessionService } from '@self-config/services/session.service';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class FooterComponent implements OnInit {
  $footer_background_color = ''
  $footer_background_image = ''
  $footer_background_type = ''
  $footer_display = ''
  $general_template_data: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $accent_color_1 = '';
  $primary_color = '';
  $secondary_color = '';
  $current_event: DynamicObjectType = {};
  $footer_content_styles: DynamicObjectType = {};
  $footer_container_styles: string = '';
  $footer_promotional_image_html: SafeHtml = ''
  register_button_html: SafeHtml = '';
  link_1_html: SafeHtml = '';
  link_2_html: SafeHtml = '';
  link_3_html: SafeHtml = '';
  social_image_instagram: SafeHtml = '';
  social_image_facebook: SafeHtml = '';
  social_image_twitter: SafeHtml = '';
  envlor_logo = 'https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/envlor_icon.png';
  top_left_image = '';
  show_register_now_button: boolean = false;
  show_login_button: boolean = false;
  showFooter: Observable<boolean>;
  instagram_link: SafeHtml = '';
  facebook_link: SafeHtml = '';
  twitter_link: SafeHtml = '';
  currentTemplateGlobalStyles: DynamicObjectType = {};
  lastedUpdatedGlobalStyling: number = 0;
  currentTemplateLastUpdated: number = 0;
  use_default_fonts: boolean = true;
  defaultInstagramLogoImage = "https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/instagram_icon.png";
  defaultFacebookLogoImage = "https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/facebook_icon.png";
  defaultTwitterLogoImage = "https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/twitter_icon.png";

  constructor(private baseService: BaseService, private router: Router, private layoutService: LayoutService, private sessionService: SessionService) {
    this.showFooter = this.layoutService.showFooter;
    const processEnv = this.sessionService.processEnv;
  }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const authButtons = await this.layoutService.getAuthButtons();
    this.show_login_button = authButtons.show_login_button;
    this.show_register_now_button = authButtons.show_register_now_button;
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    const $current_template_data = await this.baseService.selectedPageTemplateData();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$current_event = await this.baseService.currentEvent();
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty($current_template_data) ? $current_template_data : {});
    this.$general_template_design_settings = !empty($current_template_data) && !empty($current_template_data['general']) ? $current_template_data['general'] : {};
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    
    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.$primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.$secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_1'])) {
        this.$accent_color_1 = currentTemplateGlobalStyles['accent_color_1'];
      }
    }
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['footer_style']) && !empty(this.$general_template_data['footer_style']['background_type'])) {
      this.$footer_background_type = this.$general_template_data['footer_style']['background_type'];
    }
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['footer_style']) && !empty(this.$general_template_data['footer_style']['background-color'])) {
      this.$footer_background_color = this.$general_template_data['footer_style']['background-color'];
    }
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['footer_style']) && !empty(this.$general_template_data['footer_style']['background-image'])) {
      this.$footer_background_image = this.baseService.replaceUrlWithCloudFrontUrl(this.$general_template_data['footer_style']['background-image']);
    }
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['footer_style']) && !empty(this.$general_template_data['footer_style']['display'])) {
      this.$footer_display = this.$general_template_data['footer_style']['display'];
    }

    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['last_updated'])) {
      this.currentTemplateLastUpdated = this.$general_template_data['last_updated'];
    }
    
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['content_styles'])) {
      this.$footer_content_styles = this.$general_template_data['content_styles'];
    }
    if (empty(this.$footer_background_type) && !empty(this.$general_template_design_settings['footer']) && !empty(this.$general_template_design_settings['footer']['footer_background_type'])) {
      this.$footer_background_type = this.$general_template_design_settings['footer']['footer_background_type'];
    }
    if (empty(this.$footer_background_color) && !empty(this.$general_template_design_settings['footer']) && !empty(this.$general_template_design_settings['footer']['footer_background'])) {
      this.$footer_background_color = this.$general_template_design_settings['footer']['footer_background'];
    }
    this.$footer_container_styles =  !empty(this.$footer_display)? `display: ${this.$footer_display};`:"";
    if (!empty(this.$footer_background_type)) {
      if (this.$footer_background_type === 'solid-color' && !empty(this.$footer_background_color)) {
        this.$footer_container_styles += `background: ${this.$footer_background_color};`;
      } else if (this.$footer_background_type === 'image' && !empty(this.$footer_background_image)) {
        this.$footer_container_styles += `background: url('${this.$footer_background_image}');  background-repeat: no-repeat; background-size: 100%;`;
      }
    }
    
    if (!empty(this.$general_template_data['footer']) && !empty(this.$general_template_data['footer']['promotional_image'])) {
      this.$footer_promotional_image_html = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['footer']['promotional_image']);
    }
    if (!empty(this.$general_template_data['footer']) && !empty(this.$general_template_data['footer']['register_button_html'])) {
      this.register_button_html = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['footer']['register_button_html']);
    }
    if (!empty(this.$general_template_data['footer']) && !empty(this.$general_template_data['footer']['link_1_html'])) {
      this.link_1_html = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['footer']['link_1_html']);
    }
    if (!empty(this.$general_template_data['footer']) && !empty(this.$general_template_data['footer']['link_2_html'])) {
      this.link_2_html = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['footer']['link_2_html']);
    }
    if (!empty(this.$general_template_data['footer']) && !empty(this.$general_template_data['footer']['link_3_html'])) {
      this.link_3_html = this.baseService.replaceUrlAndTransformHtml(this.$general_template_data['footer']['link_3_html']);
    }
    if ((!empty(this.$general_template_design_settings['footer']) && !empty(this.$general_template_design_settings['footer']['social_image_instagram']))) {
      this.social_image_instagram = this.baseService.replaceUrlAndTransformHtml(this.$general_template_design_settings['footer']['social_image_instagram']);
    }
    if ((!empty(this.$general_template_design_settings['footer']) && !empty(this.$general_template_design_settings['footer']['social_image_facebook']))) {
      this.social_image_facebook = this.baseService.replaceUrlAndTransformHtml(this.$general_template_design_settings['footer']['social_image_facebook']);
    }
    if ((!empty(this.$general_template_design_settings['footer']) && !empty(this.$general_template_design_settings['footer']['social_image_twitter']))) {
      this.social_image_twitter = this.baseService.replaceUrlAndTransformHtml(this.$general_template_design_settings['footer']['social_image_twitter']);
    }
    if ((!empty(this.$general_template_design_settings['footer']) && !empty(this.$general_template_design_settings['footer']['envlor_logo']))) {
      this.envlor_logo = this.baseService.replaceUrlWithCloudFrontUrl(this.$general_template_design_settings['footer']['envlor_logo']);
    } 
    if (!empty(this.$general_template_design_settings['footer']) && !empty(this.$general_template_design_settings['footer']['top_left_image'])) {
      this.top_left_image = this.$general_template_design_settings['footer']['top_left_image'];
    }
    if (!empty(this.$general_template_design_settings) && !empty(this.$general_template_design_settings['social_facebook_link'])) {
      this.facebook_link = this.baseService.replaceUrlAndTransformHtml(this.$general_template_design_settings['social_facebook_link']);
    }
    if (!empty(this.$general_template_design_settings) && !empty(this.$general_template_design_settings['social_instagram_link'])) {
      this.instagram_link = this.baseService.replaceUrlAndTransformHtml(this.$general_template_design_settings['social_instagram_link']);
    }
    if (!empty(this.$general_template_design_settings) && !empty(this.$general_template_design_settings['social_twitter_link'])) {
      this.twitter_link = this.baseService.replaceUrlAndTransformHtml(this.$general_template_design_settings['social_twitter_link']);
    }
    
  }


  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
    if (!empty(contentStyles) && isObject(contentStyles)) {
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
    } else {
      return '';
    }
  }

  navigateToRegisterNow() {
    this.router.navigateByUrl('/registration/personal_information')
  }


  protected readonly empty = empty
  protected readonly isString = isString
  protected readonly is_array = isArray
  protected readonly custom_date = date
  protected readonly isObject = isObject
}
