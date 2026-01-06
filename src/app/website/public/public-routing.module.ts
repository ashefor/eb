import { NgModule } from '@angular/core';
import { PublicAuthGuard } from 'src/app/middleware/public.auth.guard';
import { HomeComponent } from './home/home.component';
import { AgendaComponent } from './agenda/agenda.component';
import { AttendeesComponent } from './attendees/attendees.component';
import { SpeakersComponent } from './speakers/speakers.component';
import { EventAppComponent } from './event-app/event-app.component';
import { VerifyEmailComponent } from './survey/verify-email/verify-email.component';
import { SurveyComponent } from './survey/survey.component';
import { RsvpNoComponent } from './rsvp-no/rsvp-no.component';
import { ContentComponent } from './content/content.component';
import { PrintAgendaComponent } from './print-agenda/print-agenda.component';
import { ETicketComponent } from './e-ticket/e-ticket.component';
import { SurveyAuthGuard } from 'src/app/middleware/survey-auth.guard';
import { PartnersComponent } from './partners/partners.component';
import { RouterModule, Routes } from '@angular/router';
import { RouteResolver } from '@self-config/services/route-resolver.service';

const routes: Routes = [
  {
    path: "",
    canActivate: [PublicAuthGuard],
    component: HomeComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "closed_registration",
    canActivate: [PublicAuthGuard],
    component: HomeComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "agenda",
    canActivate: [PublicAuthGuard],
    component: AgendaComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "agenda/print",
    canActivate: [PublicAuthGuard],
    component: PrintAgendaComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "attendees",
    canActivate: [PublicAuthGuard],
    component: AttendeesComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "speakers",
    canActivate: [PublicAuthGuard],
    component: SpeakersComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "surveys",
    canActivate: [SurveyAuthGuard],
    component: SurveyComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "survey_login",
    component: VerifyEmailComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "event_app",
    canActivate: [PublicAuthGuard],
    component: EventAppComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "rsvp_no",
    canActivate: [PublicAuthGuard],
    component: RsvpNoComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "content",
    canActivate: [PublicAuthGuard],
    component: ContentComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "partners",
    canActivate: [PublicAuthGuard],
    component: PartnersComponent,
    resolve: {
      events: RouteResolver
    }
  },
  {
    path: "e-ticket",
    component: ETicketComponent,
    resolve: {
      events: RouteResolver
    }
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PublicRoutingModule { }
