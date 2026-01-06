import { NgModule } from '@angular/core';

import { HiddenInputFieldComponent } from '../form-fields/hidden-input-field/hidden-input-field.component';
import { ImageUploadFieldComponent } from '../form-fields/image-upload-field/image-upload-field.component';
import { MultiLineTextInputFieldComponent } from '../form-fields/multi-line-text-input-field/multi-line-text-input-field.component';
import { RadioCheckboxFieldComponent } from '../form-fields/radio-checkbox-field/radio-checkbox-field.component';
import { SelectDropdownFieldComponent } from '../form-fields/select-dropdown-field/select-dropdown-field.component';
import { TextInputFieldComponent } from '../form-fields/text-input-field/text-input-field.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { Select2Module } from 'ng-select2-component';
import { FormFieldItemComponent } from './form-field-item.component';
import { MatSliderModule } from '@angular/material/slider';
import { AngularCropperjsModule } from 'angular-cropperjs';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import { GlobalStylesModule } from 'src/app/shared/directives/global-styles/global-styles.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    Select2Module,
    MatCheckboxModule,
    AngularCropperjsModule,
    MatSliderModule,
    FontAwesomeModule,
    MatRadioModule,
    NgbTooltip,
    GlobalStylesModule,
  ],
  exports: [FormFieldItemComponent],
  declarations: [
    FormFieldItemComponent,
    TextInputFieldComponent,
    SelectDropdownFieldComponent,
    HiddenInputFieldComponent,
    RadioCheckboxFieldComponent,
    MultiLineTextInputFieldComponent,
    ImageUploadFieldComponent,
  ],
  providers: [],
})
export class FormFieldsModule { }
