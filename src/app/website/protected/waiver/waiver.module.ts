import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { WaiverRoutingModule } from './waiver-routing.module';
import { WaiverComponent } from './waiver.component';
import { EventDetailsHeadingModule } from 'src/app/shared-platform-components/event-details-heading/event-details-heading.module';
import { GuestWaiverLoginComponent } from './guest-waiver-login/guest-waiver-login.component';
import { GuestWaiverLoginAccessCodeComponent } from './guest-waiver-login-access-code/guest-waiver-login-access-code.component';
import { ReactiveFormsModule } from '@angular/forms';
import { FormFieldsModule } from 'src/app/shared-platform-components/form-field-item/form-field-item.module';
import { GeneralModule } from 'src/app/shared-platform-components/general/general.module';
import { AutoAdjustBackgroundModule } from 'src/app/shared/directives/auto-adjust-background/auto-adjust-background.module';
import { GlobalStylesModule } from 'src/app/shared/directives/global-styles/global-styles.module';


@NgModule({
  declarations: [
    WaiverComponent,
    GuestWaiverLoginComponent,
    GuestWaiverLoginAccessCodeComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormFieldsModule,
    GeneralModule,
    EventDetailsHeadingModule,
    WaiverRoutingModule,
    AutoAdjustBackgroundModule,
    GlobalStylesModule,
  ]
})
export class WaiverModule { }
