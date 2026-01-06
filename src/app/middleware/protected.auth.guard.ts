
import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  Router,
} from '@angular/router';
import {forkJoin, from, Observable, of} from 'rxjs';
import { AuthService } from '@self-config/services/auth.service';
import {
  empty,
  strToBoolean,
  isArray,
  isString,
  strtolower,
  strtoupper,
  isObject,
  trim
} from "@self-config/utils/auxiliary";
import { BaseService } from '@self-config/services/base.service';
import {
  ApiResponsePayload,
  AttendeeType,
  CurrentEventType,
  DynamicObjectType,
  RegistrationStatusTypes
} from '@self-config/types';
import {ApiService} from "../services/api.service";
import {catchError, map, switchMap} from "rxjs/operators";
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';

@Injectable({
  providedIn: 'root',
})
export class ProtectedAuthGuard {
  registration_error_message: string = '';

  constructor(
    private authService: AuthService,
    private baseService: BaseService,
    private appPagesAccessService: AppPagesAccessService,
    private sessionService: SessionService,
    private eventEmitterService: EventEmitterService,
    private apiService: ApiService,
    private router: Router,
  ) { }


  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean> {
    try {
      return new Promise(async (resolve, reject) => {
        const hasCurrentEvent: boolean = strToBoolean(await this.sessionService.getItem('hasCurrentEvent'));
        const currentPageUrl: string = state.url.split('?')[0];
        const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
        const currentEvent: CurrentEventType = await this.baseService.currentEvent();
        const isLoggedIn: boolean = await this.authService.isLoggedIn();
        const active_template_pages: DynamicObjectType = await this.appPagesAccessService.getActiveRegistrationTemplates();
        const can_resubmit_registration_after_registered: boolean = await this.appPagesAccessService.allowedToUpdateRegistrationAfterRegistered();
        const can_update_registration_status_from_rsvp_no: boolean = await this.appPagesAccessService.allowedToChangeRegistrationFromRSVPNoToRegistered();
        const enabled_authentication = !(
          currentEvent
          && !empty(currentEvent)
          && !empty(currentEvent['attendee_authentication_types'])
          && isArray(currentEvent['attendee_authentication_types'])
          && currentEvent['attendee_authentication_types'].indexOf('none') > -1
        );
        const no_enabled_authentication = (
          currentEvent
          && !empty(currentEvent)
          && !empty(currentEvent['attendee_authentication_types'])
          && isArray(currentEvent['attendee_authentication_types'])
          && currentEvent['attendee_authentication_types'].indexOf('none') > -1
        );

        this.eventEmitterService.emit({ name: 'load-app-route', value: { currentPageUrl } });
        
        const is_guest_login = (
          !empty(authSessionUser)
          && isObject(authSessionUser)
          && !empty(authSessionUser['guest_login'])
          && isString(authSessionUser['guest_login'])
          && strtolower(trim(authSessionUser['guest_login']))==='yes'
        );
      
        //if registration closed, redirect all registration internal pages to homepage
        const registrationClosed = await this.appPagesAccessService.isRegistrationClosed() as boolean || false;
        if (registrationClosed || is_guest_login) {
          this.router.navigate(['/']);
          return resolve(false);
        }
        
        if (
          hasCurrentEvent
          && currentEvent
          && !empty(currentEvent)
          && !empty(active_template_pages)
        ) {
          // Check if authentication enabled
          if (
            (
              enabled_authentication
              || no_enabled_authentication
            )
            && !isLoggedIn
          ) {
            const previouslUrl = state.url
            const replacedPreviouslUrl = previouslUrl && !empty(previouslUrl) ? previouslUrl.replace('/', '') : '';
            const queryParams: Record<string, string> = replacedPreviouslUrl && !empty(replacedPreviouslUrl) && isString(replacedPreviouslUrl) ? { returnUrl: previouslUrl } : {};
            let queryString = new URLSearchParams(queryParams).toString();
            const url = '/login' + (queryString ? '?' + queryString : '');
            const newUrl = `${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}`;
            this.baseService.window.location.href = newUrl;
            return resolve(false);
          }

          const attendeeDataParam = await this.apiService.fetchGuardAttendee();
          const attendeeData: AttendeeType = (attendeeDataParam && attendeeDataParam.data) ? attendeeDataParam.data : {} as AttendeeType;
          
          // Check for personal information
          if (
            currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information
            && this.baseService.isBrowserRequest
            && !empty(active_template_pages['personal_information'])
          ) {
            let canViewPersonalInfoPage = false;
            let rsvp_received: boolean = false;
            if (
              attendeeData
              && !empty(attendeeData)
            ) {
              if (
                !empty(attendeeData['registration_status'])
                && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
              ) {
                if (can_resubmit_registration_after_registered) {
                  canViewPersonalInfoPage = true;
                } else {
                  canViewPersonalInfoPage = false;
                  rsvp_received = true;
                }
              } else if (
                !empty(attendeeData['registration_status'])
                && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_RSVP_NO
              ) {
                if (can_update_registration_status_from_rsvp_no) {
                  canViewPersonalInfoPage = true;
                } else {
                  canViewPersonalInfoPage = false;
                  rsvp_received = true;
                }
              } else {
                canViewPersonalInfoPage = true;
              }
            } else {
              // Setting to true because it's seen as new registration
              canViewPersonalInfoPage = true;
            }

            if (canViewPersonalInfoPage) {
              return resolve(true);
            }
            if (rsvp_received) {
              this.registration_error_message = `Your RSVP has already been received. To change your registration status or for any question, please contact us at <a style="color: #337ab7" href="${currentEvent
                && isString(currentEvent.administrator_email)
                && !empty(trim(currentEvent.administrator_email))
                  ? `mailto:${currentEvent.administrator_email}`
                  : '#'
                }" target="_blank">${currentEvent.administrator_email
                }</a> for assistance.`;
    
              this.eventEmitterService.emit({
                name: 'display-errors',
                value: {
                  errors: {
                    error: this.registration_error_message
                  }
                }
              });
            }
            this.router.navigate(['/']);
            return resolve(false);
          }

          // Check for travel
          if (
            currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.travel
            && this.baseService.isBrowserRequest
            && !empty(active_template_pages['travel'])
          ) {
            let canViewTravelPage = false;
            let rsvp_received: boolean = false;
            if (
              attendeeData
              && !empty(attendeeData)
            ) {
              if (
                !empty(attendeeData['registration_status'])
                && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
              ) {
                if (can_resubmit_registration_after_registered) {
                  canViewTravelPage = true;
                } else {
                  canViewTravelPage = false;
                  rsvp_received = true;
                }
              } else if (
                !empty(attendeeData['registration_status'])
                && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_RSVP_NO
              ) {
                if (can_update_registration_status_from_rsvp_no) {
                  canViewTravelPage = true;
                } else {
                  canViewTravelPage = false;
                  rsvp_received = true;
                }
              } else {
                canViewTravelPage = true;
              }

              // check if user has access to the registration page
              let attendeeCanAccessRegistrationPage = false;
              if(
                attendeeData
                && !(
                  attendeeData.registration_pages_eligibility
                  && !empty(attendeeData.registration_pages_eligibility)
                  && !empty(attendeeData.registration_pages_eligibility.eligible_for_travel_registration_page)
                  && isString(attendeeData.registration_pages_eligibility.eligible_for_travel_registration_page)
                  && strtolower(attendeeData.registration_pages_eligibility.eligible_for_travel_registration_page) === 'no'
                )
              ){
                attendeeCanAccessRegistrationPage = true;
              }
              if(!attendeeCanAccessRegistrationPage){
                canViewTravelPage = false;
              }

              const completed_personal_info: any = attendeeData.hasOwnProperty('completed_personal_information')
                ? attendeeData['completed_personal_information']
                : (
                  attendeeData.hasOwnProperty('completed_personal_info')
                    ? attendeeData['completed_personal_info']
                    : ''
                );

              if (
                empty(completed_personal_info)
                || (!empty(completed_personal_info)
                && strtolower(completed_personal_info) === 'no')
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information]);
                return resolve(false);
              }
            }

            if (canViewTravelPage) {
              return resolve(true);
            }
            if (rsvp_received) {
              this.registration_error_message = `Your RSVP has already been received. To change your registration status or for any question, please contact us at <a style="color: #337ab7" href="${currentEvent
                && isString(currentEvent.administrator_email)
                && !empty(trim(currentEvent.administrator_email))
                  ? `mailto:${currentEvent.administrator_email}`
                  : '#'
                }" target="_blank">${currentEvent.administrator_email
                }</a> for assistance.`;
    
              this.eventEmitterService.emit({
                name: 'display-errors',
                value: {
                  errors: {
                    error: this.registration_error_message
                  }
                }
              });
            }
            this.router.navigate(['/']);
            return resolve(false);
          }

          // if guest page, validate user access
          if (
            currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.guest
            && this.baseService.isBrowserRequest
            && !empty(active_template_pages['guest'])
          ) {
            const guestRegistrationEnabled = await this.appPagesAccessService.getGuestRegistrationEnabled(attendeeData);
            let canViewGuestPage = false;
            let rsvp_received: boolean = false;
            if (attendeeData) {
              if (guestRegistrationEnabled) {
                if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
                ) {
                  if (can_resubmit_registration_after_registered) {
                    canViewGuestPage = true;
                  } else {
                    canViewGuestPage = false;
                    rsvp_received = true;
                  }
                } else if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_RSVP_NO
                ) {
                  if (can_update_registration_status_from_rsvp_no) {
                    canViewGuestPage = true;
                  } else {
                    canViewGuestPage = false;
                    rsvp_received = true;
                  }
                } else {
                  canViewGuestPage = true;
                }

                const completed_personal_info: any = attendeeData.hasOwnProperty('completed_personal_information')
                  ? attendeeData['completed_personal_information']
                  : (
                    attendeeData.hasOwnProperty('completed_personal_info')
                      ? attendeeData['completed_personal_info']
                      : ''
                  );
                const completed_travel_info: any = attendeeData.hasOwnProperty('completed_travel_information')
                  ? attendeeData['completed_travel_information']
                  : (
                    attendeeData.hasOwnProperty('completed_travel_info')
                      ? attendeeData['completed_travel_info']
                      : ''
                  );

                if (
                  active_template_pages['personal_information']
                  && (empty(completed_personal_info)
                  || (!empty(completed_personal_info)
                  && strtolower(completed_personal_info) === 'no'))
                ) {
                  this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information]);
                  return resolve(false);
                } else if (
                  active_template_pages['travel']
                  && (empty(completed_travel_info)
                  || (!empty(completed_travel_info)
                  && strtolower(attendeeData['completed_travel_info']) === 'no'))
                ) {
                  this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.travel]);
                  return resolve(false);
                }
              }
            }

            if (canViewGuestPage) {
              return resolve(true);
            }
            if (rsvp_received) {
              this.registration_error_message = `Your RSVP has already been received. To change your registration status or for any question, please contact us at <a style="color: #337ab7" href="${currentEvent
                && isString(currentEvent.administrator_email)
                && !empty(trim(currentEvent.administrator_email))
                  ? `mailto:${currentEvent.administrator_email}`
                  : '#'
                }" target="_blank">${currentEvent.administrator_email
                }</a> for assistance.`;
    
              this.eventEmitterService.emit({
                name: 'display-errors',
                value: {
                  errors: {
                    error: this.registration_error_message
                  }
                }
              });
            }
            if (!guestRegistrationEnabled) {
              this.registration_error_message = `You are not eligible for guest registration, please contact us at <a style="color: #337ab7" href="${currentEvent
                && isString(currentEvent.administrator_email)
                && !empty(trim(currentEvent.administrator_email))
                  ? `mailto:${currentEvent.administrator_email}`
                  : '#'
                }" target="_blank">${currentEvent.administrator_email
                }</a> for assistance.`;
    
              this.eventEmitterService.emit({
                name: 'display-errors',
                value: {
                  errors: {
                    error: this.registration_error_message
                  }
                }
              });
            }
            this.router.navigate(['/']);
            return resolve(false);
          }

          // Check for hotel
          if (
            currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.hotel
            && this.baseService.isBrowserRequest
            && !empty(active_template_pages['hotel'])
          ) {
            const eligibleForHotelRegistration = await this.appPagesAccessService.getEligibleForHotelRegistration(attendeeData);
            const guestRegistrationEnabled = await this.appPagesAccessService.getGuestRegistrationEnabled(attendeeData);
            let canViewHotelPage = false;
            let rsvp_received: boolean = false;
            if (attendeeData) {
              if (eligibleForHotelRegistration) {
                if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
                ) {
                  if (can_resubmit_registration_after_registered) {
                    canViewHotelPage = true;
                  } else {
                    canViewHotelPage = false;
                    rsvp_received = true;
                  }
                } else if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_RSVP_NO
                ) {
                  if (can_update_registration_status_from_rsvp_no) {
                    canViewHotelPage = true;
                  } else {
                    canViewHotelPage = false;
                    rsvp_received = true;
                  }
                } else {
                  canViewHotelPage = true;
                }
              }

              // check if user has access to the registration page
              let attendeeCanAccessRegistrationPage = false;
              if(
                attendeeData
                && !(
                  attendeeData.registration_pages_eligibility
                  && !empty(attendeeData.registration_pages_eligibility)
                  && !empty(attendeeData.registration_pages_eligibility.eligible_for_hotel_registration_page)
                  && isString(attendeeData.registration_pages_eligibility.eligible_for_hotel_registration_page)
                  && strtolower(attendeeData.registration_pages_eligibility.eligible_for_hotel_registration_page) === 'no'
                )
              ){
                attendeeCanAccessRegistrationPage = true;
              }
              if(!attendeeCanAccessRegistrationPage){
                canViewHotelPage = false;
              }

              const completed_personal_info: any = attendeeData.hasOwnProperty('completed_personal_information')
                ? attendeeData['completed_personal_information']
                : (
                  attendeeData.hasOwnProperty('completed_personal_info')
                    ? attendeeData['completed_personal_info']
                    : ''
                );
              const completed_travel_info: any = attendeeData.hasOwnProperty('completed_travel_information')
                ? attendeeData['completed_travel_information']
                : (
                  attendeeData.hasOwnProperty('completed_travel_info')
                    ? attendeeData['completed_travel_info']
                    : ''
                );
              const completed_guest_info: any = attendeeData.hasOwnProperty('completed_guest_information')
              ? attendeeData['completed_guest_information']
              : (
                attendeeData.hasOwnProperty('completed_guest_info')
                  ? attendeeData['completed_guest_info']
                  : ''
              );
              if (
                guestRegistrationEnabled
                && active_template_pages['guest']
                && (empty(completed_guest_info)
                || (!empty(completed_guest_info)
                && strtolower(completed_guest_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.guest]);
                return resolve(false);
              } else if (
                active_template_pages['travel']
                && (empty(completed_travel_info)
                || (!empty(completed_travel_info)
                && strtolower(completed_travel_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.travel]);
                return resolve(false);
              } else if (
                active_template_pages['personal_information']
                && (empty(completed_personal_info)
                || (!empty(completed_personal_info)
                && strtolower(completed_personal_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information]);
                return resolve(false);
              }
            }

            if (canViewHotelPage) {
              return resolve(true);
            }
            if (rsvp_received) {
              this.registration_error_message = `Your RSVP has already been received. To change your registration status or for any question, please contact us at <a style="color: #337ab7" href="${currentEvent
                && isString(currentEvent.administrator_email)
                && !empty(trim(currentEvent.administrator_email))
                  ? `mailto:${currentEvent.administrator_email}`
                  : '#'
                }" target="_blank">${currentEvent.administrator_email
                }</a> for assistance.`;
    
              this.eventEmitterService.emit({
                name: 'display-errors',
                value: {
                  errors: {
                    error: this.registration_error_message
                  }
                }
              });
            }
            this.router.navigate(['/']);
            return resolve(false);
          }

          // check for activities
          if (
            currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.activities
            && this.baseService.isBrowserRequest
            && !empty(active_template_pages['activities'])
          ) {
            const eligibleForActivityRegistration = await this.appPagesAccessService.getEligibleForActivitiesRegistration(attendeeData);
            const guestRegistrationEnabled = await this.appPagesAccessService.getGuestRegistrationEnabled(attendeeData);
            let canViewActivitiesPage = false;
            let rsvp_received: boolean = false;
            if (attendeeData) {
              if (eligibleForActivityRegistration) {
                if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
                ) {
                  if (can_resubmit_registration_after_registered) {
                    canViewActivitiesPage = true;
                  } else {
                    canViewActivitiesPage = false;
                    rsvp_received = true;
                  }
                } else if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_RSVP_NO
                ) {
                  if (can_update_registration_status_from_rsvp_no) {
                    canViewActivitiesPage = true;
                  } else {
                    canViewActivitiesPage = false;
                    rsvp_received = true;
                  }
                } else {
                  canViewActivitiesPage = true
                }
              }

              // check if user has access to the registration page
              let attendeeCanAccessRegistrationPage = false;
              if(
                attendeeData
                && !(
                  attendeeData.registration_pages_eligibility
                  && !empty(attendeeData.registration_pages_eligibility)
                  && !empty(attendeeData.registration_pages_eligibility.eligible_for_activity_registration_page)
                  && isString(attendeeData.registration_pages_eligibility.eligible_for_activity_registration_page)
                  && strtolower(attendeeData.registration_pages_eligibility.eligible_for_activity_registration_page) === 'no'
                )
              ){
                attendeeCanAccessRegistrationPage = true;
              }
              if(!attendeeCanAccessRegistrationPage){
                canViewActivitiesPage = false;
              }

              const completed_personal_info: any = attendeeData.hasOwnProperty('completed_personal_information')
                ? attendeeData['completed_personal_information']
                : (
                  attendeeData.hasOwnProperty('completed_personal_info')
                    ? attendeeData['completed_personal_info']
                    : ''
                );
              const completed_travel_info: any = attendeeData.hasOwnProperty('completed_travel_information')
                ? attendeeData['completed_travel_information']
                : (
                  attendeeData.hasOwnProperty('completed_travel_info')
                    ? attendeeData['completed_travel_info']
                    : ''
                );
              const completed_guest_info: any = attendeeData.hasOwnProperty('completed_guest_information')
              ? attendeeData['completed_guest_information']
              : (
                attendeeData.hasOwnProperty('completed_guest_info')
                  ? attendeeData['completed_guest_info']
                  : ''
              );
              const completed_hotel_info: any = attendeeData.hasOwnProperty('completed_hotel_information')
              ? attendeeData['completed_hotel_information']
              : (
                attendeeData.hasOwnProperty('completed_hotel_info')
                  ? attendeeData['completed_hotel_info']
                  : ''
              );

              if (
                active_template_pages['personal_information']
                && (empty(completed_personal_info)
                || (!empty(completed_personal_info)
                && strtolower(completed_personal_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information]);
                return resolve(false);
              } else if (
                active_template_pages['travel']
                && (empty(completed_travel_info)
                || (!empty(completed_travel_info)
                && strtolower(completed_travel_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.travel]);
                return resolve(false);
              } else if (
                guestRegistrationEnabled
                && active_template_pages['guest']
                && (empty(completed_guest_info)
                || (!empty(completed_guest_info)
                && strtolower(completed_guest_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.guest]);
                return resolve(false);
              } else if (
                active_template_pages['hotel']
                && (empty(completed_hotel_info)
                || (!empty(completed_hotel_info)
                && strtolower(completed_hotel_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.hotel]);
                return resolve(false);
              }
            }

            if (canViewActivitiesPage) {
              return resolve(true);
            }
            if (rsvp_received) {
              this.registration_error_message = `Your RSVP has already been received. To change your registration status or for any question, please contact us at <a style="color: #337ab7" href="${currentEvent
                && isString(currentEvent.administrator_email)
                && !empty(trim(currentEvent.administrator_email))
                  ? `mailto:${currentEvent.administrator_email}`
                  : '#'
                }" target="_blank">${currentEvent.administrator_email
                }</a> for assistance.`;
    
              this.eventEmitterService.emit({
                name: 'display-errors',
                value: {
                  errors: {
                    error: this.registration_error_message
                  }
                }
              });
            }
            this.router.navigate(['/']);
            return resolve(false);
          }

          // Check for attendee selection
          if (
            currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.attendee_selection
            && this.baseService.isBrowserRequest
            && !empty(active_template_pages['attendee_selection'])
          ) {
            const assigned_attendee_selection_page_constraint = attendeeData.hasOwnProperty('assigned_attendee_selection_page_constraint') ? attendeeData['assigned_attendee_selection_page_constraint'] : [];
            const eligibleForAttendeeSelection = assigned_attendee_selection_page_constraint && !empty(assigned_attendee_selection_page_constraint) && isArray(assigned_attendee_selection_page_constraint) && assigned_attendee_selection_page_constraint.some(
              (obj: any) => obj.hasOwnProperty('template_id') || obj.hasOwnProperty('agenda_category_id') || obj.hasOwnProperty('category_id')
            );

            let canViewAttendeePage = false;
            let rsvp_received: boolean = false;
            if (attendeeData) {
              if (eligibleForAttendeeSelection) {
                if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
                ) {
                  if (can_resubmit_registration_after_registered) {
                    canViewAttendeePage = true;
                  } else {
                    canViewAttendeePage = false;
                    rsvp_received = true;
                  }
                } else if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_RSVP_NO
                ) {
                  if (can_update_registration_status_from_rsvp_no) {
                    canViewAttendeePage = true;
                  } else {
                    canViewAttendeePage = false;
                    rsvp_received = true;
                  }
                } else {
                  canViewAttendeePage = true;
                }
              }

              // check if user has access to the registration page
              let attendeeCanAccessRegistrationPage = false;
              if(
                attendeeData
                && !(
                  attendeeData.registration_pages_eligibility
                  && !empty(attendeeData.registration_pages_eligibility)
                  && !empty(attendeeData.registration_pages_eligibility.eligible_for_attendee_selection_page)
                  && isString(attendeeData.registration_pages_eligibility.eligible_for_attendee_selection_page)
                  && strtolower(attendeeData.registration_pages_eligibility.eligible_for_attendee_selection_page) === 'no'
                )
              ){
                attendeeCanAccessRegistrationPage = true;
              }
              if(!attendeeCanAccessRegistrationPage){
                canViewAttendeePage = false;
              }

              const completed_personal_info: any = attendeeData.hasOwnProperty('completed_personal_information')
                ? attendeeData['completed_personal_information']
                : (
                  attendeeData.hasOwnProperty('completed_personal_info')
                    ? attendeeData['completed_personal_info']
                    : ''
                );
              if (
                active_template_pages['personal_information']
                && (empty(completed_personal_info)
                || (!empty(completed_personal_info)
                && strtolower(completed_personal_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information]);
                return resolve(false);
              }
            }

            if (canViewAttendeePage) {
              return resolve(true);
            }
            if (rsvp_received) {
              this.registration_error_message = `Your RSVP has already been received. To change your registration status or for any question, please contact us at <a style="color: #337ab7" href="${currentEvent
                && isString(currentEvent.administrator_email)
                && !empty(trim(currentEvent.administrator_email))
                  ? `mailto:${currentEvent.administrator_email}`
                  : '#'
                }" target="_blank">${currentEvent.administrator_email
                }</a> for assistance.`;
    
              this.eventEmitterService.emit({
                name: 'display-errors',
                value: {
                  errors: {
                    error: this.registration_error_message
                  }
                }
              });
            }
            this.router.navigate(['/']);
            return resolve(false);
          }

          // Check for time slot
          if (
            currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.time_slots
            && this.baseService.isBrowserRequest
            && !empty(active_template_pages['time_slots'])
          ) {
            const assigned_time_slot_page_constraint = attendeeData.hasOwnProperty('assigned_time_slot_page_constraint') ? attendeeData['assigned_time_slot_page_constraint'] : [];
            const eligibleForTimeSlot = assigned_time_slot_page_constraint && !empty(assigned_time_slot_page_constraint) && isArray(assigned_time_slot_page_constraint) && assigned_time_slot_page_constraint.some(
              (obj: any) => obj.hasOwnProperty('template_id') || obj.hasOwnProperty('agenda_category_id') || obj.hasOwnProperty('category_id')
            );

            let canViewTimeSlotsPage = false;
            let rsvp_received: boolean = false;
            if (attendeeData) {
              if (eligibleForTimeSlot) {
                if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_REGISTERED
                ) {
                  if (can_resubmit_registration_after_registered) {
                    canViewTimeSlotsPage = true;
                  } else {
                    canViewTimeSlotsPage = false;
                    rsvp_received = true;
                  }
                } else if (
                  !empty(attendeeData['registration_status'])
                  && strtoupper(attendeeData['registration_status']) === RegistrationStatusTypes.STATUS_RSVP_NO
                ) {
                  if (can_update_registration_status_from_rsvp_no) {
                    canViewTimeSlotsPage = true;
                  } else {
                    canViewTimeSlotsPage = false;
                    rsvp_received = true;
                  }
                } else {
                  canViewTimeSlotsPage = true;
                }
              }

              // check if user has access to the registration page
              let attendeeCanAccessRegistrationPage = false;
              if(
                attendeeData
                && !(
                  attendeeData.registration_pages_eligibility
                  && !empty(attendeeData.registration_pages_eligibility)
                  && !empty(attendeeData.registration_pages_eligibility.eligible_for_time_slots_page)
                  && isString(attendeeData.registration_pages_eligibility.eligible_for_time_slots_page)
                  && strtolower(attendeeData.registration_pages_eligibility.eligible_for_time_slots_page) === 'no'
                )
              ){
                attendeeCanAccessRegistrationPage = true;
              }
              if(!attendeeCanAccessRegistrationPage){
                canViewTimeSlotsPage = false;
              }

              const completed_personal_info: any = attendeeData.hasOwnProperty('completed_personal_information')
                ? attendeeData['completed_personal_information']
                : (
                  attendeeData.hasOwnProperty('completed_personal_info')
                    ? attendeeData['completed_personal_info']
                    : ''
                );
             
              if (
                active_template_pages['personal_information']
                && (empty(completed_personal_info)
                || (!empty(completed_personal_info)
                && strtolower(completed_personal_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information]);
                return resolve(false);
              }
            }

            if (canViewTimeSlotsPage) {
              return resolve(true);
            }
            if (rsvp_received) {
              this.registration_error_message = `Your RSVP has already been received. To change your registration status or for any question, please contact us at <a style="color: #337ab7" href="${currentEvent
                && isString(currentEvent.administrator_email)
                && !empty(trim(currentEvent.administrator_email))
                  ? `mailto:${currentEvent.administrator_email}`
                  : '#'
                }" target="_blank">${currentEvent.administrator_email
                }</a> for assistance.`;
    
              this.eventEmitterService.emit({
                name: 'display-errors',
                value: {
                  errors: {
                    error: this.registration_error_message
                  }
                }
              });
            }
            this.router.navigate(['/']);
            return resolve(false);
          }

          // Check for schedule
          if (
            (
              currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.schedule
              || currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.print_schedule
            )
            && this.baseService.isBrowserRequest
            && !empty(active_template_pages['schedule'])
          ) {
            const guestRegistrationEnabled = await this.appPagesAccessService.getGuestRegistrationEnabled(attendeeData);

            let canViewSchedulePage = false;
            if (attendeeData) {
              const assigned_attendee_selection_page_constraint = attendeeData.hasOwnProperty('assigned_attendee_selection_page_constraint') ? attendeeData['assigned_attendee_selection_page_constraint'] : [];
              const eligibleForAttendeeSelection = assigned_attendee_selection_page_constraint && !empty(assigned_attendee_selection_page_constraint) && isArray(assigned_attendee_selection_page_constraint) && assigned_attendee_selection_page_constraint.some(
                (obj: any) => obj.hasOwnProperty('template_id') || obj.hasOwnProperty('agenda_category_id') || obj.hasOwnProperty('category_id')
              );
              if (eligibleForAttendeeSelection) {
                canViewSchedulePage = true;
              }

              const completed_personal_info: any = attendeeData.hasOwnProperty('completed_personal_information')
                ? attendeeData['completed_personal_information']
                : (
                  attendeeData.hasOwnProperty('completed_personal_info')
                    ? attendeeData['completed_personal_info']
                    : ''
                );
              const completed_guest_info: any = attendeeData.hasOwnProperty('completed_guest_information')
              ? attendeeData['completed_guest_information']
              : (
                attendeeData.hasOwnProperty('completed_guest_info')
                  ? attendeeData['completed_guest_info']
                  : ''
              );
              if (
                guestRegistrationEnabled
                && active_template_pages['guest']
                && (empty(completed_guest_info)
                || (!empty(completed_guest_info)
                && strtolower(completed_guest_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.guest]);
                return resolve(false);
              } else if (
                active_template_pages['personal_information']
                && (empty(completed_personal_info)
                || (!empty(completed_personal_info)
                && strtolower(completed_personal_info) === 'no'))
              ) {
                this.router.navigate([this.appPagesAccessService.websiteRegistrationPagesRoutes.personal_information]);
                return resolve(false);
              }
            }

            if (canViewSchedulePage) {
              return resolve(true);
            }
            this.router.navigate(['/']);
            return resolve(false);
          }
        }

        this.router.navigate(['/']);
        return resolve(false);
      });
    } catch (e) {
      this.router.navigate(['/']);
      return false;
    }
  }
}
