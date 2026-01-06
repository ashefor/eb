import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router, ActivatedRoute } from '@angular/router';
import { SafeHtml, SafeStyle, SafeUrl } from '@angular/platform-browser';
import { CurrentEventType, CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { empty, isObject, isString, strtolower, trim, urlencode } from '@self-config/utils/auxiliary';
import { BaseService } from '@self-config/services/base.service';
import { AuthService } from '@self-config/services/auth.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { LayoutService } from 'src/app/services/layout.service';


@Component({
  selector: 'app-guest-waiver-login',
  templateUrl: './guest-waiver-login.component.html',
  styleUrls: ['./guest-waiver-login.component.css']
})
export class GuestWaiverLoginComponent {
  waiverLoginForm!: FormGroup;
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
  $general_content_styles: DynamicObjectType = {};
  $general_template_data: DynamicObjectType = {};
  $general_template_design_settings: DynamicObjectType = {};
  $accent_color_1: string = '';
  $accent_color_2: string = '';
  $primary_color: string = '';
  $secondary_color: string = '';
  $body_font: string = '';
  $button_font: string = '';
  $headline_font: string = '';
  $body_styles: string = '';


  form_title_text: SafeHtml = "";
  login_button: SafeHtml = "";
  required_text: SafeHtml = "";

  required_text_default_styles: DynamicObjectType = {};
  use_default_fonts: boolean = true;


  guest_waiver_login_title_group_content_type = 'text';
  guest_waiver_login_title_content_switch_image: SafeHtml = '';
  guest_waiver_login_title_content_switch_video: SafeUrl = '';

  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;

  constructor(
    private formBuilder: FormBuilder,
    private modalService: NgbModal,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private baseService: BaseService,
    private eventEmitterService: EventEmitterService,
    private layoutService: LayoutService
  ) {
  }


  async ngOnInit(): Promise<void> {
    this.waiverLoginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
    });
    await this.buildTemplateData();

    this.route.queryParams.subscribe(params => {
      const emailFromUrl = !empty(params['email']) ? decodeURIComponent(params['email']) : '';
      if (emailFromUrl) {
        this.waiverLoginForm.patchValue({
          email: emailFromUrl
        });
      }
    });
  }

  onSubmit(): void {
    if (this.waiverLoginForm.get('email')?.valid) {
      const formData = this.waiverLoginForm.value;

      const params = {
        email: formData.email,
        is_waiver: 'Yes'
      };

      this.authService.request_code(params).subscribe({
        next: ({ data }) => {
          let navigationExtras: string = ''
          if (!empty(formData.email)) {
            navigationExtras = this.baseService.serializeParams({ email: urlencode(formData.email) });
          }

          const redirect_url = `/waiver/guest_waiver_login_access_code?${navigationExtras ? navigationExtras : ''}`;

          if (data && isObject(data) && data['success_message']) {
            return this.eventEmitterService.emit({
              name: "display-success",
              value: {
                ...data,
                redirectUrl: redirect_url
              }
            })
          } else {
            return this.router.navigateByUrl(redirect_url);
          }
        },
        error: ({ error }) => {
          if (error && error.errors && isObject(error.errors)) {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: error.errors,
                metaData: {
                  postData: {},
                  errors: error.errors
                },
                originalModalRef: null,
                activeModal: null
              }
            })
          } else {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: {
                  error: 'We could not complete your request at the moment. Please try again'
                }
              }
            });
          }
        }
      });
    } else {
      return this.eventEmitterService.emit({
        name: 'display-errors',
        value: {
          errors: {
            error: 'We could not complete your request at the moment. Please try again'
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

  async buildTemplateData() {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.current_event = await this.baseService.currentEvent();
    this.selected_template_page = await this.baseService.selectedTemplatePage();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.$general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.selected_page_template_data) ? this.selected_page_template_data : {});
    this.$general_template_design_settings = !empty(this.selected_page_template_data) && !empty(this.selected_page_template_data['general']) ? this.selected_page_template_data['general'] : {};

    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;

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

      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.$button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.$headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.$body_font = currentTemplateGlobalStyles['body_font'];
      }
    }
    
    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    if (!empty(this.$primary_color)) {
      this.required_text_default_styles['color'] = this.$primary_color;
    }

    if (empty(this.use_default_fonts) && !empty(this.$body_font)) {
      this.required_text_default_styles['font-family'] = this.$body_font;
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


    if (!empty(this.selected_page_template_data)) {
      this.currentTemplateLastUpdated = this.selected_page_template_data['last_updated'];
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


      // guest waiver login heading content switching start
      if (!empty(this.selected_page_template_data['guest_waiver_login_title_media_group_type'])) {
        this.guest_waiver_login_title_group_content_type = this.selected_page_template_data['guest_waiver_login_title_media_group_type'];
      }

      if (!empty(this.selected_page_template_data['guest_waiver_login_title_content_switch_image'])) {
        this.guest_waiver_login_title_content_switch_image = this.baseService.replaceUrlAndTransformHtml(this.selected_page_template_data['guest_waiver_login_title_content_switch_image']);
      }

      if (!empty(this.selected_page_template_data['guest_waiver_login_title_content_switch_video'])) {
        this.guest_waiver_login_title_content_switch_video = this.baseService.bypassSecurityTrustResourceUrl(this.selected_page_template_data['guest_waiver_login_title_content_switch_video']);
      }
      // guest waiver login heading content switching end
    }
  }

  get formControls() {
    return this.waiverLoginForm.controls;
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
