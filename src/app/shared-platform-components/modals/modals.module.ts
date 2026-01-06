import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivitiesUpdateModalComponent } from './activities-update-modal/activities-update-modal.component';
import { AlreadySignedWaiverModalComponent } from './already-signed-waiver-modal/already-signed-waiver-modal.component';
import { ContactUsModalComponent } from './contact-us-modal/contact-us-modal.component';
import { RegistrationConfirmedModalComponent } from './registration-confirmed-modal/registration-confirmed-modal.component';
import { RegistrationSavedModalComponent } from './registration-saved-modal/registration-saved-modal.component';
import { RegistrationUpdatedModalComponent } from './registration-updated-modal/registration-updated-modal.component';
import { SubmitWaiverResponseModalComponent } from './submit-waiver-response-modal/submit-waiver-response-modal.component';
import { SuccessModalComponent } from './success-modal/success-modal.component';
import { SurveySubmittedModalComponent } from './survey-submitted-modal/survey-submitted-modal.component';
import { UnableToAttendModalComponent } from './unable-to-attend-modal/unable-to-attend-modal.component';
import { ViewSpeakerBioModalComponent } from './view-speaker-bio-modal/view-speaker-bio-modal.component';
import { WaiverSubmittedModalComponent } from './waiver-submitted-modal/waiver-submitted-modal.component';
import { ReactiveFormsModule } from '@angular/forms';
import { TimeSlotPreviewModalComponent } from './time-slot-preview-modal/time-slot-preview-modal.component';
import { GlobalStylesModule } from 'src/app/shared/directives/global-styles/global-styles.module';
import { NgbAccordionModule } from "@ng-bootstrap/ng-bootstrap";
import { NextPageConfirmationModalComponent } from './next-page-confirmation-modal/next-page-confirmation-modal.component';



@NgModule({
  declarations: [
    ViewSpeakerBioModalComponent,
    SuccessModalComponent,
    UnableToAttendModalComponent,
    SubmitWaiverResponseModalComponent,
    WaiverSubmittedModalComponent,
    SurveySubmittedModalComponent,
    ContactUsModalComponent,
    RegistrationSavedModalComponent,
    RegistrationUpdatedModalComponent,
    RegistrationConfirmedModalComponent,
    ActivitiesUpdateModalComponent,
    AlreadySignedWaiverModalComponent,
    TimeSlotPreviewModalComponent,
    NextPageConfirmationModalComponent
  ],
  imports: [
    CommonModule,
    GlobalStylesModule,
    ReactiveFormsModule,
    NgbAccordionModule
],
  exports: [
    ViewSpeakerBioModalComponent,
    SuccessModalComponent,
    UnableToAttendModalComponent,
    SubmitWaiverResponseModalComponent,
    WaiverSubmittedModalComponent,
    SurveySubmittedModalComponent,
    ContactUsModalComponent,
    RegistrationSavedModalComponent,
    RegistrationUpdatedModalComponent,
    RegistrationConfirmedModalComponent,
    ActivitiesUpdateModalComponent,
    AlreadySignedWaiverModalComponent
  ]
})
export class ModalsModule { }
