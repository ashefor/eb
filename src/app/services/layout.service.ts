import { Injectable, Inject, PLATFORM_ID, Renderer2, RendererFactory2 } from '@angular/core';
import { empty, inArray, isArray, isString, strtolower } from '@self-config/utils/auxiliary';
import { NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject, catchError, from, map, of } from 'rxjs';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { BaseService } from '@self-config/services/base.service';
import { CurrentClientEventTemplateType, CurrentEventType} from "@self-config/types";
import { AuthService } from '@self-config/services/auth.service';
import {AppPagesAccessService} from "@self-config/services/app-pages-access.service";


@Injectable({
  providedIn: 'root'
})
export class LayoutService {
  login_pages: string[] = [];
  other_non_auth_pages: string[] = [];
  registration_pages: string[] = [];
  showNavBar$ = new BehaviorSubject(false);
  showFooter$ = new BehaviorSubject(false);
  hasAuthUserLoggedIn$ = new BehaviorSubject(false);
  enabledRegisterNowButton$ = new BehaviorSubject(false);
  private renderer: Renderer2;

  constructor(
    private authService: AuthService,
    private router: Router,
    private baseService: BaseService,
    private rendererFactory: RendererFactory2,
    private appPagesAccessService: AppPagesAccessService,
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.renderer = this.rendererFactory.createRenderer(null, null);

    this.login_pages = [
      '/login',
      '/login_access_code',
      '/login/sso',
      '/login/other',
      '/login/request_access_code',
      '/login/verify_access_code',
    ];

    this.other_non_auth_pages = [
      '/agenda/print',
      '/e-ticket'
    ]

    this.registration_pages = [
      '/registration',
      '/registration/personal_information',
      '/registration/travel',
      '/registration/guest',
      '/registration/hotel',
      '/registration/activities',
    ];
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        if (isPlatformBrowser(this.platformId)) {
          window.scrollTo(0, 0);
        }
        this.getNavBarDisplay();
      }
    });
  }

  async getAuthButtons(): Promise<{
    show_login_button: boolean,
    show_register_now_button: boolean
  }> {
    let show_login_button: boolean = false;
    let show_register_now_button: boolean = false;
    let authentication_enabled: boolean = false;

    try {
      const [
        current_event,
        registrationClosed,
        isLoggedIn,
        currentPageUrl
      ] = await Promise.all([
        this.baseService.currentEvent(),
        this.appPagesAccessService.isRegistrationClosed(),
        this.authService.isLoggedIn(),
        this.baseService.currentPageUrl()
      ]);
  
      if (!empty(current_event)) {
        if (
          !empty(current_event['attendee_authentication_types'])
          && isArray(current_event['attendee_authentication_types'])
        ) {
          if (!inArray('none', current_event['attendee_authentication_types'])) {
            authentication_enabled = true;
          }
          if (
            !empty(currentPageUrl)
            && inArray(currentPageUrl, this.login_pages)
          ) {
            show_login_button = false;
          } else {
            show_login_button = true;
          }
          
          if (inArray('none', current_event['attendee_authentication_types']) && !this.appPagesAccessService.hasRegistrationEnabled) {
            show_login_button = false;
          }
        }
  
        if (
          this.appPagesAccessService.hasRegistrationEnabled
        ) {
          if (
            !empty(currentPageUrl)
            && (
              inArray(currentPageUrl, this.registration_pages)
              || inArray(currentPageUrl, this.login_pages)
            )
          ) {
            show_register_now_button = false;
            this.updateEnabledRegisterNowButton(false);
          } else {
            show_register_now_button = true;
            this.updateEnabledRegisterNowButton(true);
            if (
              authentication_enabled
              && !isLoggedIn
            ) {
              show_register_now_button = true;
              this.updateEnabledRegisterNowButton(true);
            }
          }
        }
  
        if (registrationClosed) {
          show_register_now_button = false;
          this.updateEnabledRegisterNowButton(false);
        }
      }
    } catch (err) {
      console.error('Error occurred getting auth buttons', err);
    }

    return {
      show_login_button,
      show_register_now_button
    };
  }

  get showNavbar() {
    return this.showNavBar$.asObservable();
  }

  get hasAuthUserLoggedIn() {
    return this.hasAuthUserLoggedIn$.asObservable();
  }

  public async loadAnalytics(): Promise<void> {
    try {
      const current_event = await this.baseService.currentEvent();
      if (
        !empty(current_event)
        && !empty(current_event['google_analytics_id'])
        && isPlatformBrowser(this.platformId)
      ) {
        const google_analytics_id = current_event['google_analytics_id'];
        const script = this.renderer.createElement('script');
        script.src = `https://www.googletagmanager.com/gtag/js?id=${google_analytics_id}`;
        script.async = true;
        this.renderer.appendChild(this.document.head, script);
  
        const inlineScript = this.renderer.createElement('script');
        inlineScript.innerHTML = `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${google_analytics_id}');
        `;
        this.renderer.appendChild(this.document.head, inlineScript);
      }
    } catch (err) {
      console.error('An error occurred loading analytics:', err);
    }
  }

  updateHasAuthUserLoggedIn(boolValue: boolean): void {
    this.hasAuthUserLoggedIn$.next(boolValue);
  }


  async getNavBarDisplay() {
    const currentPageUrl: string = await this.baseService.currentPageUrl();
    let current_page = currentPageUrl;
    if (!empty(currentPageUrl)) {
      current_page = currentPageUrl.split('?')[0];
    }
    if (
      !empty(current_page)
      && (inArray(current_page, this.other_non_auth_pages))
    ) {
      return this.showNavBar$.next(false);
    }
    return this.showNavBar$.next(true);
  }

  async getFooterDisplay() {
    const currentPageUrl: string = await this.baseService.currentPageUrl();
    let current_page = currentPageUrl;
    current_page = currentPageUrl.split('?')[0];
    if (
      !empty(current_page)
      && (inArray(current_page, this.other_non_auth_pages))
    ) {
      return this.showNavBar$.next(false);
    }
    return this.showNavBar$.next(true);
  }

  get showFooter() {
    return this.showNavBar$.asObservable();
  }

  async useDefaultFonts(): Promise<boolean> {
    const currentClientEventTemplate = await this.baseService.currentClientEventTemplate();
    let useDefaultFonts = true;
    useDefaultFonts = (!empty(currentClientEventTemplate)
      && !empty(currentClientEventTemplate['use_default_fonts'])
      && strtolower(currentClientEventTemplate['use_default_fonts']) === 'yes');
    return useDefaultFonts;
  }

  updateEnabledRegisterNowButton(value: boolean) {
    this.enabledRegisterNowButton$.next(value);
  }

  get enabledRegisterNowButton() {
    return this.enabledRegisterNowButton$.asObservable();
  }
}
