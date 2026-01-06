import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { NavbarComponent } from './navbar/navbar.component';
import { RouterModule } from '@angular/router';
import { HeaderOneComponent } from './header-one/header-one.component';
import { EventNameAndLogoComponent } from './event-name-and-logo/event-name-and-logo.component';
import { SwiperModule } from 'src/app/shared/directives/swiper/swiper.module';
import { AnchorScrollModule } from 'src/app/shared/directives/anchor-scroll.module';
import { AutoAdjustBackgroundModule } from 'src/app/shared/directives/auto-adjust-background/auto-adjust-background.module';
import { EventDetailsHeadingComponent } from '../event-details-heading/event-details-heading.component';
import { AuthHeaderComponent } from './auth-header/auth-header.component';
import { ModalsModule } from '../modals/modals.module';
import { SafeUrlPipe } from '@self-config/utils/pipes/safe-url.pipe';
import { GlobalStylesModule } from 'src/app/shared/directives/global-styles/global-styles.module';
import { UseCloudfrontUrlModule } from 'src/app/shared/directives/use-cloudfront-url/use-cloudfront-url.module';
import { ObjectStylesPipe } from '@self-config/utils/pipes/object-styles.pipe';



@NgModule({
  declarations: [
    HeaderComponent,
    FooterComponent,
    NavbarComponent,
    HeaderOneComponent,
    EventDetailsHeadingComponent,
    EventNameAndLogoComponent,
    AuthHeaderComponent
  ],
  imports: [
    CommonModule,
    SwiperModule,
    SafeUrlPipe,
    ObjectStylesPipe,
    AnchorScrollModule,
    AutoAdjustBackgroundModule,
    GlobalStylesModule,
    UseCloudfrontUrlModule,
    ModalsModule,
    RouterModule
  ],
  exports: [
    HeaderComponent,
    FooterComponent,
    HeaderOneComponent,
    EventNameAndLogoComponent,
    EventDetailsHeadingComponent,
    AuthHeaderComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GeneralModule { }
