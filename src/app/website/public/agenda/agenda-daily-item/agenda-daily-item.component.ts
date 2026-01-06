import { Component, Input } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { empty, isArray, isObject, isString, strtolower, trim } from '@self-config/utils/auxiliary';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-agenda-daily-item',
  templateUrl: './agenda-daily-item.component.html',
  styleUrls: ['./agenda-daily-item.component.css']
})
export class AgendaDailyItemComponent {
  $current_template_data: DynamicObjectType = {} as DynamicObjectType;
  @Input() agenda_item: DynamicObjectType = {} as DynamicObjectType;
  agenda_item_name: SafeHtml = '';
  agenda_item_sub_title: SafeHtml = '';
  agenda_item_image: string = '';
  agenda_item_description: SafeHtml = '';
  agenda_item_location: SafeHtml = '';
  agenda_item_hosts: string[] = [];
  agenda_item_hosts_to_string: string = '';
  agenda_item_display_time: string = ''
  agenda_item_start_time: string = ''
  agenda_item_end_time: string = '';
  featured_class = '';
  agenda_styles: DynamicObjectType = {};
  agenda_title_style_key = '';
  agenda_sub_title_style_key = '';
  agenda_time_style_key = '';
  agenda_image_style_key = '';
  agenda_description_style_key = '';
  agenda_location_style_key = '';
  agenda_host_style_key = '';
  primary_color = '';
  is_featured_agenda = false;

  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  use_default_fonts: boolean = true;
  $content_styles: DynamicObjectType = {};
  $content_mobile_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(private baseService: BaseService, private layoutService: LayoutService) {}

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$current_template_data = await this.baseService.selectedPageTemplateData();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty(currentEventTemplateData) && !empty(currentEventTemplateData['lasted_updated_global_styling']) ? currentEventTemplateData['lasted_updated_global_styling'] : 0;

    if (!empty(this.agenda_item)) {
      if (!empty(this.agenda_item['featured'])) {
        if (this.agenda_item['featured'] && isString(this.agenda_item['featured']) && trim(strtolower(this.agenda_item['featured'])) === 'yes') {
          this.is_featured_agenda = true
          this.featured_class = 'featured';
        } else {
          this.featured_class = 'regular';
        }
      }

      if (!empty(this.agenda_item['name'])) {
        this.agenda_item_name = this.baseService.replaceUrlAndTransformHtml(this.agenda_item['name']);
      }

      if (!empty(this.agenda_item['sub_title'])) {
        this.agenda_item_sub_title = this.baseService.replaceUrlAndTransformHtml(this.agenda_item['sub_title']);
      }

      if (!empty(this.agenda_item['image'])) {
        this.agenda_item_image = this.agenda_item['image'];
      }

      if (!empty(this.agenda_item['start_time'])) {
        this.agenda_item_start_time = this.agenda_item['start_time'];
      }

      if (!empty(this.agenda_item['end_time'])) {
        this.agenda_item_end_time = this.agenda_item['end_time'];
      }

      if (!empty(this.agenda_item['description'])) {
        this.agenda_item_description = this.baseService.replaceUrlAndTransformHtml(this.agenda_item['description']);
      }

      if (!empty(this.agenda_item['location'])) {
        this.agenda_item_location = this.baseService.replaceUrlAndTransformHtml(this.agenda_item['location']);
      }

      if (!empty(this.agenda_item['hosts'])) {
        this.agenda_item_hosts = this.agenda_item['hosts'];
        if (isArray(this.agenda_item['hosts']) && this.agenda_item_hosts.length > 0) {
        this.agenda_item_hosts_to_string = this.agenda_item_hosts.join(', ');
        } else {
          this.agenda_item_hosts_to_string = this.agenda_item_hosts.toString();
        }
      }

      if (!empty(this.agenda_item['display_time'])) {
        this.agenda_item_display_time = this.agenda_item['display_time'];
      } else if (!empty(this.agenda_item_start_time) && !empty(this.agenda_item_end_time)) {
        this.agenda_item_display_time = `${this.agenda_item_start_time} - ${this.agenda_item_end_time}`
      }
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.agenda_styles = this.$current_template_data['content_styles'];

      this.agenda_title_style_key = `agenda_title_${this.featured_class}`;
      this.agenda_sub_title_style_key = `agenda_sub_title_${this.featured_class}`;
      this.agenda_time_style_key = `agenda_time_${this.featured_class}`;
      this.agenda_image_style_key = `agenda_image_${this.featured_class}`;
      this.agenda_description_style_key = `agenda_description_${this.featured_class}`;
      this.agenda_location_style_key = `agenda_location_${this.featured_class}`;
      this.agenda_host_style_key = `agenda_host_${this.featured_class}`;
    }

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['$primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['$primary_color'];
      }
    }

    if (!empty(this.$current_template_data)) {
      if (!empty(this.$current_template_data['content_styles'])) {
        this.$content_styles = this.$current_template_data['content_styles'];
      }
      if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_mobile_styles'])) {
        this.$content_mobile_styles = this.$current_template_data['content_mobile_styles'];
      }
      if (!empty(this.$current_template_data['last_updated'])) {
        this.currentTemplateLastUpdated = this.$current_template_data['last_updated'];
      }
      //this.template_body = this.baseService.replaceUrlAndTransformHtml(trim(this.currentEventTemplate['template_body']))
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

  toggleDisplay(el: HTMLElement): string {
    if (el && el.style.display === 'none') {
      return 'd-none'
    } else {
      return ''
    }
  }

  protected readonly empty = empty
  protected readonly isString = isString
  protected readonly isObject = isObject

}
