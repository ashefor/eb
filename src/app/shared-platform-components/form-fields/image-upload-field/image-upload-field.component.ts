import { Component, Input, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import {
  AttendeeType,
  CurrentEventType,
  CurrentTemplateGlobalStylesType,
  DynamicObjectType,
  FormFieldType
} from "@self-config/types";
import { FormGroup } from "@angular/forms";
import {
  empty, floatval,
  htmlentities,
  inArray, intval,
  isArray,
  isBoolean,
  isNumber,
  isObject,
  isString,
  strtolower,
  strtoupper,
  trim, underscore
} from '@self-config/utils/auxiliary';
import { Select2Data } from "ng-select2-component";
import { SafeHtml } from "@angular/platform-browser";

import { CropperComponent } from "angular-cropperjs";

import { faUndo, faRedo } from '@fortawesome/free-solid-svg-icons';
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';

@Component({
  selector: 'app-image-upload-field',
  templateUrl: './image-upload-field.component.html',
  styleUrls: ['./image-upload-field.component.css'],
  encapsulation: ViewEncapsulation.Emulated
})
export class ImageUploadFieldComponent implements OnInit {

  @Input('formFieldData') formField: FormFieldType = {} as FormFieldType;
  @Input() attendeeFormGroupRef: any = FormGroup;
  @Input() currentIndex: string = "";
  @Input() attendeeData: AttendeeType = {} as AttendeeType;
  @Input() hasAttendeeTypeField: boolean = false;

  @ViewChild('angularCropper') public angularCropper: CropperComponent = {} as CropperComponent;

  selected_page_template_data: DynamicObjectType = {};
  current_event: CurrentEventType = {} as CurrentEventType;
  currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;

  dropdownData: Select2Data = [];
  dropdownSelectedValue: string = "";

  contentLabelStyles: string = "";

  selectLabelStyles: string = "";

  contentHeadshotButtonStyles: string = "";

  headShotLabelHtml: SafeHtml = "";

  croppedImage: any = '';
  rotationScale = 0;
  zoomScale = 0;

  imageUrl = "";
  cropperConfig = {};

  faUndo = faUndo;
  faRedo = faRedo;

  inputRangePrevValue = 0;
  headshotImageSize: {
    width: number,
    height: number
  } = { width: 640, height: 640 }

  selectedImageType = 'image/png';

  enableImageSliderZoomInput = false;

  constructor(
    private baseService: BaseService,
    private eventEmitterService: EventEmitterService,
  ) { }

  async ngOnInit(): Promise<void> {

    await this.buildTemplateData();
    this.cropperConfig = {
      aspectRatio: 1,
      initialAspectRatio: 1,
      dragMode: 'move',
      background: false,
      movable: true,
      rotatable: true,
      scalable: true,
      zoomable: true,
      zoomOnTouch: true,
      zoomOnWheel: true,
      wheelZoomRatio: 0.01,
      guides: false,
      autoCrop: true,
      viewMode: 3,
      highlight: false,
      checkImageOrigin: true,
      checkCrossOrigin: true,
      cropBoxResizable: false,
      toggleDragModeOnDblclick: false,
      minContainerWidth: this.headshotImageSize.width,
      minContainerHeight: this.headshotImageSize.height,
      minCanvasWidth: this.headshotImageSize.width,
      minCanvasHeight: this.headshotImageSize.height,
      autoCropArea: 1,
      ready: this.handleCrop,
      crop: this.handleCrop,
    };

    this.eventEmitterService.on("crop-images", (imageFieldData: DynamicObjectType) => {
      this.handleCrop();
    });

  }

  handleCrop = () => {
    if (this.angularCropper && !empty(this.angularCropper.cropper)) {
      this.angularCropper.loadError = false;
      const croppedImageCanvas = this.angularCropper.cropper.getCroppedCanvas({
        width: this.headshotImageSize.width,
        maxWidth: this.headshotImageSize.width,
        height: this.headshotImageSize.height,
        maxHeight: this.headshotImageSize.height
      });
      this.croppedImage = croppedImageCanvas.toDataURL(this.selectedImageType, 1.0);
      this.updateImageFormField();
      // croppedImageCanvas.toBlob((blob) => {
      //   if (blob) {
      //     this.croppedImage = URL.createObjectURL(blob)
      //   }
      //   this.updateImageFormField();
      // })

    }

  }

  handleCropperInputSlider(event: any) {
    if (event && event.target && event.target.value) {
      const currentVal = floatval(event.target.value);
      if (currentVal > this.inputRangePrevValue) {
        this.zoomIn();
      } else if (currentVal < this.inputRangePrevValue) {
        this.zoomOut();
      }
      this.inputRangePrevValue = currentVal;
    }

  }

  async buildTemplateData() {
    this.selected_page_template_data = await this.baseService.selectedPageTemplateData();
    this.currentTemplateGlobalStyles = await this.baseService.currentTemplateGlobalStyles();
    this.current_event = await this.baseService.currentEvent();

    if ((!empty(this.formField['option_list_items']) && isArray(this.formField['option_list_items']))) {
      this.formField['option_list_items'].forEach((optionItem: string) => {
        if (isString(optionItem)) {
          this.dropdownData.push({
            label: !empty(trim(optionItem)) ? optionItem : ((isBoolean(this.formField['is_teams_field']) && this.formField['is_teams_field']) ? 'Choose an option' : 'Choose an option'),
            value: (isBoolean(this.formField['is_age_group_field']) && this.formField['is_age_group_field']) ? (trim(strtolower(optionItem)) === 'no' ? 'Adult' : (trim(strtolower(optionItem)) === 'yes' ? 'Child' : optionItem)) : optionItem,
          });

          if (
            !empty(this.formField['machine_name'])
          ) {
            if (
              (
                !empty(this.attendeeData)
                && !empty(this.attendeeData[this.formField['machine_name']])
              )
              &&
              (
                (
                  isArray(this.attendeeData[this.formField['machine_name']])
                  && inArray(optionItem, this.attendeeData[this.formField['machine_name']])
                )
                ||
                (
                  (isString(this.attendeeData[this.formField['machine_name']]) || isNumber(this.attendeeData[this.formField['machine_name']]))
                  && (this.attendeeData[this.formField['machine_name']] === optionItem)
                )
              )
            ) {
              this.dropdownSelectedValue = optionItem;
            } else if (
              !(
                !empty(this.attendeeData)
                && !empty(this.attendeeData[this.formField['machine_name']])
              )
              && (
                !empty(this.formField['default_value'])
                && this.formField['default_value'] === optionItem
              )) {
              this.dropdownSelectedValue = optionItem;
            }
          }
        }
      });
    }

    if (
      !empty(this.selected_page_template_data)
    ) {

      const selectLabelAllowedStyles = ['font-family', 'font-size', 'font-weight', 'font-style', 'text-align', 'text-decoration'];

      if (
        isObject(this.selected_page_template_data['content_styles'])
        && !empty(this.selected_page_template_data['content_styles'])
      ) {

        if (
          isObject(this.selected_page_template_data['content_styles']['label'])
          && !empty(this.selected_page_template_data['content_styles']['label'])
        ) {
          let labelStyles = "";
          const labelContentStyles = this.selected_page_template_data['content_styles']['label'];
          Object.keys(labelContentStyles).forEach((prop) => {
            if (!empty(prop) && !empty(labelContentStyles[prop]) && isString(labelContentStyles[prop])) {
              if (prop === "border") {
                labelStyles += `border-color: ${labelContentStyles[prop]};`;
              } else {
                labelStyles += `${prop}: ${labelContentStyles[prop]};`;
              }

              if (inArray(prop, selectLabelAllowedStyles)) {
                this.selectLabelStyles += `${prop}: ${labelContentStyles[prop]};`;
              }
            }
          })
          if (!empty(labelStyles)) {
            this.contentLabelStyles = labelStyles;
          }
        }

        if (
          isObject(this.selected_page_template_data['content_styles']['head_shot_button'])
          && !empty(this.selected_page_template_data['content_styles']['head_shot_button'])
        ) {
          let headshotButtonStyles = "";
          const headshotContentStyles = this.selected_page_template_data['content_styles']['head_shot_button'];
          Object.keys(headshotContentStyles).forEach((prop) => {
            if (!empty(prop) && !empty(headshotContentStyles[prop]) && isString(headshotContentStyles[prop])) {
              if (prop === "border") {
                headshotButtonStyles += `border-color: ${headshotContentStyles[prop]};`;
              } else {
                headshotButtonStyles += `${prop}: ${headshotContentStyles[prop]};`;
              }
            }
          })
          if (!empty(headshotButtonStyles)) {
            this.contentHeadshotButtonStyles = headshotButtonStyles;
          }
        }
      }

      if (
        isString(this.selected_page_template_data['head_shot_label_html'])
        && !empty(trim(this.selected_page_template_data['head_shot_label_html']))
      ) {
        this.headShotLabelHtml = this.baseService.bypassSecurityTrustHtml(trim(this.selected_page_template_data['head_shot_label_html']))
      }

    }

    if(
      !empty(this.attendeeData)
      && !empty(this.formField)
      && !empty(this.formField.machine_name)
      && !empty(this.attendeeData[this.formField.machine_name])
      && isString(this.attendeeData[this.formField.machine_name])
    ){
      this.imageUrl = trim(String(this.attendeeData[this.formField.machine_name]));
    }

  }

  fileChangeEvent(event: any): void {
    const files = event.target.files;
    let error = "";
    const selectedFile = (!empty(files) && !empty(files[0])) ? files[0] : null;

    if (!empty(selectedFile)) {

      const selectedImageUrl = URL.createObjectURL(selectedFile);
      if (empty(selectedImageUrl)) {
        error = "No valid image selected. Please select a headshot not more than 20mb to upload"
      } else if (selectedFile.type.indexOf('image') === -1) {
        error = "No valid image selected. Please select a headshot not more than 20mb to upload"
      } else if (!empty(selectedFile.size) && selectedFile.size > (20 * 1000 * 1000)) {
        error = 'Your image is too big, please select an image that is 20mb or less';
      }

      if (empty(error)) {
        this.imageUrl = selectedImageUrl;
        if (!empty(selectedFile.type)) {
          this.selectedImageType = selectedFile.type;
        }
      }

    }

    if (!empty(error)) {
      this.eventEmitterService.emit({
        name: "display-errors",
        value: { errors: { headshot: error }, metaData: {}, originalModalRef: null, activeModal: null }
      })
    }

  }

  rotateLeft() {
    if (this.rotationScale > (-360)) {
      if (this.rotationScale > 0) {
        this.rotationScale = 0;
      }
      this.rotationScale -= 1
      if (this.angularCropper && !empty(this.angularCropper.cropper)) {
        this.angularCropper.cropper.rotate(this.rotationScale);
      }
    }
  }

  rotateRight() {
    if (this.rotationScale < 360) {
      if (this.rotationScale < 0) {
        this.rotationScale = 0;
      }
      this.rotationScale += 1
      if (this.angularCropper && !empty(this.angularCropper.cropper)) {
        this.angularCropper.cropper.rotate(this.rotationScale);
      }
    }

  }

  zoomOut() {
    if (this.zoomScale > 0) {
      this.zoomScale = 0;
    }
    this.zoomScale -= .01;
    if (this.angularCropper && !empty(this.angularCropper.cropper)) {
      this.angularCropper.cropper.zoom(this.zoomScale);
    }
  }

  zoomIn() {
    if (this.zoomScale < 0) {
      this.zoomScale = 0;
    }
    this.zoomScale += .01;
    if (this.angularCropper && !empty(this.angularCropper.cropper)) {
      this.angularCropper.cropper.zoom(this.zoomScale);
    }
  }

  updateImageFormField() {
    if (
      this.attendeeFormGroupRef
      && !empty(this.attendeeFormGroupRef)
      && !empty(this.formField['machine_name'])
      && !empty(this.formField['machine_name'] + '_uploaded_image')
    ) {
      const imageFormFieldControl = this.attendeeFormGroupRef.get(this.formField['machine_name'] + '_uploaded_image');
      if (
        imageFormFieldControl
      ) {
        imageFormFieldControl.setValue(this.croppedImage);
      }
    }

  }

  protected readonly empty = empty;
  protected readonly inArray = inArray;
  protected readonly strtoupper = strtoupper;
  protected readonly isObject = isObject;
  protected readonly isBoolean = isBoolean;
  protected readonly htmlentities = htmlentities;
  protected readonly isArray = isArray;
  protected readonly isString = isString;
  protected readonly isNumber = isNumber;
  protected readonly trim = trim;
  protected readonly strtolower = strtolower;
  protected readonly underscore = underscore;
}
