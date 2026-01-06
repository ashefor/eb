
import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  Router,
} from '@angular/router';
import { from, lastValueFrom, Observable, of } from 'rxjs';
import { empty, strToBoolean, isArray, isString, strtolower, trim, strtoupper, isObject } from "@self-config/utils/auxiliary";
import { BaseService } from '@self-config/services/base.service';
import {
  ApiResponsePayload,
  AttendeeFieldType,
  AttendeeType,
  CurrentEventType,
  DynamicObjectType,
} from '@self-config/types';
import { ApiService } from "../services/api.service";
import { catchError, map, switchMap } from "rxjs/operators";
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';

@Injectable({
  providedIn: 'root',
})
export class WaiverAuthGuard {
  constructor(
    private baseService: BaseService,
    private sessionService: SessionService,
    private eventEmitterService: EventEmitterService,
    private apiService: ApiService,
    private appPagesAccessService: AppPagesAccessService,
    private router: Router,
  ) { }


  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean> {
    try {
      return new Promise(async (resolve) => {
        const hasCurrentEvent: boolean = strToBoolean(await this.sessionService.getItem('hasCurrentEvent'));
        const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
        const logged_in_attendee_id = (!empty(authSessionUser) && isObject(authSessionUser) && !empty(authSessionUser['logged_in_attendee_id'])) ? authSessionUser['logged_in_attendee_id'] : '';
        const main_attendee_id = (!empty(authSessionUser) && isObject(authSessionUser) && !empty(authSessionUser['main_attendee_id'])) ? authSessionUser['main_attendee_id'] : '';
        const currentPageUrl: string = state.url;
        const currentEvent: CurrentEventType = await this.baseService.currentEvent();
        const active_template_pages: DynamicObjectType = await this.appPagesAccessService.getActiveRegistrationTemplates();
        const attendee_fields: Array<AttendeeFieldType> = (currentEvent && !empty(currentEvent) && currentEvent.attendee_fields && !empty(currentEvent.attendee_fields)) ? currentEvent.attendee_fields : [];

        const over_the_age_of_18_control_field = (
          attendee_fields
          && isArray(attendee_fields)
          && !empty(attendee_fields)
        ) ? attendee_fields
          .find((formField) => (
            (
              formField
              && !empty(formField.over_the_age_of_18_control)
              && isString(formField.over_the_age_of_18_control)
              && strtolower(trim(formField.over_the_age_of_18_control)) === 'yes'
            )
          )) : null;

        if (!(main_attendee_id && !empty(main_attendee_id))) {
          this.router.navigate(['/waiver/guest_waiver_login']);
          return false;
        }

        this.eventEmitterService.emit({ name: 'load-app-route', value: { currentPageUrl } });
        if (
          hasCurrentEvent
          && currentEvent
          && !empty(currentEvent)
        ) {
          if (
            currentPageUrl === this.appPagesAccessService.websiteRegistrationPagesRoutes.waiver
            && this.baseService.isBrowserRequest
            && !empty(active_template_pages['waiver'])
          ) {
            const attendeeDataParam = await lastValueFrom(this.apiService.getAttendeeById(main_attendee_id));
            const attendeeData: AttendeeType = (attendeeDataParam && attendeeDataParam.data) ? attendeeDataParam.data : {} as AttendeeType;
            const guestRegistrationEnabled = await this.appPagesAccessService.getGuestRegistrationEnabled(attendeeData);
            let isGuestAttendee: boolean = false;
            let canViewWaiver = false;
            if (
              attendeeData
              && !empty(attendeeData)
            ) {
              this.apiService.updateWaiverAttendee(attendeeData);
              if (!empty(attendeeData['invitation_id'])) {
                isGuestAttendee = true;
              }
              if (empty(attendeeData['completed_waiver'])) {
                canViewWaiver = true;
              } else if (!isGuestAttendee) {
                if (
                  attendeeData.guest_attendees_data
                  && attendeeData.guest_attendees_data.length > 0
                  && !empty(guestRegistrationEnabled)
                ) {
                  const guests = attendeeData.guest_attendees_data;
                  let can_sign_waiver = false;

                  if (
                    !empty(guests)
                    && isArray(guests)
                  ) {
                    can_sign_waiver = guests.some((guest) => guest && (!(!empty(guest['completed_waiver']) && isString(guest['completed_waiver']) && strtolower(trim(guest['completed_waiver'])) === 'yes')));
                  }

                  if (can_sign_waiver) {
                    canViewWaiver = true;
                  }
                }
              } else if (
                (
                  isGuestAttendee
                  &&
                  !(
                    over_the_age_of_18_control_field
                    && !empty(over_the_age_of_18_control_field.machine_name)
                    && strtoupper(attendeeData[over_the_age_of_18_control_field.machine_name]) === 'NO'
                  )
                )
              ) {
                canViewWaiver = true;
              } else {
                canViewWaiver = false;
              }
            }

            // check if user has access to the registration page
            let attendeeCanAccessRegistrationPage = false;
            if(
              attendeeData
              && !(
                attendeeData.registration_pages_eligibility
                && !empty(attendeeData.registration_pages_eligibility)
                && !empty(attendeeData.registration_pages_eligibility.eligible_for_waiver_registration_page)
                && isString(attendeeData.registration_pages_eligibility.eligible_for_waiver_registration_page)
                && strtolower(attendeeData.registration_pages_eligibility.eligible_for_waiver_registration_page) === 'no'
              )
            ){
              attendeeCanAccessRegistrationPage = true;
            }
            if(!attendeeCanAccessRegistrationPage){
              canViewWaiver = false;
            }

            if (canViewWaiver) {
              return resolve(true);
            }
            this.router.navigate(['/']);
            return resolve(false);
          }
        }

        this.router.navigate(['/']);
        return resolve(false);
      })
    } catch (e) {
      this.router.navigate(['/']);
      return false;
    }
  }
}
