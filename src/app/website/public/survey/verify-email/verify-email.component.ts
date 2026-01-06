import { Component, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { date, empty, inArray, isArray, isObject, isString, reindex, strtoupper } from '@self-config/utils/auxiliary';
import { ApiService } from 'src/app/services/api.service';
import { BaseService } from '@self-config/services/base.service';
import { DynamicObjectType } from '@self-config/types';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';
// import { AccessCodeSentComponent } from '../../modals/access-code-sent/access-code-sent.component';

@Component({
  selector: 'app-verify-email',
  templateUrl: './verify-email.component.html',
  styleUrls: ['./verify-email.component.css'],
})
export class VerifyEmailComponent implements OnInit {
  emailControl = new FormControl('', [Validators.required, Validators.email]);
  user!: string;
  
  $body_background_type: string = 'image';
  $body_background_color: string = '';
  $body_background_image: string = '';
  $body_background_uploaded_image_height: number = 0;
  $body_background_uploaded_image_width: number = 0;
  $header_1_display: string = '';
  selected_template_page: string = '';
  $content_styles: DynamicObjectType = {};
  $general_content_styles: DynamicObjectType = {};
  $general_template_data: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $current_template_data: DynamicObjectType = {};
  form_title: SafeHtml = ''
  form_email: SafeHtml = ''
  $accent_color_1: string = '';
  $accent_color_2: string = '';
  $primary_color: string = '';
  $secondary_color: string = '';
  $headline_font: string = '';
  $button_font: string = '';
  $body_font: string = '';
  $body_styles: string = '';
  $current_event: DynamicObjectType = {};
  $site_pages_reindexed: any;

  constructor(
    private eventEmitterService: EventEmitterService,
    private sessionService: SessionService,
    private router: Router,
    private route: ActivatedRoute,
    private apiService: ApiService,
    private baseService: BaseService,
    private sessionStore: SessionService
  ) {
  }

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
    this.route.queryParams.subscribe(async params => {
      const params_email = !empty(params['email']) ? params['email'] : '';
      const params_survey_id = !empty(params['survey_id']) ? params['survey_id'] : (!empty(params['survey']) ? params['survey'] : '');
      if (!empty(params_survey_id)) {
        await this.sessionStore.setItem('survey_id', params_survey_id);
        this.router.navigate(['.'], { relativeTo: this.route });
      }
      const emailFromUrl = !empty(params_email) ? decodeURIComponent(params_email) : '';
      if (emailFromUrl) {
        this.emailControl.setValue(emailFromUrl);
      }
    })
  }

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.$current_template_data = await this.baseService.selectedPageTemplateData();
    this.$current_event = await this.baseService.currentEvent();
    this.selected_template_page = await this.baseService.selectedTemplatePage();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.$current_template_data) ? this.$current_template_data : {});
    this.$general_template_design_settings = !empty(this.$current_template_data) && !empty(this.$current_template_data['general']) ? this.$current_template_data['general'] : {};

    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.$primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.$secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.$accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.$headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.$button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_styles'])) {
        this.$body_styles = currentTemplateGlobalStyles['body_styles'];
      }
    }
    
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background_type'])) {
      this.$body_background_type = this.$current_template_data['body_style']['background_type'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.$current_template_data['header_1_style']['background_type'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.$general_template_data['header_1_style']['background_type'];
    }
    
    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['content_styles'])) {
      this.$content_styles = this.$current_template_data['content_styles'];
    }
    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['content_styles'])) {
      this.$general_content_styles = this.$general_template_data['content_styles'];
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background-color'])) {
      this.$body_background_color = this.$current_template_data['body_style']['background-color'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-color'])) {
      this.$body_background_color = this.$current_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-color'])) {
      this.$body_background_color = this.$general_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$accent_color_1)) {
      this.$body_background_color = this.$accent_color_1;
    }

    if (!empty(this.$current_template_data) && !empty(this.$current_template_data['body_style']) && !empty(this.$current_template_data['body_style']['background-image'])) {
      this.$body_background_image = this.$current_template_data['body_style']['background-image'];
    } else if (!empty(this.$current_template_data) && !empty(this.$current_template_data['header_1_style']) && !empty(this.$current_template_data['header_1_style']['background-image'])) {
      this.$body_background_image = this.$current_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-image'])) {
      this.$body_background_image = this.$general_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_design_settings['header_1']) && !empty(this.$general_template_design_settings['header_1']['background_image'])) {
      this.$body_background_image = this.$general_template_design_settings['header_1']['background_image'];
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['body_style']) &&
      !empty (this.$current_template_data['body_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$current_template_data['body_style']['uploaded_image_height'];
    } else if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$current_template_data['header_1_style']['uploaded_image_height'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$general_template_data['header_1_style']['uploaded_image_height'];
    }

    if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['body_style']) &&
      !empty (this.$current_template_data['body_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$current_template_data['body_style']['uploaded_image_width'];
    } else if (
      !empty(this.$current_template_data) &&
      !empty(this.$current_template_data['header_1_style']) &&
      !empty (this.$current_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$current_template_data['header_1_style']['uploaded_image_width'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$general_template_data['header_1_style']['uploaded_image_width'];
    }
    
    this.$body_styles = !empty(this.$header_1_display) ? `display: ${this.$header_1_display}` : "";
    if (!empty(this.$body_background_type)) {
      if (this.$body_background_type === 'solid-color' && !empty(this.$body_background_color)) {
        this.$body_styles = `background: ${this.$body_background_color}`
      } else if (this.$body_background_type === 'image' && !empty(this.$body_background_image)) {
        this.$body_styles = `background: url(${this.$body_background_image}); background-repeat: no-repeat; background-size: 100%; ${!empty(this.$body_background_color) ? 'background-color: ' + this.$body_background_color + ';' : ''}`;
      }
    }

    this.$site_pages_reindexed = !empty($current_client_event_template) && !empty($current_client_event_template['site_pages']) && isArray($current_client_event_template['site_pages']) ? reindex($current_client_event_template['site_pages'], 'slug') : {};

    if ((!empty(this.$current_template_data) && !empty(this.$current_template_data['form_title']))) {
      this.form_title = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['form_title']);
    }
    if ((!empty(this.$current_template_data) && !empty(this.$current_template_data['email']))) {
      this.form_email = this.baseService.replaceUrlAndTransformHtml(this.$current_template_data['email']);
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

  async onSubmit(): Promise<void> {
    if (this.emailControl.valid) {
      const survey_id = await this.sessionStore.getItem('survey_id');
      const params = {
        email: this.emailControl.value!,
        survey_id: survey_id
      };
      this.apiService.survey_login(params).subscribe({
        next: async ({data}) => {
          const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
          const main_attendee_id = !empty(data) && !empty(data.attendee_id) ? data.attendee_id : '';
          
          if (!empty(main_attendee_id)) {
            const newSessionUser = {
              ...authSessionUser,
              main_attendee_id
            };
            this.sessionService.setUser(newSessionUser);
            this.router.navigate(['/surveys']);
          } else {
            this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: {
                  error: 'We could not complete your login at the moment. Please try again'
                }
              }
            })
          }
        },
        error: ({error}) => {
          this.eventEmitterService.emit({
            name: "display-errors",
            value: { errors: error }
          });
        }
      });
    } else {
      this.emailControl.markAsDirty();
      this.emailControl.updateValueAndValidity();
    }
  }

  protected readonly empty = empty
  protected readonly isString = isString
  protected readonly is_array = isArray
  protected readonly isObject = isObject
  protected readonly in_array = inArray
  protected readonly custom_date = date
  protected readonly strtoupper = strtoupper
}

