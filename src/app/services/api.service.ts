import { Injectable } from '@angular/core';
import {BehaviorSubject, catchError, from, lastValueFrom, Observable, of, switchMap, tap} from 'rxjs';
import { ApiResponsePayload, AttendeeType, DynamicObjectType } from '@self-config/types';
import {empty} from "@self-config/utils/auxiliary";
import { HttpRequestService } from '@self-config/services/http.request.service';
import { SessionService } from '@self-config/services/session.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  attendee$ = new BehaviorSubject<AttendeeType>({} as AttendeeType);
  waiver_attendee$ = new BehaviorSubject<AttendeeType>({} as AttendeeType);

  constructor(
    private httpRequest: HttpRequestService,
    public sessionStore: SessionService,
  ) {
  }

  getAttendeeById(idOrEmailOrUniqueHash: string): Observable<{ success: boolean; data: AttendeeType }> {
    if (idOrEmailOrUniqueHash && !empty(idOrEmailOrUniqueHash)) {
      return this.httpRequest.get(
        `/attendee/${idOrEmailOrUniqueHash}`,
      );
    }
    return of({
      success: false,
      data: {} as AttendeeType
    })
  }

  fetchAttendeeByParams(data: DynamicObjectType): Observable<{ success: boolean; data: AttendeeType }> {
    return this.httpRequest.post(
      `/attendee`,
      data
    );
  }

  fetchAllAttendeesByParams(data: DynamicObjectType): Observable<ApiResponsePayload> {
    return this.httpRequest.post(
      `/attendees`,
      data
    );
  }

  get attendee(): Observable<AttendeeType> {
    return this.attendee$.asObservable();
  }

  get waiver_attendee(): Observable<AttendeeType> {
    return this.waiver_attendee$.asObservable();
  }

  updateAttendee(attendee: AttendeeType): void {
    this.attendee$.next(attendee);
  }

  updateWaiverAttendee(attendee: AttendeeType): void {
    this.waiver_attendee$.next(attendee);
  }

  add_to_calendar(data: string): Observable<any> {
    return this.httpRequest.get(`/add-to-calendar?${data}`);
  }
  survey_login(data: {email: string, survey_id: string}): Observable<any> {
    return this.httpRequest.post(
      '/survey/login',
      data
    )
  }

  fetch_survey(data: {attendee_id: string, survey_id: string}): Observable<any> {
    return this.httpRequest.post(
      '/survey/fetch-survey',
      data
    )
  }

  survey_submit(data: any, surveyId: string): Observable<any> {
    return this.httpRequest.post(
      `/survey/submit-survey?survey_id=${surveyId}`,
      data
    );
  }

  rsvp_no(data: any): Observable<any> {
    return this.httpRequest.post(
      '/registration/rsvp-no',
      data
    );
  }

  async fetchGuardAttendee(): Promise<ApiResponsePayload<AttendeeType>> {
    const main_attendee_id = await this.sessionStore.mainAttendeeId();
    return lastValueFrom(this.getAttendeeById(main_attendee_id).pipe(
      tap({
        next: (response) => {
          if (response.success && !empty(response) && !empty(response.data)) {
            const attendee = response.data;
            this.updateAttendee(attendee);
            return attendee;
          }
          return response;
        },
        error: ({error}) => {
          console.error('an error occurred fetching attendee. Ref: ', error);
        }
      }),
      catchError(error => {
        console.error('An error occurred fetching attendee. Ref: ', error);
        this.updateAttendee({} as AttendeeType);
        return of({success: false, data: {} as AttendeeType});
      })
    ));
  }
  
  fetchAttendee(): Observable<ApiResponsePayload<AttendeeType>> {
    return from(this.sessionStore.mainAttendeeId()).pipe(
      switchMap(main_attendee_id => {
        if (main_attendee_id && !empty(main_attendee_id)) {
          return this.getAttendeeById(main_attendee_id).pipe(
            tap({
              next: (response) => {
                if (response.success && !empty(response) && !empty(response.data)) {
                  this.updateAttendee(response.data);
                }
              },
              error: (error) => {
                console.error('An error occurred fetching attendee. Ref: ', error);
                this.updateAttendee({} as AttendeeType);
              }
            }),
            catchError(error => {
              console.error('An error occurred fetching attendee. Ref: ', error);
              this.updateAttendee({} as AttendeeType);
              return of({success: false, data: {} as AttendeeType});
            })
          );
        } else {
          this.updateAttendee({} as AttendeeType);
          return of({success: false, data: {} as AttendeeType});
        }
      }),
      catchError(error => {
        console.error('An error occurred in main attendee flow. Ref: ', error);
        this.updateAttendee({} as AttendeeType);
        return of({success: false, data: {} as AttendeeType});
      })
    );
  }
  
  agenda(): Observable<any> {
    return this.httpRequest.get(
      '/agenda',
    );
  }

  view_e_ticket(data: {user_hash: string, email_name: string}): Observable<any> {
    // this.httpRequest.setHttpHeaders(null)
    // this.httpRequest.httpOptions = {
    //   ...this.httpRequest.httpOptions,
    //   responseType: 'text'
    // }
    return this.httpRequest.post(`/email-web-print`, data);
  }

  fetchSpeakers(urlParams: string): Observable<any> {
    return this.httpRequest.get(`/speakers?${urlParams}`)
  }

  fetchAttendees(urlParams: string): Observable<any> {
    return this.httpRequest.get(`/attendees?${urlParams}`)
  }

  fetchPartners(urlParams: string): Observable<any> {
    return this.httpRequest.get(`/partners?${urlParams}`)
  }
}
