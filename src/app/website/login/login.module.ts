import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { LoginRoutingModule } from './login-routing.module';
import { LoginComponent } from './login/login.component';
import { TwoFactorComponent } from './twofactor/twofactor.component';
import { AccessCodeComponent } from './access-code/access-code.component';
import { SsoLoginComponent } from './sso-login/sso-login.component';
import { GeneralModule } from 'src/app/shared-platform-components/general/general.module';
import { AutoAdjustBackgroundModule } from 'src/app/shared/directives/auto-adjust-background/auto-adjust-background.module';
import { GlobalStylesModule } from 'src/app/shared/directives/global-styles/global-styles.module';

@NgModule({
  declarations: [
    LoginComponent,
    TwoFactorComponent,
    AccessCodeComponent,
    SsoLoginComponent,
  ],
  imports: [
    CommonModule,
    GeneralModule,
    LoginRoutingModule,
    ReactiveFormsModule,
    AutoAdjustBackgroundModule,
    GlobalStylesModule,
  ]
})
export class LoginModule { }
