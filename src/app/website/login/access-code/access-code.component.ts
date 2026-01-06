import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute, Router } from '@angular/router';

import { AccessCodeSentComponent } from '../../modals/access-code-sent/access-code-sent.component';
import {empty, trim, isString, isObject, inArray, urlencode, isArray, strtolower} from '@self-config/utils/auxiliary';
import { BaseService } from '@self-config/services/base.service';
import { CurrentEventType, CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { ApiService } from 'src/app/services/api.service';
import {LayoutService} from "../../../services/layout.service";
import { AuthService } from '@self-config/services/auth.service';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';

@Component({
  selector: 'app-access-code',
  templateUrl: './access-code.component.html',
  styleUrls: ['./access-code.component.css'],
})
export class AccessCodeComponent {
  accessCodeForm: FormGroup = new FormGroup({});
  currentEvent: any;
  closeResult = '';

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  general_template_data: DynamicObjectType = {};


  $body_background_type: string = 'image';
  $body_background_color: string = '';
  $body_background_image: string = '';
  $header_1_display: string = '';
  selected_template_page: string = ''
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
  $body_background_uploaded_image_height: number = 0;
  $body_background_uploaded_image_width: number = 0;
  $button_font: string = '';
  $headline_font: string = '';
  $body_font: string = '';
  $login_button_styles: SafeStyle = '';
  administrator_email: string = "";
  form_title_text: SafeHtml = "";
  login_button: SafeHtml = "";
  required_text: SafeHtml = "";
  contact_us_text: SafeHtml = "";
  returnUrl: string = '';
  default_login_text_container_styles: DynamicObjectType = {};
  default_input_field_styles: DynamicObjectType = {};
  default_field_label_styles: DynamicObjectType = {};
  default_resend_code_text_container_styles: DynamicObjectType = {};
  default_required_text_wrapper_styles: DynamicObjectType = {};
  default_contact_us_text_container_styles: DynamicObjectType = {};
 

  @ViewChild('default_login_submit_button') default_login_submit_button!: ElementRef;

  login_form_title_group_content_type = 'text';
  login_form_title_content_switch_image: SafeHtml = '';
  login_form_title_content_switch_video: SafeUrl = '';

  contact_help_group_content_type = 'video';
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
    private apiService: ApiService,
    private appPagesAccessService: AppPagesAccessService,
    private layoutService: LayoutService,
  ) {
    this.accessCodeForm = this.formBuilder.group({
      access_code: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      rsvp_no_action: ['']
    });
  }

  async ngOnInit(): Promise<void> {
    this.currentEvent = await this.sessionService.getItem('global_event_data');
    await this.buildTemplateData();

    this.route.queryParams.subscribe(params => {
      const emailFromUrl = !empty(params['email']) ? decodeURIComponent(params['email']) : '';
      const rsvpNoActionFromUrl = !empty(params['rsvp_no_action']) ? params['rsvp_no_action'] : '';
      this.returnUrl = !empty(params['returnUrl']) ? decodeURIComponent(params['returnUrl']) : '';
      if (emailFromUrl) {
        this.accessCodeForm.patchValue({
          email: emailFromUrl
        });
      }
      if (rsvpNoActionFromUrl) {
        this.accessCodeForm.patchValue({
          rsvp_no_action: rsvpNoActionFromUrl
        });
      }
    });
  }

  async buildTemplateData() {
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
        this.default_resend_code_text_container_styles['color'] = this.$primary_color;
        this.default_required_text_wrapper_styles['color'] = this.$primary_color;
        this.default_contact_us_text_container_styles['color'] = this.$primary_color;
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.$secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }

      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.$accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }

      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.$button_font = currentTemplateGlobalStyles['button_font'];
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
          this.default_resend_code_text_container_styles['font-family'] = this.$body_font;
          this.default_required_text_wrapper_styles['font-family'] = this.$body_font;
          this.default_contact_us_text_container_styles['font-family'] = this.$body_font;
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

    this.$body_styles = !empty(this.$header_1_display) ? `display: ${this.$header_1_display}` : "";
    if (!empty(this.$body_background_type)) {
      if (this.$body_background_type === 'solid-color' && !empty(this.$body_background_color)) {
        this.$body_styles = `background: ${this.$body_background_color}`
      } else if (this.$body_background_type === 'image' && !empty(this.$body_background_image)) {
        this.$body_styles = `background: url(${this.$body_background_image}); background-repeat: no-repeat; background-size: 100%; ${!empty(this.$body_background_color) ? 'background-color: ' + this.$body_background_color + ';' : ''}`;
      }
    }

    if (!empty(this.current_event)) {
      this.administrator_email = this.current_event['administrator_email'] || "";
    }

    if (!empty(this.selected_page_template_data)) {
      this.general_template_data = this.selected_page_template_data['general'] || {};
      if (!empty(this.selected_page_template_data['form_title_text'])) {
        this.form_title_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['form_title_text']));
      }
      if (!empty(this.selected_page_template_data['login_button'])) {
        this.login_button = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['login_button']));
      }
      if (!empty(this.selected_page_template_data['required_text'])) {
        this.required_text = this.baseService.replaceUrlAndTransformHtml(trim(this.selected_page_template_data['required_text']));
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


      if (!empty(this.selected_page_template_data['content_styles']) && !empty(this.selected_page_template_data['content_styles']['login_button'])) {
        if (
          empty(this.use_default_fonts) &&
          !empty(this.$button_font) &&
          empty(this.selected_page_template_data['content_styles']['login_button']['font-family'])
        ) {
          this.selected_page_template_data['content_styles']['login_button']['font-family'] = this.$button_font;
        }
        this.$login_button_styles = this.createObjectStyles(this.selected_page_template_data['content_styles']['login_button']); 
      } 
      else {
        // Fallback styles
        this.$login_button_styles = '';
        if (!empty(this.$secondary_color)) {
          this.$login_button_styles += `color: ${this.$secondary_color};`;
        }
        if (!empty(this.$accent_color_2)) {
          this.$login_button_styles += `background: ${this.$accent_color_2}; border: 1px solid ${this.$accent_color_2};`;  
        }
        if (empty(this.use_default_fonts) && !empty(this.$button_font)) {
          this.$login_button_styles += `font-family: ${this.$button_font};`;
        } 
      }

      if (!empty(this.selected_page_template_data['last_updated'])) {
        this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
      }
    } 
  }

  async onSubmit(): Promise<void> {
    if (this.accessCodeForm.valid) {
      const formData = this.accessCodeForm.value;

      const params = {
        email: formData.email,
        access_code: formData.access_code,
      };
      this.authService.verify_code(params).subscribe({
        next: async (response) => {
          if (
            response
            && !empty(response)
            && !empty(response.success)
            && !empty(response.data)
          ) {
            const response_data: DynamicObjectType = response.data;
            let logged_in_attendee_id: string = "";
            let token: string = "";
            let refreshToken: string = "";

            if (
              !empty(response_data['data'])
              && !empty(response_data['data'].attendeeId)
            ) {
              logged_in_attendee_id = response_data['data'].attendeeId
            } else if (!empty(response_data['attendeeId'])) {
              logged_in_attendee_id = response_data['attendeeId'];
            }
            if (
              !empty(response_data['data'])
              && !empty(response_data['data'].token)
            ) {
              token = response_data['data'].token
            } else if (!empty(response_data['token'])) {
              token = response_data['token'];
            }
            if (
              !empty(response_data['data'])
              && !empty(response_data['data'].refreshToken)
            ) {
              refreshToken = response_data['data'].refreshToken
            } else if (!empty(response_data['refreshToken'])) {
              refreshToken = response_data['refreshToken'];
            }
            
            const authSessionUser: any = await this.sessionService.getUser();
            if (!empty(logged_in_attendee_id)) {
              let newSessionUser: DynamicObjectType = {
                logged_in_attendee_id,
                token,
                refreshToken,
              };

              if (
                this.current_event
                && this.current_event.attendee_authentication_types
                && isArray(this.current_event.attendee_authentication_types)
                && inArray('none', this.current_event.attendee_authentication_types)
              ) {
                newSessionUser = {
                  ...newSessionUser,
                  main_attendee_id: newSessionUser['logged_in_attendee_id'],
                };
              }

              if (!empty(authSessionUser) && isObject(authSessionUser)) {
                newSessionUser = {
                  ...authSessionUser,
                  ...newSessionUser
                };
              }

              await this.sessionService.setUser(newSessionUser);

              this.layoutService.updateHasAuthUserLoggedIn(true);
            }

            let navigationExtras: string = ''
            if (!empty(formData.email) && !empty(formData.rsvp_no_action)) {
              navigationExtras = this.baseService.serializeParams({ email: urlencode(formData.email), perform_rsvp_no_action: formData.rsvp_no_action });
            }

            let redirect_url = '/';

            if (
              this.current_event
              && this.current_event.attendee_authentication_types
              && isArray(this.current_event.attendee_authentication_types)
              && inArray('none', this.current_event.attendee_authentication_types)
            ) {
              redirect_url = this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information;
            }

            if (!empty(navigationExtras)) {
              redirect_url = `/?${navigationExtras ? navigationExtras : ''}`;
            } else if (!empty(this.returnUrl)) {
              redirect_url = this.returnUrl;
            }
            this.baseService.window.location.href = redirect_url;
            
          } else {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: {
                  error: 'We could not complete your login at the moment. Please try again'
                }
              }
            });
          }
        },
        error: ({error}) => {
          if (error && error.errors && isObject(error.errors)) {
            return this.eventEmitterService.emit({
              name: "display-errors",
              value: { errors: error.errors }
            })
          } else {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: {
                  error: 'We could not complete your login at the moment. Please try again'
                }
              }
            });
          }
        }
      });
    } else {
      this.missingField(this.accessCodeForm);
    }
  }

  get formControls() {
    return this.accessCodeForm.controls;
  }

  onResendAccessCode(): void {
    const formData = this.accessCodeForm.value;
    if (!empty(formData) && !empty(formData.email)) {
      this.authService.request_code({email: formData.email}).subscribe({
        next: ({data}) => {
          if (data && isObject(data) && data['success_message']) {
            this.eventEmitterService.emit({
              name: "display-success",
              value: {
                ...data,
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
      this.router.navigate(['/login'])
    }
  }

  missingField(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      if (control instanceof FormGroup) {
        this.missingField(control);
      } else {
        control.markAsTouched();
      }
    });
  }

  triggerAccessCodeModal() {
    if (this.accessCodeForm.valid) {
      this.modalService
        .open(AccessCodeSentComponent)
        .result.then((result) => { });
    }
  }

  loginCodeButtonClick(event: MouseEvent) {
    const clickedElement = event.target as HTMLElement;
    if (clickedElement.classList.contains('sso_login_btn')) {
      // if (this.default_login_submit_button && this.default_login_submit_button.nativeElement) {
      //   this.default_login_submit_button.nativeElement.click();
      // }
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
          } else if (prop === "background") {
            itemStyles += `border-color: ${contentStyles[prop]}; background: ${contentStyles[prop]};`;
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
