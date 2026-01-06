import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MfeAppComponent } from './mfe-app.component';
import { RouterModule } from '@angular/router';
import { ComingSoonComponent } from '../shared-platform-components/coming-soon/coming-soon.component';
import { UnavailableComponent } from '../shared-platform-components/unavailable/unavailable.component';
import { GeneralModule } from '../shared-platform-components/general/general.module';
import { AnchorScrollModule } from '../shared/directives/anchor-scroll.module';
import { httpInterceptorProviders } from '@self-config/helpers/http.interceptor';
import { SharedPlatformComponentsModule } from '../shared-platform-components/shared-platform-components.module';
import { AppPlatformsActivationGuard } from '../middleware/app-platforms-activation.guard';
import { provideClientHydration } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { SwiperModule } from '../shared/directives/swiper/swiper.module';
import { AutoAdjustBackgroundModule } from '../shared/directives/auto-adjust-background/auto-adjust-background.module';
import { SafeUrlPipe } from '@self-config/utils/pipes/safe-url.pipe';
import { PageLoaderComponent } from '@self-config/components/page-loader/page-loader.component';
import { GlobalStylesModule } from '../shared/directives/global-styles/global-styles.module';
import { UseCloudfrontUrlModule } from '../shared/directives/use-cloudfront-url/use-cloudfront-url.module';
import { ObjectStylesPipe } from '@self-config/utils/pipes/object-styles.pipe';


@NgModule({
  declarations: [
    MfeAppComponent,
    UnavailableComponent,
    ComingSoonComponent,
  ],
  imports: [
    CommonModule,
    AnchorScrollModule,
    GeneralModule,
    HttpClientModule,
    PageLoaderComponent,
    SharedPlatformComponentsModule,
    SwiperModule,
    AutoAdjustBackgroundModule,
    GlobalStylesModule,
    UseCloudfrontUrlModule,
    SafeUrlPipe,
    ObjectStylesPipe,
    RouterModule.forChild([
      {
       path: '',
       component: MfeAppComponent,
       children: [
         {
           path: 'coming-soon',
           component: ComingSoonComponent,
           canActivate:[AppPlatformsActivationGuard],
         },
         {
           path: '',
           loadChildren: () => import('../website/website.module').then(m => m.WebsiteModule),
           canActivate:[AppPlatformsActivationGuard],
         }
       ]
      }
     ]),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    httpInterceptorProviders,
    provideClientHydration()
  ],
})
export class MfeAppModule { }
