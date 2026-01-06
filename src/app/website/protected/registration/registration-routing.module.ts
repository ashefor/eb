import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PersonalInformationComponent } from './personal-information/personal-information.component';
import { RegistrationComponent } from './registration.component';
import { ActivitiesComponent } from './activities/activities.component';
import { TravelComponent } from './travel/travel.component';
import { GuestComponent } from './guest/guest.component';
import { HotelComponent } from './hotel/hotel.component';
import { ProtectedAuthGuard } from 'src/app/middleware/protected.auth.guard';
import { AddToCalendarComponent } from './add-to-calendar/add-to-calendar.component';
import { RouteResolver } from '@self-config/services/route-resolver.service';
import { TimeSlotsComponent } from './time-slots/time-slots.component';
import { AttendeeSelectionComponent } from './attendee-selection/attendee-selection.component';
import { ScheduleReviewComponent } from './schedule-review/schedule-review.component';
import { PrintScheduleReviewComponent } from './print-schedule-review/print-schedule-review.component';

const routes: Routes = [
  {
    path: 'add_to_calendar',
    component: AddToCalendarComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: '',
    component: RegistrationComponent,
    children: [
      {
        path: "personal_information",
        canActivate: [ProtectedAuthGuard],
        component: PersonalInformationComponent,
        resolve: {
          events: RouteResolver
        }
      },
      {
        path: "time_slots",
        canActivate: [ProtectedAuthGuard],
        component: TimeSlotsComponent,
        resolve: {
          events: RouteResolver
        }
      },
      {
        path: 'attendee_selection',
        canActivate: [ProtectedAuthGuard],
        component: AttendeeSelectionComponent,
        resolve: {
          events: RouteResolver
        }
      },
      {
        path: 'schedule',
        canActivate: [ProtectedAuthGuard],
        component: ScheduleReviewComponent,
        resolve: {
          events: RouteResolver
        }
      },
      {
        path: 'schedule/print',
        canActivate: [ProtectedAuthGuard],
        component: PrintScheduleReviewComponent,
        resolve: {
          events: RouteResolver
        }
      },
      {
        path: "activities",
        canActivate: [ProtectedAuthGuard],
        component: ActivitiesComponent,
        resolve: {
          events: RouteResolver
        }
      },
      {
        path: "travel",
        canActivate: [ProtectedAuthGuard],
        component: TravelComponent,
        resolve: {
          events: RouteResolver
        }
      },
      {
        path: "guest",
        canActivate: [ProtectedAuthGuard],
        component: GuestComponent,
        resolve: {
          events: RouteResolver
        }
      },
      {
        path: "hotel",
        canActivate: [ProtectedAuthGuard],
        component: HotelComponent,
        resolve: {
          events: RouteResolver
        }
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'personal_information',
      }
    ]
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '/registration/personal_information',
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RegistrationRoutingModule { }
