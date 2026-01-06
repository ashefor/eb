import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PublicRoutingModule } from './public-routing.module';
import { AgendaComponent } from './agenda/agenda.component';
import { AttendeesComponent } from './attendees/attendees.component';
import { HomeComponent } from './home/home.component';
import { SpeakersComponent } from './speakers/speakers.component';
import { SurveyComponent } from './survey/survey.component';
import { AccordionModule } from 'src/app/shared/components/accordion/accordion.module';
import { SwiperModule } from 'src/app/shared/directives/swiper/swiper.module';
import { AutoAdjustBackgroundModule } from 'src/app/shared/directives/auto-adjust-background/auto-adjust-background.module';
import { FaqsComponent } from './faqs/faqs.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ComponentsLoaderComponent } from 'src/app/shared-platform-components/components-loader/components-loader.component';
import { EventDetailsHeadingModule } from 'src/app/shared-platform-components/event-details-heading/event-details-heading.module';
import { EventAppComponent } from './event-app/event-app.component';
import { EventHeaderComponent } from './shared/event-header/event-header.component';
import { VerifyEmailComponent } from './survey/verify-email/verify-email.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { WaiverComponent } from './waiver/waiver.component';
import { RsvpNoComponent } from './rsvp-no/rsvp-no.component';
import { ContentComponent } from './content/content.component';
import { SpeakerItemComponent } from '../../shared-platform-components/speaker-item/speaker-item.component';
import { GeneralModule } from 'src/app/shared-platform-components/general/general.module';
import { AnchorScrollModule } from 'src/app/shared/directives/anchor-scroll.module';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { PrintAgendaComponent } from './print-agenda/print-agenda.component';
import { ETicketComponent } from './e-ticket/e-ticket.component';
import { AgendaItemComponent } from './agenda/agenda-item/agenda-item.component';
import { MeetingOverviewDailyItemComponent } from '../../shared-platform-components/meeting-overview-daily-item/meeting-overview-daily-item.component';
import { MeetingOverviewAgendaItemComponent } from 'src/app/shared-platform-components/meeting-overview-agenda-item/meeting-overview-agenda-item.component';
import { PartnersComponent } from './partners/partners.component';
import { PartnersMasterCardComponent } from '../../shared-platform-components/partners-master-card/partners-master-card.component';
import { PartnersCardComponent } from '../../shared-platform-components/partners-card/partners-card.component';
import { AgendaDailyItemComponent } from './agenda/agenda-daily-item/agenda-daily-item.component';
import { SafeUrlPipe } from '@self-config/utils/pipes/safe-url.pipe';
import { InlineSpinnerComponent } from '@self-config/components/inline-spinner/inline-spinner.component';
import { GlobalStylesModule } from 'src/app/shared/directives/global-styles/global-styles.module';
import { MeetingOverviewContainerComponent } from 'src/app/shared-platform-components/meeting-overview-container/meeting-overview-container.component';
import { MeetingOverviewAgendaHeaderComponent } from 'src/app/shared-platform-components/meeting-overview-agenda-header/meeting-overview-agenda-header.component';
import { UseCloudfrontUrlModule } from 'src/app/shared/directives/use-cloudfront-url/use-cloudfront-url.module';
import { ObjectStylesPipe } from '@self-config/utils/pipes/object-styles.pipe';


@NgModule({
  declarations: [
    AgendaComponent,
    AttendeesComponent,
    HomeComponent,
    SpeakersComponent,
    SurveyComponent,
    EventAppComponent,
    EventHeaderComponent,
    VerifyEmailComponent,
    WaiverComponent,
    RsvpNoComponent,
    ContentComponent,
    SpeakerItemComponent,
    PrintAgendaComponent,
    ETicketComponent,
    AgendaItemComponent,
    MeetingOverviewDailyItemComponent,
    MeetingOverviewAgendaItemComponent,
    PartnersComponent,
    PartnersMasterCardComponent,
    PartnersCardComponent,
    AgendaDailyItemComponent,
    MeetingOverviewContainerComponent,
    MeetingOverviewAgendaHeaderComponent
  ],
  imports: [
    CommonModule,
    SwiperModule,
    SafeUrlPipe,
    ObjectStylesPipe,
    AccordionModule,
    NgbAccordionModule,
    AnchorScrollModule,
    FormsModule,
    MatProgressSpinnerModule,
    EventDetailsHeadingModule,
    PublicRoutingModule,
    GeneralModule,
    ReactiveFormsModule, 
    NgbAccordionModule,
    AutoAdjustBackgroundModule,
    ComponentsLoaderComponent,
    InlineSpinnerComponent,
    GlobalStylesModule,
    UseCloudfrontUrlModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PublicModule { }
