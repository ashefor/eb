import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { ErrorModalComponent } from './modals/error-modal/error-modal.component';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSliderModule } from '@angular/material/slider';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import { AngularCropperjsModule } from 'angular-cropperjs';
import { Select2Module } from 'ng-select2-component';
import { FormFieldsModule } from './form-field-item/form-field-item.module';
import { OverlaySpinnerComponent } from '@self-config/components/overlay-spinner/overlay-spinner.component';
import { AgendatTemplateTabComponent } from './agendat-template-tab/agendat-template-tab.component';
import { GlobalStylesModule } from '../shared/directives/global-styles/global-styles.module';
import { SwiperModule } from '../shared/directives/swiper/swiper.module';
import { IsSelectedAgendaPipe } from './agendat-template-tab/is-selected-agenda.pipe';



@NgModule({
  declarations: [
    ErrorModalComponent,
    AgendatTemplateTabComponent,
    IsSelectedAgendaPipe
  ],
  imports: [
    CommonModule,
    Select2Module,
    SwiperModule,
    MatCheckboxModule,
    MatRadioModule,
    MatDialogModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    FontAwesomeModule,
    GlobalStylesModule,
    NgbTooltip,
    NgOptimizedImage,
    AngularCropperjsModule,
    MatSliderModule,
    FormFieldsModule,
    OverlaySpinnerComponent,
  ],
  exports: [
    OverlaySpinnerComponent,
    ErrorModalComponent,
    Select2Module,
    MatCheckboxModule,
    MatRadioModule,
    MatDialogModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    FontAwesomeModule,
    NgbTooltip,
    NgOptimizedImage,
    AngularCropperjsModule,
    MatSliderModule,
    FormFieldsModule,
    AgendatTemplateTabComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SharedPlatformComponentsModule { }
