import { Component, OnInit, TemplateRef, ViewEncapsulation } from "@angular/core";

import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import {empty, isBoolean, isObject, isString, trim} from "@self-config/utils/auxiliary";
import {DynamicObjectType, EmittedErrorDataType, GuestErrorMetadataType} from "@self-config/types";
import { SafeHtml, SafeStyle } from "@angular/platform-browser";
import { LayoutService } from "../../../services/layout.service";
import { BaseService } from "@self-config/services/base.service";
import { HttpRequestService } from "@self-config/services/http.request.service";

@Component(
  {
    selector: 'app-error-modal',
    templateUrl: './error-modal.component.html',
    styleUrls: ['./error-modal.component.css']
  }
)

export class ErrorModalComponent implements OnInit {
  errors: SafeHtml[] = [];
  errorData: EmittedErrorDataType = {} as EmittedErrorDataType;
  metaData: DynamicObjectType = {} as DynamicObjectType;
  originalModalRef: any = null;
  data: DynamicObjectType = {};
  modal_popups: DynamicObjectType = {};
  primary_color: string = '';
  headline_font: string = '';
  secondary_color: string = '';
  accent_color_2: string = '';
  neutral_color_1: string = '';
  body_font: string = '';
  button_font: string = '';
  use_default_fonts: boolean = true;

  constructor(
    public activeModal: NgbActiveModal,
    public httpRequestService: HttpRequestService,
    public baseService: BaseService,
    private layoutService: LayoutService
  ) { }

  async ngOnInit() {
    await this.buildTemplateData();
    this.buildErrors();
  }

  buildErrors() {
    const { errors, metaData, originalModalRef } = this.errorData;
    if (
      errors
      && !empty(errors)
      && isObject(errors)
      && Object.keys(errors).length > 0
    ) {

      if (
        metaData
        && isObject(metaData)
        && !empty(metaData)
      ) {
        this.metaData = metaData;
      }
      if (originalModalRef) {
        this.originalModalRef = originalModalRef;
      }
      const guestMetadata = this.metaData as GuestErrorMetadataType;

      this.buildErrorItems(errors);
    }
  }
  buildErrorItems(errors: DynamicObjectType){
    if (
      errors
      && !empty(errors)
      && isObject(errors)
      && Object.keys(errors).length > 0
    ) {

      Object.keys(errors).forEach((key: string) => {
        if (
          errors[key]
          && isString(errors[key])
          && !empty(trim(errors[key]))
        ) {
          this.errors.push(this.baseService.replaceUrlAndTransformHtml(trim(errors[key])));
        } else if (
          errors[key]
          && !empty(errors[key])
          && isObject(errors[key])
        ) {
          const objectErrors = errors[key];
          this.errors.push(this.baseService.replaceUrlAndTransformHtml(`<p class="error-sub-title">${key}</p>`));
          this.buildErrorItems(objectErrors)
        }

      })
    }

  }

  closeModal() {
    const result = {
      ...((isObject(this.metaData) && !empty(this.metaData)) ? this.metaData : {}),
      originalModalRef: this.originalModalRef,
    }
    this.activeModal.close(result);

  }

  async buildTemplateData() {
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
      if (!empty(currentTemplateGlobalStyles['button_font'])) {
        this.button_font = currentTemplateGlobalStyles['button_font'];
      }
      if (!empty(currentTemplateGlobalStyles['body_font'])) {
        this.body_font = currentTemplateGlobalStyles['body_font'];
      }
      if (!empty(currentTemplateGlobalStyles['secondary_color'])) {
        this.secondary_color = currentTemplateGlobalStyles['secondary_color'];
      }
      if (!empty(currentTemplateGlobalStyles['accent_color_2'])) {
        this.accent_color_2 = currentTemplateGlobalStyles['accent_color_2'];
      }
      if (!empty(currentTemplateGlobalStyles['neutral_color_1'])) {
        this.neutral_color_1 = currentTemplateGlobalStyles['neutral_color_1'];
      }
    }

    this.use_default_fonts = await this.layoutService.useDefaultFonts();
  }

  createObjectStyles(contentStyles: { [x: string]: any; }): SafeStyle {
    let itemStyles = '';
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
  }

  protected readonly empty = empty;
  protected readonly isString = isString;
  protected readonly trim = trim;
}
