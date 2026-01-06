import { DOCUMENT } from '@angular/common';
import { AfterViewInit, Component, Inject, OnInit, Renderer2, ViewChild, ViewEncapsulation } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
import { LayoutService } from '../services/layout.service';
import { ApiService } from '../services/api.service';
import { AuthService } from '@self-config/services/auth.service';
import { ErrorModalComponent } from '../shared-platform-components/modals/error-modal/error-modal.component';
import { SuccessModalComponent } from '../shared-platform-components/modals/success-modal/success-modal.component';
import { ViewSpeakerBioModalComponent } from '../shared-platform-components/modals/view-speaker-bio-modal/view-speaker-bio-modal.component';
import { DynamicObjectType, LoadRouteEmittedEventPayload, EmittedErrorDataType } from '@self-config/types';
import { isObject, isString, trim, isArray, empty } from '@self-config/utils/auxiliary';
import { Router } from '@angular/router';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { OverlaySpinnerService } from '@self-config/services/overlay-spinner.service';
import { SessionService } from '@self-config/services/session.service';
import { NavbarComponent } from '../shared-platform-components/general/navbar/navbar.component';
import { HeaderComponent } from '../shared-platform-components/general/header/header.component';

@Component({
  selector: 'app-mfe-app',
  templateUrl: './mfe-app.component.html',
  styleUrls: ['./mfe-app.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class MfeAppComponent implements OnInit, AfterViewInit {
  @ViewChild(HeaderComponent) headerComponent?: HeaderComponent
  isLoggedIn = false;
  eventEmitterSub?: Subscription;

  hasCurrentEvent: boolean = false;
  pageLoading = true;
  hasPageAccess = false;

  currentClientEventTemplateFonts: Array<DynamicObjectType> = [];
  templateFontsHtml: SafeHtml = '';

  constructor(
    private sessionService: SessionService,
    private eventEmitterService: EventEmitterService,
    private authService: AuthService,
    private baseService: BaseService,
    private appPagesAccessService: AppPagesAccessService,
    private router: Router,
    private modalService: NgbModal,
    private overSpinnerService: OverlaySpinnerService,
    private apiService: ApiService,
    private layoutService: LayoutService,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document
  ) {
    
  }

  async ngOnInit(): Promise<void> {
    this.isLoggedIn = await this.authService.isLoggedIn();
    this.hasCurrentEvent = await this.baseService.hasCurrentEvent();

    // set up global template styles
    // build template fonts
    // load google analytics
    // handle app-wide emitted event notifications

    await Promise.all([
      this.appPagesAccessService.setupTemplateGlobalStyles(),
      this.buildTemplateFonts(),
      this.updateCSSVariables(),
      this.checkTemplateAccess(),
      this.layoutService.loadAnalytics(),
      this.listenAppWideEmittedEventNotifications(),
    ]);
  }

  ngAfterViewInit(): void {}

  async updateCSSVariables(): Promise<void> {
    const $current_client_event_template = await this.baseService.currentClientEventTemplate();
    const selected_page_template_data = await this.baseService.selectedPageTemplateData();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const general_template_data = !empty($current_client_event_template) && !empty($current_client_event_template['design_templates']['general']) ? $current_client_event_template['design_templates']['general'] : (!empty(selected_page_template_data) ? selected_page_template_data : {});
    const root = this.baseService.document.querySelector(':root');
    let primary_color = '';
    let secondary_color = '';
    let accent_color = '';
    let accent_color_1 = '';
    let accent_color_2 = '';
    let neutral_color_1 = '';
    let neutral_color_2 = '';
    let headline_font = '';
    let button_font = '';
    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_1'])) {
        accent_color_1 = currentTemplateGlobalStyles['accent_color_1'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color'])) {
        accent_color = currentTemplateGlobalStyles['accent_color'];
      }
      if (!empty(currentTemplateGlobalStyles['neutral_color_1'])) {
        neutral_color_1 = currentTemplateGlobalStyles['neutral_color_1'];
      }
      if (!empty(currentTemplateGlobalStyles['neutral_color_2'])) {
        neutral_color_2 = currentTemplateGlobalStyles['neutral_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        button_font = currentTemplateGlobalStyles['button_font'];
      }
      
    }

    const activeClassStyles = (!empty(general_template_data) && !empty(general_template_data['content_styles']) && !empty(general_template_data['content_styles']['active_link'])) ? this.createObjectStylesGroup(general_template_data['content_styles']['active_link']) : {};
    let styles = '';
    if (!empty(activeClassStyles)) {
      styles = this.convertObjToString(activeClassStyles);
    } else {  
      styles = `
        background: ${!empty(secondary_color) ? secondary_color + ' !important' : ''};
        color: ${!empty(primary_color) ? primary_color + ' !important' : ''}
      `
    }
    const styleElement = this.renderer.createElement('style');
    const rootStyles = `
      :root {
        --primary-color: ${!empty(primary_color) ? primary_color : ''};
        --secondary-color: ${!empty(secondary_color) ? secondary_color : ''};
        --accent-color: ${!empty(accent_color) ? accent_color : ''};
        --accent-color-1: ${!empty(accent_color_1) ? accent_color_1 : ''};
        --accent-color-2: ${!empty(accent_color_2) ? accent_color_2 : ''};
        --neutral-color-1: ${!empty(neutral_color_1) ? neutral_color_1 : ''};
        --neutral-color-2: ${!empty(neutral_color_2) ? neutral_color_2 : ''};
        --headline-font: ${!empty(headline_font) ? headline_font : ''};
        --button-font: ${!empty(button_font) ? button_font : ''};
      }
      .active-class {
        ${styles}
      }
      
    `;
    this.renderer.appendChild(styleElement, this.renderer.createText(rootStyles));
    this.renderer.appendChild(this.document.head, styleElement);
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

  onAppActivated() {
    if (this.headerComponent) {
      this.headerComponent.refreshNavbar();
    }
  }

  convertObjToString(obj: DynamicObjectType) {
    return Object.entries(obj).map(([k, v]) => `${k}: ${v}`).join(' !important; ')
  }

  async listenAppWideEmittedEventNotifications(): Promise<void> {
    this.eventEmitterService.on('logout', () => {
      this.authService.logout().then(() => {
        this.layoutService.updateHasAuthUserLoggedIn(false);
      });
    });

    this.eventEmitterService.on('use-interceptor-loader', async (value: boolean) => {
      await this.sessionService.setItem("use-interceptor-loader", String(value));
    });

    this.eventEmitterService.on('use-authorization-header', async (value: boolean) => {
      await this.sessionService.setItem('use-authorization-header', String(value));
    })

    this.eventEmitterService.on(
      'load-app-route',
      async (eventPayload: LoadRouteEmittedEventPayload) => {
        await this.sessionService.setItem(
          'currentPageUrl',
          eventPayload.currentPageUrl
        );
        if (empty(eventPayload.fetchedUrl)) {
          this.fetchEvent();
        }
        //Check if user can view app templates
        await this.checkTemplateAccess();
        await this.updateCSSVariables();

        // fetch attendee data to update existing data if any
        this.apiService.fetchAttendee();

      }
    );

    this.eventEmitterService.on("display-errors", (errorData: EmittedErrorDataType ) => {
      if (errorData && errorData.activeModal) {
        errorData.activeModal.close();
      }

      const modalComponent: NgbModalRef = this.modalService.open(ErrorModalComponent, {
        animation: true,
        centered: false,
        backdrop: 'static',
        keyboard: false,
        modalDialogClass: `modal-dialog custom-modal error-modal-dialog app-modal-dialog-holder ${(errorData && isObject(errorData) && errorData.hasOwnProperty('errors') && isObject(errorData.errors) && Object.keys(errorData.errors).length>=5)? 'has-long-errors' : ''}`
      });
      modalComponent.componentInstance.errorData = errorData;

        //perform some actions after modal is closed
        modalComponent.result
          .then((result) => {
            if (result && result['originalModalRef']) {
              const originalModalRefComponent = this.modalService.open(
                result['originalModalRef'],
                {
                  animation: true,
                  centered: false,
                  backdrop: 'static',
                  keyboard: false,
                  modalDialogClass: 'modal-dialog app-modal-dialog-holder',
                }
              );
              if (
                originalModalRefComponent.componentInstance.hasOwnProperty(
                  'returnedModalRefData'
                )
              ) {
                originalModalRefComponent.componentInstance.returnedModalRefData =
                  result;
              }
            } else if (
              result &&
              isString(result['redirectUrl']) &&
              !empty(trim(result['redirectUrl']))
            ) {
              // this.router.navigate([result['redirectUrl']]);
              window.location.href = result['redirectUrl'];
            }
          })
          .catch((error) => {});
      }
    );

    this.eventEmitterService.on('display-success', (data: any) => {
      const modalComponent: NgbModalRef = this.modalService.open(
        SuccessModalComponent,
        {
          animation: true,
          centered: false,
          backdrop: 'static',
          keyboard: false,
          modalDialogClass: 'modal-dialog custom-modal',
        }
      );
      modalComponent.componentInstance.data = data;

      //perform some actions after modal is closed
      modalComponent.result
        .then((result) => {
          if (
            result &&
            isString(result['redirectUrl']) &&
            !empty(trim(result['redirectUrl']))
          ) {
            // this.router.navigateByUrl(result['redirectUrl']);
              window.location.href = result['redirectUrl'];
          }
        })
        .catch((error) => {});
    });

    this.eventEmitterService.on('read-speaker-bio', (speaker: any) => {
      const modalComponent: NgbModalRef = this.modalService.open(
        ViewSpeakerBioModalComponent,
        {
          animation: true,
          centered: false,
          backdrop: 'static',
          keyboard: false,
          modalDialogClass: 'custom-modal',
        }
      );
      modalComponent.componentInstance.speaker = speaker;
    });
  }

  fetchEvent() {
    let subscription: Subscription
    subscription = this.overSpinnerService.spinner$.subscribe();
    this.baseService.loadInitAppData().subscribe({
      next: async () => {
        subscription.unsubscribe();
        await this.checkTemplateAccess();
      },
      error: (error) => {
        subscription.unsubscribe();
        this.router.navigate(['/coming-soon'], {skipLocationChange: true});
      }
    })
  }

  async checkTemplateAccess(): Promise<void> {
    try {
      this.hasPageAccess = await this.appPagesAccessService.hasAppPageAccess() as boolean;
       this.eventEmitterService.emit({
      name: 'store-update-complete',
      value: true
    });
      if (this.baseService.isBrowserRequest) {
        this.pageLoading = false;
      }
    } catch (err) {
      console.error('Error checking template access', err);
    }
  }

  async buildTemplateFonts(): Promise<void> {
    try {
      const currentClientEventTemplateFonts = await this.baseService.currentClientEventTemplateFonts();
      if (
        currentClientEventTemplateFonts &&
        isArray(currentClientEventTemplateFonts)
      ) {
        this.currentClientEventTemplateFonts = currentClientEventTemplateFonts;
      }
      if (!empty(this.currentClientEventTemplateFonts)) {
        let fontsHtml = `<style>`;
        this.currentClientEventTemplateFonts.forEach((uploadedFont) => {
          if (
            !empty(uploadedFont) &&
            !empty(uploadedFont['name']) &&
            !empty(uploadedFont['links']) &&
            !empty(uploadedFont['links']['woff']) &&
            !empty(uploadedFont['links']['ttf']) &&
            !empty(uploadedFont['links']['svg']) &&
            !empty(uploadedFont['links']['eot'])
          ) {
            fontsHtml += `
             @font-face {
                  font-family: '${uploadedFont['name']}';
                  src: url('${uploadedFont['links']['eot']}');
                  src: url('${uploadedFont['links']['eot']}?#iefix') format('embedded-opentype'),
                  url('${uploadedFont['links']['woff']}') format('woff'),
                  url('${uploadedFont['links']['ttf']}') format('truetype'),
                  url('${uploadedFont['links']['svg']}#${uploadedFont['name']}') format('svg');
                  font-weight: normal;
                  font-style: normal;
              }
            `;
          }
        });
        fontsHtml += `</style>`;
        this.templateFontsHtml = this.baseService.bypassSecurityTrustHtml(fontsHtml);
      }
    } catch (err) {
      console.error('Error building template fonts', err);
    }
  }

  handleLinksClick = (event: MouseEvent, linkElem: HTMLElement) => {
    event.preventDefault();

    let hrefValue = linkElem.getAttribute('href');
    const targetValue = linkElem.getAttribute('target');
    const routerLink = linkElem.getAttribute('routerLink');

    /** if target is not to open in new tab/window and url has no http,
     this means it's a relative route in app. deactivate the default behaviour
     and utilise angular router so page doesn't reload, etc.
     **/
    if (
      !routerLink &&
      (!targetValue || targetValue === '' || targetValue === '_self') &&
      hrefValue &&
      hrefValue.indexOf('http') < 0 &&
      hrefValue.indexOf('javascript') < 0
    ) {
      if (hrefValue && hrefValue.charAt(0) !== '/') {
        hrefValue = `/${hrefValue}`;
      }
      event.preventDefault();
      return this.router.navigate([hrefValue]);
    }
    return false;
  };
}
