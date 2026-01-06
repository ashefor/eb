import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WaiverComponent } from './waiver.component';
import { MainAttendeeWaiverComponent } from '../registration/main-attendee-waiver/main-attendee-waiver.component';
import { GuestWaiverLoginComponent } from './guest-waiver-login/guest-waiver-login.component';
import { GuestWaiverLoginAccessCodeComponent } from './guest-waiver-login-access-code/guest-waiver-login-access-code.component';
import { WaiverAuthGuard } from 'src/app/middleware/waiver-auth.guard';
import { RouteResolver } from '@self-config/services/route-resolver.service';

const routes: Routes = [
 {
  path: '',
  component: WaiverComponent,
  children: [
    {
      path: 'guest_waiver_login',
      component: GuestWaiverLoginComponent,
      resolve: {
        events: RouteResolver
      }
    },
    {
      path: 'guest_waiver_login_access_code',
      component: GuestWaiverLoginAccessCodeComponent,
      resolve: {
        events: RouteResolver
      }
    },
    {
      path: "",
      pathMatch: 'full',
      canActivate: [WaiverAuthGuard],
      component: MainAttendeeWaiverComponent,
      resolve: {
        events: RouteResolver
      }
    }
  ]
 }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WaiverRoutingModule { }
