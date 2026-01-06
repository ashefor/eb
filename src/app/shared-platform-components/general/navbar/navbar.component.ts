import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { SafeStyle } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { LayoutService } from '../../../services/layout.service';
import { DynamicObjectType, NavItem, CurrentEventType, CurrentTemplateGlobalStylesType } from '@self-config/types';
import { empty, isArray, isObject, isString } from '@self-config/utils/auxiliary';
import { BaseService } from '@self-config/services/base.service';
import { EventData } from '@self-config/services/event.class';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { AuthService } from '@self-config/services/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class NavbarComponent implements OnInit {
  showMobileMenus = false;
  isLoggedIn = false;
  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  general_template_data: DynamicObjectType = {};
  show_register_now_button: boolean = false;
  show_login_button: boolean = false;
  @Input() navItems: NavItem[] = [];
  @Input() subNavItems: NavItem[] = [];
  registrationClosed: boolean = false;
  primary_color: string = '';
  secondary_color: string = '';
  accent_color_1: string = '';
  accent_color_2: string = '';
  neutral_color_1: string = '';
  neutral_color_2: string = '';
  headline_font: string = '';
  button_font: string = '';
  body_font: string = '';
  navbar_styles: DynamicObjectType = {};
  navbar_styles_display: DynamicObjectType = {};
  dropdown_menu_styles: DynamicObjectType = {};
  navbar_register_button_styles: DynamicObjectType = {};
  navbar_login_button_styles: DynamicObjectType = {};
  nav_login_button_container_styles: DynamicObjectType = {};
  nav_register_button_container_styles: DynamicObjectType = {};
  activeClass = `background: red !important`;
  enabledRegisterNowButton$?: Observable<boolean>;
  lastedUpdatedGlobalStyling: number = 0;
  currentTemplateLastUpdated: number = 0;
  general_content_styles: DynamicObjectType = {};
  use_default_fonts: boolean = true;

  constructor(
    private authService: AuthService,
    private baseService: BaseService,
    private eventEmitterService: EventEmitterService,
    private layoutService: LayoutService,
    private router: Router,
  ) {}

  async ngOnInit(): Promise<void> {
    this.layoutService.hasAuthUserLoggedIn.subscribe({
      next: (hasAuthUserLoggedIn)=>{
        this.isLoggedIn = hasAuthUserLoggedIn;
      },
    })
    await this.buildTemplateData();
    
    this.enabledRegisterNowButton$ = this.layoutService.enabledRegisterNowButton

    this.eventEmitterService.on('store-update-complete', async (value: boolean) => {
        await this.buildTemplateData();
    }
    );

  }

  async buildTemplateData() {
    const isLoggedIn = await this.authService.isLoggedIn();
    if (isLoggedIn) {
      this.layoutService.updateHasAuthUserLoggedIn(true);
    }
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.current_event = await this.baseService.currentEvent();
    const authButtons = await this.layoutService.getAuthButtons();
    this.use_default_fonts = await this.layoutService.useDefaultFonts();

    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.show_register_now_button = authButtons.show_register_now_button;
    this.show_login_button = authButtons.show_login_button;
    this.general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(this.selected_page_template_data) ? this.selected_page_template_data : {});
    // this.registrationClosed = this.appAccessService.isRegistrationClosed as boolean;
    this.lastedUpdatedGlobalStyling = !empty($current_client_event_template) && !empty($current_client_event_template['lasted_updated_global_styling']) ? $current_client_event_template['lasted_updated_global_styling'] : 0;
    const default_navbar_styles: DynamicObjectType = {};
    const default_dropdown_menu_styles: DynamicObjectType = {};
    const default_navbar_register_button_styles: DynamicObjectType = {};
    const default_navbar_login_button_styles: DynamicObjectType = {};
    const currentPageStyles = this.selected_page_template_data['content_styles'] || {};
    if (!empty(this.general_template_data) && !empty(this.general_template_data['last_updated'])) {
      this.currentTemplateLastUpdated = this.general_template_data['last_updated'];
    }

    if (
      currentTemplateGlobalStyles
      && !empty(currentTemplateGlobalStyles)
      && isObject(currentTemplateGlobalStyles)
    ) {
      this.currentTemplateGlobalStyles = currentTemplateGlobalStyles;
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
        default_navbar_styles['color'] = this.primary_color;
        default_dropdown_menu_styles['background'] = this.primary_color;
        default_navbar_login_button_styles['border'] = this.primary_color;
        default_navbar_login_button_styles['color'] = this.primary_color;
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
        default_navbar_styles['background'] = this.secondary_color;
        default_dropdown_menu_styles['color'] = this.secondary_color;
        default_navbar_register_button_styles['color'] = this.secondary_color;
        default_navbar_login_button_styles['background'] = this.secondary_color;
      } 
      if (!empty(currentTemplateGlobalStyles['navbar_background_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['navbar_background_color'];
        default_navbar_styles['background'] = this.secondary_color;
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_1'])) {
        this.accent_color_1 = currentTemplateGlobalStyles['accent_color_1'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
        default_navbar_register_button_styles['background'] = this.accent_color_2;
        default_navbar_register_button_styles['border'] = this.accent_color_2;
      }
      if (!empty(currentTemplateGlobalStyles['neutral_color_1'])) {
        this.neutral_color_1 = currentTemplateGlobalStyles['neutral_color_1'];
      }
      if (!empty(currentTemplateGlobalStyles['neutral_color_2'])) {
        this.neutral_color_2 = currentTemplateGlobalStyles['neutral_color_2'];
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
    }

    if (
      !empty(this.selected_page_template_data)
      && !empty(this.selected_page_template_data['general'])
    ) {
      this.general_template_data = this.selected_page_template_data['general'];
    }

    const general_content_styles = !empty(this.general_template_data) && !empty(this.general_template_data['content_styles']) ? this.general_template_data['content_styles'] : {};
    if (
      general_content_styles
      && !empty(general_content_styles)
      && isObject(general_content_styles)
    ) {
      this.general_content_styles = general_content_styles;
      if (!empty(general_content_styles['navbar'])) {
        this.navbar_styles = general_content_styles['navbar'];
      } else if (!empty(default_navbar_styles)) {
        this.navbar_styles = default_navbar_styles;
      }

      if (!empty(currentPageStyles['navbar']) && !empty(currentPageStyles['navbar']['display'])) {
        this.navbar_styles = {...this.navbar_styles, ...this.createObjectStylesGroup(currentPageStyles['navbar'])};
      } else if (!empty(general_content_styles['navbar']) && !empty(general_content_styles['navbar']['display'])) {
        this.navbar_styles = {...this.navbar_styles, ...this.createObjectStylesGroup(general_content_styles['navbar'])};
      }

      if (!empty(general_content_styles['dropdown_menu'])) {
        this.dropdown_menu_styles = general_content_styles['dropdown_menu'];
      } else if (!empty(default_dropdown_menu_styles)) {
        this.dropdown_menu_styles = default_dropdown_menu_styles;
      }

      if (!empty(general_content_styles['navbar_register_button'])) {
        this.navbar_register_button_styles = general_content_styles['navbar_register_button'];
      } else if (!empty(default_navbar_register_button_styles)) {
        this.navbar_register_button_styles = default_navbar_register_button_styles;
      }

      if (!empty(general_content_styles['navbar_login_button'])) {
        this.navbar_login_button_styles = general_content_styles['navbar_login_button']
      } else if (!empty(default_navbar_login_button_styles)) {
        this.navbar_login_button_styles = default_navbar_login_button_styles;
      }

      if (!empty(general_content_styles['nav_login_button_container'])) {
        this.nav_login_button_container_styles = general_content_styles['nav_login_button_container'];
      }

      if (!empty(general_content_styles['nav_register_button_container'])) {
        this.nav_register_button_container_styles = general_content_styles['nav_register_button_container'];
      }
    }
  }

  public handleLogoutButtonClick() {
    this.eventEmitterService.emit(new EventData('logout', null));
  }

  handleLoginButtonClick() {
    return this.router.navigateByUrl('/login');
  }

  navigateToRegisterNow() {
    this.showMobileMenus = false
    this.router.navigateByUrl('/registration/personal_information')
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

  createObjectStylesGroup(contentStyles: { [x: string]: any; }): DynamicObjectType {
    let itemStyles: DynamicObjectType = {};
    if (
      !empty(contentStyles)
      && isObject(contentStyles)
    ) {
      Object.keys(contentStyles).forEach((prop) => {
        if (!empty(prop) && !empty(contentStyles[prop]) && isString(contentStyles[prop])) {
          if (prop === 'border') {
            itemStyles['border-color'] = contentStyles[prop];
            itemStyles['border-style'] = 'solid';
            itemStyles['border-width'] = '1px';
          } else {
            itemStyles[prop] = contentStyles[prop];
          }
        }
      });
      if (!empty(itemStyles) && isObject(itemStyles)) {
        return itemStyles;
      } else {
        return {};
      }
    }

    return {};
  }

  public isActive(base: string): boolean {
    // return this.router.url.includes(`/${base}`);

    const path = base.startsWith('/') ? base : `/${base}`;
    return this.router.isActive(path, {
      paths: 'exact',
      queryParams: 'ignored',
      fragment: 'ignored',
      matrixParams: 'ignored'
    });
  }

  openMenu(element: HTMLElement) {
    if (!element) return
    element?.classList.toggle('open-menu')
  }

  protected readonly empty = empty;
  protected readonly isArray = isArray
}
