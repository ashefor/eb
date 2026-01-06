import {DynamicObjectType} from "@self-config/types";

export const PLATFORM_ROUTES: DynamicObjectType= {
  nfl_generic_template: {
    unavailable: {
      route: 'login',
      component: 'LoginComponent'
    },
    login: {
      route: 'login',
      component: 'LoginComponent'
    },
    login_sso: {
      route: 'login/sso',
      component: 'LoginComponent'
    },
    login_other: {
      route: 'login/other',
      component: 'LoginComponent'
    },
    login_request_access_code: {
      route: 'login/request_access_code',
      component: 'LoginComponent'
    },
    login_verify_access_code: {
      route: 'login/verify_access_code',
      component: 'LoginComponent',
    },
    logout: {
      route: 'logout',
      component: 'BaseComponent'
    },
    homepage: {
      route: '',
      component: 'IndexComponent'
    },
    edit_attendee: {
      route: 'edit_attendee',
      component: 'IndexComponent'
    },
    index_set_editable_user: {
      route: 'index/set_editable_user',
      component: 'IndexComponent'
    },
    registration: {
      route: 'registration',
      component: 'RegistrationComponent'
    },
    room_registration: {
      route: 'registration/confirmation',
      component: 'RegistrationComponent'
    },
    registration_add_to_calendar: {
      route: 'registration/add_to_calendar',
      component: 'RegistrationComponent'
    },
    registration_rsvp_no_opt_out: {
      route: 'registration/process_rsvp_no_opt_out',
      component: 'RegistrationComponent'
    },
    transportation: {
      route: 'transportation',
      component: 'TransportationComponent'
    },
    meeting_information: {
      route: 'meeting_information',
      component: 'MeetingInformationComponent'
    },
    hotel_information: {
      route: 'hotel_information',
      component: 'HotelInformationComponent'
    },
    agenda: {
      route: 'agenda',
      component: 'AgendaComponent'
    },
    agenda_print: {
      route: 'agenda/print',
      component: 'AgendaComponent'
    },
    nfl_contacts: {
      route: 'nfl_contacts',
      component: 'NflContactsComponent'
    },
    nfl_partners: {
      route: 'nfl_partners',
      component: 'NflPartnersComponent'
    },
    speakers: {
      route: 'speakers',
      component: 'SpeakersComponent'
    },
    surveys: {
      route: 'surveys',
      component: 'SurveysComponent'
    },
    event_app: {
      route: 'event_app',
      component: 'EventAppComponent'
    },
    event_app_access_code_request: {
      route: 'event_app/access_code_request',
      component: 'EventAppComponent'
    },
    event_app_attendee_opt_out: {
      route: 'event_app/attendee_opt_out',
      component: 'EventAppComponent'
    },
    closed_registration: {
      route: 'closed_registration',
      component: 'IndexComponent'
    },
    error_404: {
      route: 'error_404',
      component: 'IndexComponent'
    }
  },
  nfl_generic_app_only_template: {
    homepage: {
      route: '',
      component: 'AppOnlyHomeComponent'
    },
    registration: {
      route: 'registration',
      component: 'RegistrationComponent'
    },
    error_404: {
      route: 'error_404',
      component: 'UnavailableComponent'
    }
  }

}

