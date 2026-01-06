import { Component, OnDestroy, OnInit } from '@angular/core';
import { SafeHtml, SafeStyle } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Subject } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import { SessionService } from '@self-config/services/session.service';
import { LayoutService } from '../../../services/layout.service';
import {AttendeeType, CurrentEventType, DynamicObjectType} from '@self-config/types';
import { count, empty, inArray, isObject, isString, trim } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-next-page-confirmation-modal',
  templateUrl: './next-page-confirmation-modal.component.html',
  styleUrls: ['./next-page-confirmation-modal.component.css']
})
export class NextPageConfirmationModalComponent implements OnInit {
 primary_color: string = '';
  headline_font: string = '';
  secondary_color: string = '#ffffff';
  accent_color_2: string = '';
  button_font: string = '';
  body_font: string = '';
  unique_hash: string = '';
  attendee: string = '';
  current_event: CurrentEventType = {} as CurrentEventType;
  use_default_fonts: boolean = true;
  modal_popups: DynamicObjectType = {};
   constructor(
    public activeModal: NgbActiveModal,
    private baseService: BaseService,
    private layoutService: LayoutService,
    private sessionService: SessionService
  ) {
    const processEnv = this.sessionService.processEnv;
   }

   async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
   }

    async buildTemplateData() {
    this.current_event = await this.baseService.currentEvent();
    const currentEventTemplateData = await this.baseService.currentClientEventTemplate();
    const currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    const design_templates = (!empty(currentEventTemplateData) && !empty(currentEventTemplateData.design_templates)) ? currentEventTemplateData.design_templates : {};
    this.modal_popups = (!empty(design_templates) && !empty(design_templates['modal_popups'])) ? design_templates['modal_popups'] : {};
  

    if (!empty(currentTemplateGlobalStyles)) {
      if (!empty(currentTemplateGlobalStyles['primary_color'])) {
        this.primary_color = currentTemplateGlobalStyles['primary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['headline_font'])) {
        this.headline_font = currentTemplateGlobalStyles['headline_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.body_font = currentTemplateGlobalStyles['body_font'];
      }
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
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
  
  dismiss(action: string){
    const result = {
      action
    }
    this.activeModal.close(result);
  }

  protected readonly empty = empty
  protected readonly inArray = inArray
}
