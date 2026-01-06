import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RegistrationRoutingModule } from './registration-routing.module';
import { PersonalInformationComponent } from './personal-information/personal-information.component';
import { FormFieldsModule } from 'src/app/shared-platform-components/form-field-item/form-field-item.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RegistrationComponent } from './registration.component';
import { Select2Module } from 'ng-select2-component';
import { CustomTextInputFieldModule } from 'src/app/shared/components/custom-text-input-field/custom-text-input-field.module';
import { EventDetailsHeadingModule } from 'src/app/shared-platform-components/event-details-heading/event-details-heading.module';
import { CustomSelectFieldModule } from 'src/app/shared/components/custom-select-field/custom-select-field.module';
import { ActivitiesComponent } from './activities/activities.component';
import { ActivitiesDateHeaderComponent } from './activities/activities-date-header/activities-date-header.component';
import { ActivitiesDateCategoryComponent } from './activities/activities-date-category/activities-date-category.component';
import { ActivitiesDayGroupCategoryComponent } from './activities/activities-day-group-category/activities-day-group-category.component';
import { ActivitiesAgendaItemComponent } from './activities/activities-agenda-item/activities-agenda-item.component';
import { TravelComponent } from './travel/travel.component';
import { GuestComponent } from './guest/guest.component';
import { AccordionModule } from 'src/app/shared/components/accordion/accordion.module';
import { HotelComponent } from './hotel/hotel.component';
import { ActivitiesAttendeeFieldItemComponent } from './activities/activities-attendee-field-item/activities-attendee-field-item.component';
import { AddToCalendarComponent } from './add-to-calendar/add-to-calendar.component';
import { GeneralModule } from 'src/app/shared-platform-components/general/general.module';
import { MainAttendeeWaiverComponent } from './main-attendee-waiver/main-attendee-waiver.component';
import { SwiperModule } from 'src/app/shared/directives/swiper/swiper.module';
import { AutoAdjustBackgroundModule } from 'src/app/shared/directives/auto-adjust-background/auto-adjust-background.module';
import { SafeUrlPipe } from '@self-config/utils/pipes/safe-url.pipe';
import { ComponentsLoaderComponent } from 'src/app/shared-platform-components/components-loader/components-loader.component';
import { InlineSpinnerComponent } from '@self-config/components/inline-spinner/inline-spinner.component';
import { GlobalStylesModule } from 'src/app/shared/directives/global-styles/global-styles.module';
import { UseCloudfrontUrlModule } from 'src/app/shared/directives/use-cloudfront-url/use-cloudfront-url.module';
import { AttendeeSelectionComponent } from './attendee-selection/attendee-selection.component';
import { ScheduleReviewComponent } from './schedule-review/schedule-review.component';
import { TimeSlotsComponent } from './time-slots/time-slots.component';
import { TimeSlotAccordionComponent } from './time-slots/time-slot-accordion/time-slot-accordion.component';
import { AttendeeSelectionCardComponent } from './attendee-selection/attendee-selection-card/attendee-selection-card.component';
import { SharedPlatformComponentsModule } from 'src/app/shared-platform-components/shared-platform-components.module';
import { ScrollProgressButtonModule } from 'src/app/shared-platform-components/scroll-progress-button/scroll-progress-button.module';
import { NgbAccordionModule } from "@ng-bootstrap/ng-bootstrap";
import { PrintScheduleReviewComponent } from './print-schedule-review/print-schedule-review.component';
import { AttendeeSelectionCardStylePipe } from './attendee-selection/attendee-selection-card/attendee-selection-style.pipe';
import { ConvertStylesToSelect2VariablesPipe } from './time-slots/time-slot-accordion/convert-styles-to-select2variables.pipe';
import { ObjectStylesPipe } from '@self-config/utils/pipes/object-styles.pipe';
import { IsTimeSlotSelectedPipe } from './time-slots/is-time-slot-selected.pipe';
import { DateFormatterPipe } from './time-slots/time-slot-date-formatter.pipe';


@NgModule({
  declarations: [
    PersonalInformationComponent,
    RegistrationComponent,
    ActivitiesComponent,
    ActivitiesDateHeaderComponent,
    ActivitiesDateCategoryComponent,
    ActivitiesDayGroupCategoryComponent,
    ActivitiesAgendaItemComponent,
    TravelComponent,
    GuestComponent,
    HotelComponent,
    ActivitiesAttendeeFieldItemComponent,
    AddToCalendarComponent,
    MainAttendeeWaiverComponent,
    AttendeeSelectionComponent,
    ScheduleReviewComponent,
    PrintScheduleReviewComponent,
    TimeSlotsComponent,
    TimeSlotAccordionComponent,
    AttendeeSelectionCardComponent,
    AttendeeSelectionCardStylePipe,
    ConvertStylesToSelect2VariablesPipe,
    IsTimeSlotSelectedPipe,
    DateFormatterPipe
  ],
  imports: [
    CommonModule,
    // ReactiveFormsModule,
    SafeUrlPipe,
    ObjectStylesPipe,
    SharedPlatformComponentsModule,
    SwiperModule,
    AccordionModule,
    CustomTextInputFieldModule,
    CustomSelectFieldModule,
    GeneralModule,
    EventDetailsHeadingModule,
    Select2Module,
    FormFieldsModule,
    RegistrationRoutingModule,
    AutoAdjustBackgroundModule,
    ComponentsLoaderComponent,
    InlineSpinnerComponent,
    GlobalStylesModule,
    UseCloudfrontUrlModule,
    ScrollProgressButtonModule,
    NgbAccordionModule
],
  providers: [
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class RegistrationModule { }
