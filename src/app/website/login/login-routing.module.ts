import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { TwoFactorComponent } from './twofactor/twofactor.component';
import { AccessCodeComponent } from './access-code/access-code.component';
import { SsoLoginComponent } from './sso-login/sso-login.component';
import { RouteResolver } from '@self-config/services/route-resolver.service';

const routes: Routes = [
  {
    path: "",
    component: LoginComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "two_factor",
    component: TwoFactorComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "verify_access_code",
    component: AccessCodeComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "sso",
    component: SsoLoginComponent,
    resolve: {
      events: RouteResolver
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LoginRoutingModule { }
