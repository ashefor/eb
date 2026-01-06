import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';

import { AccessCodeSentComponent } from '../../modals/access-code-sent/access-code-sent.component';
import {empty, inArray, isArray, isObject, isString, strtolower, trim, urlencode} from '@self-config/utils/auxiliary';
import { DynamicObjectType, CurrentEventType, CurrentTemplateGlobalStylesType } from '@self-config/types';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { AuthService } from '@self-config/services/auth.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';
import { LayoutService } from 'src/app/services/layout.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  loginSsoForm!: FormGroup;
  currentEvent: any;
  navigationExtras: NavigationExtras = {};
  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  general_template_data: DynamicObjectType = {};


  $body_background_type: string = 'image';
  $body_background_color: string = '';
  $body_background_image: string = '';
  $body_background_uploaded_image_height: number = 0;
  $body_background_uploaded_image_width: number = 0;
  $header_1_display: string = '';
  selected_template_page: string = '';
  $content_styles: DynamicObjectType = {};
  $content_mobile_styles: DynamicObjectType = {};
  $general_content_styles: DynamicObjectType = {};
  $general_template_data: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $accent_color_1: string = '';
  $accent_color_2: string = '';
  $primary_color: string = '';
  $secondary_color: string = '';
  $body_styles: string = '';
  $button_font: string = '';
  $headline_font: string = '';
  $body_font: string = '';

  administrator_email: string = "";
  form_title_text: SafeHtml = "";
  request_access_button_html: SafeHtml = "";
  or_text: SafeHtml = "";
  two_factor_auth_text: SafeHtml = "";
  contact_us_text: SafeHtml = "";
  access_code_login_enabled: boolean = true;
  sso_login_enabled: boolean = true;
  returnUrl: string = '';
  default_login_text_container_styles: DynamicObjectType = {};
  default_input_field_styles: DynamicObjectType = {};
  default_field_label_styles: DynamicObjectType = {};
  default_request_access_button_styles: DynamicObjectType = {};
  default_second_login_option_button_styles: DynamicObjectType = {};
  default_login_label_or_wrapper_styles: DynamicObjectType = {};
  default_two_factor_auth_text_styles: DynamicObjectType = {};
  default_contact_us_text_styles: DynamicObjectType = {};


  @ViewChild('default_access_code_button') default_access_code_button!: ElementRef;


  login_form_title_group_content_type: string = 'text';
  login_form_title_content_switch_image: SafeHtml = '';
  login_form_title_content_switch_video: SafeUrl = '';

  contact_help_group_content_type = 'image';
  contact_help_content_switch_image: SafeHtml = '';
  contact_help_content_switch_video: SafeUrl = '';
  use_default_fonts: boolean = true;
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(
    private formBuilder: FormBuilder,
    private modalService: NgbModal,
    private authService: AuthService,
    private sessionService: SessionService,
    private router: Router,
    private route: ActivatedRoute,
    private baseService: BaseService,
    private eventEmitterService: EventEmitterService,
    private layoutService: LayoutService
  ) {}

  async ngOnInit(): Promise<void> {
    this.loginSsoForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      rsvp_no_action: ['']
    });

    await this.buildTemplateData();

    this.route.queryParams.subscribe(params => {
      const emailFromUrl = !empty(params['email']) ? decodeURIComponent(params['email']) : '';
      const rsvpNoActionFromUrl = !empty(params['rsvp_no_action']) ? params['rsvp_no_action'] : '';
      this.returnUrl = !empty(params['returnUrl']) ? decodeURIComponent(params['returnUrl']) : '';
      if (emailFromUrl) {
        this.loginSsoForm.patchValue({
          email: emailFromUrl
        });
      }
      if (rsvpNoActionFromUrl) {
        this.loginSsoForm.patchValue({
          rsvp_no_action: rsvpNoActionFromUrl
        });
      }
    });
  }

  async buildTemplateData() {
    this.currentEvent = await this.sessionService.getItem('global_event_data');
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.current_event = await this.baseService.currentEvent();
    this.selected_template_page = await this.baseService.selectedTemplatePage();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.selected_page_template_data) ? this.selected_page_template_data : {});
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};
    this.use_default_fonts = await this.layoutService.useDefaultFonts();
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;

    if (!empty(currentTemplateGlobalStyles)) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.$primary_color = currentTemplateGlobalStyles['primary_color'];
        this.default_login_text_container_styles['color'] = this.$primary_color;
        this.default_input_field_styles['color'] = this.$primary_color;
        this.default_input_field_styles['border'] = this.$primary_color;
        this.default_field_label_styles['color'] = this.$primary_color;
        this.default_login_label_or_wrapper_styles['color'] = this.$primary_color;
        this.default_two_factor_auth_text_styles['color'] = this.$primary_color;
        this.default_contact_us_text_styles['color'] = this.$primary_color;
        this.default_second_login_option_button_styles['background'] = this.$primary_color;
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.$secondary_color = currentTemplateGlobalStyles['secondary_color'];
        this.default_second_login_option_button_styles['color'] = this.$secondary_color;
        this.default_request_access_button_styles['color'] = this.$secondary_color;
      }

      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.$accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
        this.default_request_access_button_styles['background'] = this.$accent_color_2;
      }

      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.$button_font = currentTemplateGlobalStyles['button_font'];
        if (empty(this.use_default_fonts)) {
          this.default_request_access_button_styles['font-family'] = this.$button_font;
          this.default_second_login_option_button_styles['font-family'] = this.$button_font;
        }
      }

      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.$headline_font = currentTemplateGlobalStyles['headline_font'];
        if (empty(this.use_default_fonts)) {
          this.default_login_text_container_styles['font-family'] = this.$headline_font;
        }
      }

      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.$body_font = currentTemplateGlobalStyles['body_font'];
        if (empty(this.use_default_fonts)) {
          this.default_input_field_styles['font-family'] = this.$body_font;
          this.default_field_label_styles['font-family'] = this.$body_font;
          this.default_login_label_or_wrapper_styles['font-family'] = this.$body_font;
          this.default_two_factor_auth_text_styles['font-family'] = this.$body_font;
          this.default_contact_us_text_styles['font-family'] = this.$body_font;
        }
      }
    }
    
    if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['body_style']) && !empty(this.selected_page_template_data['body_style']['background_type'])) {
      this.$body_background_type = this.selected_page_template_data['body_style']['background_type'];
    } else if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['header_1_style']) && !empty(this.selected_page_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.selected_page_template_data['header_1_style']['background_type'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background_type'])) {
      this.$body_background_type = this.$general_template_data['header_1_style']['background_type'];
    }
    
    if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['content_styles'])) {
      this.$content_styles = this.selected_page_template_data['content_styles'];
    }

    if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['content_mobile_styles'])) {
      this.$content_mobile_styles = this.selected_page_template_data['content_mobile_styles'];
    }

    if (!empty(this.$general_template_data) && !empty(this.$general_template_data['content_styles'])) {
      this.$general_content_styles = this.$general_template_data['content_styles'];
    }

    if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['body_style']) && !empty(this.selected_page_template_data['body_style']['background-color'])) {
      this.$body_background_color = this.selected_page_template_data['body_style']['background-color'];
    } else if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['header_1_style']) && !empty(this.selected_page_template_data['header_1_style']['background-color'])) {
      this.$body_background_color = this.selected_page_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-color'])) {
      this.$body_background_color = this.$general_template_data['header_1_style']['background-color'];
    } else if (!empty(this.$accent_color_1)) {
      this.$body_background_color = this.$accent_color_1;
    }

    if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['body_style']) && !empty(this.selected_page_template_data['body_style']['background-image'])) {
      this.$body_background_image = this.selected_page_template_data['body_style']['background-image'];
    } else if (!empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['header_1_style']) && !empty(this.selected_page_template_data['header_1_style']['background-image'])) {
      this.$body_background_image = this.selected_page_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_data) && !empty(this.$general_template_data['header_1_style']) && !empty(this.$general_template_data['header_1_style']['background-image'])) {
      this.$body_background_image = this.$general_template_data['header_1_style']['background-image'];
    } else if (!empty(this.$general_template_design_settings['header_1']) && !empty(this.$general_template_design_settings['header_1']['background_image'])) {
      this.$body_background_image = this.$general_template_design_settings['header_1']['background_image'];
    }

    if (
      !empty(this.selected_page_template_data) &&
      !empty(this.selected_page_template_data['body_style']) &&
      !empty (this.selected_page_template_data['body_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.selected_page_template_data['body_style']['uploaded_image_height'];
    } else if (
      !empty(this.selected_page_template_data) &&
      !empty(this.selected_page_template_data['header_1_style']) &&
      !empty (this.selected_page_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.selected_page_template_data['header_1_style']['uploaded_image_height'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_height'])
    ) {
      this.$body_background_uploaded_image_height = this.$general_template_data['header_1_style']['uploaded_image_height'];
    }

    if (
      !empty(this.selected_page_template_data) &&
      !empty(this.selected_page_template_data['body_style']) &&
      !empty (this.selected_page_template_data['body_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.selected_page_template_data['body_style']['uploaded_image_width'];
    } else if (
      !empty(this.selected_page_template_data) &&
      !empty(this.selected_page_template_data['header_1_style']) &&
      !empty (this.selected_page_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.selected_page_template_data['header_1_style']['uploaded_image_width'];
    } else if (
      !empty(this.$general_template_data) &&
      !empty(this.$general_template_data['header_1_style']) &&
      !empty (this.$general_template_data['header_1_style']['uploaded_image_width'])
    ) {
      this.$body_background_uploaded_image_width = this.$general_template_data['header_1_style']['uploaded_image_width'];
    }

    this.$body_styles = !empty(this.$header_1_display) ? `display: ${this.$header_1_display};` : "";
    if (!empty(this.$body_background_type)) {
      if (this.$body_background_type === 'solid-color' && !empty(this.$body_background_color)) {
        this.$body_styles = `background: ${this.$body_background_color}`
      } else if (this.$body_background_type === 'image' && !empty(this.$body_background_image)) {
        this.$body_styles = `background: url(${this.$body_background_image}); background-repeat: no-repeat; background-size: 100%; ${!empty(this.$body_background_color) ? 'background-color: ' + this.$body_background_color + ';' : ''}`;
      }
    }

    if (!empty(this.current_event)) {
      this.administrator_email = this.current_event['administrator_email'] || "";
      if (!empty(this.current_event['attendee_authentication_types'])) {
        if (isArray(this.current_event['attendee_authentication_types'])) {
          if (inArray('sso', this.current_event['attendee_authentication_types'])) {
            this.sso_login_enabled = true;
          } else {
            this.sso_login_enabled = false;
          }
        } else {
          this.sso_login_enabled = false;
        }

        if (isArray(this.current_event['attendee_authentication_types'])) {
          if (
            inArray('access code', this.current_event['attendee_authentication_types'])
            || inArray('none', this.current_event['attendee_authentication_types'])
            
          ) {
            this.access_code_login_enabled = true;
          } else {
            this.access_code_login_enabled = false;
          }
        } else {
          this.access_code_login_enabled = false;
        }
      }
    }

    if (!empty(this.selected_page_template_data)) {
      this.general_template_data = this.selected_page_template_data['general'] || {};
      if (!empty(this.selected_page_template_data['form_title_text'])) {
        this.form_title_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['form_title_text']));
      }
      if (!empty(this.selected_page_template_data['request_access_button_html'])) {
        this.request_access_button_html = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['request_access_button_html']));
      }
      if (!empty(this.selected_page_template_data['or_text'])) {
        this.or_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['or_text']));
      }
      if (!empty(this.selected_page_template_data['two_factor_auth_text'])) {
        this.two_factor_auth_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['two_factor_auth_text']));
      }
      if (!empty(this.selected_page_template_data['contact_us_text'])) {
        this.contact_us_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['contact_us_text']));
      }

      //form title content switching start
      if (!empty(this.selected_page_template_data['login_form_title_media_group_type'])) {
        this.login_form_title_group_content_type = this.selected_page_template_data['login_form_title_media_group_type'];
      }

      if (!empty(this.selected_page_template_data['login_form_title_content_switch_image'])) {
        this.login_form_title_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['login_form_title_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['login_form_title_content_switch_video'])) {
        this.login_form_title_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['login_form_title_content_switch_video']);
      }
      //form title content switching end

      //contact help content switching start
      if (!empty(this.selected_page_template_data['contact_help_media_group_type'])) {
        this.contact_help_group_content_type = this.selected_page_template_data['contact_help_media_group_type'];
      }

      if (!empty(this.selected_page_template_data['contact_help_content_switch_image'])) {
        this.contact_help_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['contact_help_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['contact_help_content_switch_video'])) {
        this.contact_help_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['contact_help_content_switch_video']);
      }
      //contact help content switching end

      if (!empty(this.selected_page_template_data['last_updated'])) {
        this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      }
    }

    const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
    if (!empty(authSessionUser)) {
      if (isObject(authSessionUser)) {
        const newSessionUser = {
          ...authSessionUser,
          main_attendee_id: '',
          logged_in_attendee_id: '',
          token: '',
          refreshToken: '',
        };
        await this.sessionService.setUser(newSessionUser);
      }
    }
  }

  onSubmit(): void {
    if (this.loginSsoForm.valid) {
      const formData = this.loginSsoForm.value;

      const params = {
        email: formData.email,
      };

      this.authService.request_code(params).subscribe({
        next: ({data}) => {
          let navigationExtras: string = ''
          if (!empty(formData.email) && !empty(formData.rsvp_no_action)) {
            navigationExtras = this.baseService.serializeParams({ email: urlencode(formData.email), rsvp_no_action: formData.rsvp_no_action });
          } else if (!empty(formData.email)) {
            navigationExtras = this.baseService.serializeParams({ email: urlencode(formData.email) });
          }
          
          const redirect_url = `/login/verify_access_code?${navigationExtras ? navigationExtras : ''}`;
          if (data && isObject(data) && data['success_message']) {
            this.eventEmitterService.emit({
              name: "display-success",
              value: {
                ...data,
                redirectUrl: this.returnUrl && !empty(this.returnUrl) && isString(this.returnUrl) ? `${redirect_url}&returnUrl=${urlencode(this.returnUrl)}`: redirect_url
              }
            })
          }
        },
        error: ({error}) => {
          if (error && error.errors && isObject(error.errors)) {
            this.eventEmitterService.emit({
              name: "display-errors",
              value: { errors: error.errors }
            })
          }
        }
      }
      
        
      );
    } else {
      Object.values(this.formControls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      })
    }
  }

  get formControls() {
    return this.loginSsoForm.controls;
  }

  triggerAccessCodeModal() {
    if (!this.loginSsoForm.get('email')?.valid) {
      this.modalService
        .open(AccessCodeSentComponent, {
          modalDialogClass: 'custom-modal',
        })
        .result.then((result) => {});
    }
  }

  ssoLogin() {
    try {
      const params = {};
      this.authService.sso_login(params).subscribe({
        next: ({data}) => {
          if (
            data
            && !empty(data)
            && !empty(data.redirect_url)
          ) {
            const redirectUrl = data.redirect_url;
            return window.location.href = redirectUrl;
          } else {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: {
                  error: 'We could not complete your sso login at the moment. Please try again'
                }
              }
            });
          }
        },
        error: ({error}) => {
          if (error && error.errors && isObject(error.errors)) {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: { errors: error.errors }
            })
          } else {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: {
                  error: 'We could not complete your sso login at the moment. Please try again'
                }
              }
            });
          }
        }
      });
    } catch (e) {
      return this.eventEmitterService.emit({
        name: 'display-errors',
        value: {
          errors: {
            error: 'We could not complete your sso login at the moment. Please try again'
          }
        }
      });
    }
  }

  accessCodeButtonClick(event: MouseEvent) {
    const clickedElement = event.target as HTMLElement;
    if (clickedElement.classList.contains('sso_login_btn')) {
      this.onSubmit();
    }
  }
  
  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = 'outline:none;';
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

  protected readonly empty = empty;
  protected readonly strtolower = strtolower;
}
