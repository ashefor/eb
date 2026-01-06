import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {CurrentEventType, DynamicObjectType} from '@self-config/types';
import {empty, inArray, isArray, isObject} from '@self-config/utils/auxiliary';
import {LayoutService} from "../../../services/layout.service";
import { AuthService } from '@self-config/services/auth.service';
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';

@Component({
  selector: 'app-sso-login',
  templateUrl: './sso-login.component.html',
  styleUrls: ['./sso-login.component.css']
})
export class SsoLoginComponent implements OnInit {

  current_event: CurrentEventType = {} as CurrentEventType;

  constructor(
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private eventEmitterService: EventEmitterService,
    private sessionService: SessionService,
    private baseService: BaseService,
    private layoutService: LayoutService,
  ) { }
  async ngOnInit(): Promise<void> {
    const queryParams = this.route.snapshot.queryParams;
    const ssoAuthCode = queryParams['sso_auth_code'];
    this.current_event = await this.baseService.currentEvent();

    if (ssoAuthCode) {
      const validateParams = {
        auth_code: ssoAuthCode,
      };


      this.authService.validate_sso(validateParams).subscribe({
        next: async ({data}) => {
          if (data && !empty(data)) {
            const response_data: DynamicObjectType = data;
            let id_token: string = "";
            let logged_in_attendee_id: string = "";
            let token: string = "";
            let refreshToken: string = "";

            if (
              !empty(response_data['data'])
              && !empty(response_data['data'].id_token)
            ) {
              id_token = response_data['data'].id_token
            } else if (!empty(response_data['id_token'])) {
              id_token = response_data['id_token'];
            }

            if (
              !empty(response_data['data'])
              && !empty(response_data['data'].attendeeId)
            ) {
              logged_in_attendee_id = response_data['data'].attendeeId
            } else if (!empty(response_data['attendeeId'])) {
              logged_in_attendee_id = response_data['attendeeId'];
            }

            if (
              !empty(response_data['data'])
              && !empty(response_data['data'].token)
            ) {
              token = response_data['data'].token
            } else if (!empty(response_data['token'])) {
              token = response_data['token'];
            }

            if (
              !empty(response_data['data'])
              && !empty(response_data['data'].refreshToken)
            ) {
              refreshToken = response_data['data'].refreshToken
            } else if (!empty(response_data['refreshToken'])) {
              refreshToken = response_data['refreshToken'];
            }

            const authSessionUser: any = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
            if (!empty(id_token) && !empty(logged_in_attendee_id)) {
              let newSessionUser: DynamicObjectType = {
                id_token,
                logged_in_attendee_id
              };
              if (
                this.current_event
                && this.current_event.attendee_authentication_types
                && isArray(this.current_event.attendee_authentication_types)
                && inArray('none', this.current_event.attendee_authentication_types)
              ) {
                newSessionUser = {
                  ...newSessionUser,
                  main_attendee_id: newSessionUser['logged_in_attendee_id'],
                };
              }
              
              if (!empty(authSessionUser) && isObject(authSessionUser)) {
                newSessionUser = {
                  ...authSessionUser,
                  ...newSessionUser
                }
              }

              await this.sessionService.setUser(newSessionUser);

              this.layoutService.updateHasAuthUserLoggedIn(true);
            }
            return this.router.navigate(['/']);
          } else {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: {
                  error: 'We could not complete your sso login at the moment. Please try again',
                  metaData: {
                    redirectUrl: '/login'
                  }
                }
              }
            });
          }
        },
        error: ({error}) => {
          if (error && error.errors && isObject(error.errors)) {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: error.errors,
                metaData: {
                  errors: error.errors,
                  redirectUrl: '/login'
                }
              }
            })
          } else {
            return this.eventEmitterService.emit({
              name: 'display-errors',
              value: {
                errors: {
                  error: 'We could not complete your sso login at the moment. Please try again',
                  metaData: {
                    errors: error.errors,
                    redirectUrl: '/login'
                  }
                }
              }
            });
          }
        }
      });
    } else {
      return this.eventEmitterService.emit({
        name: 'display-errors',
        value: {
          errors: {
            error: 'We could not complete your sso login at the moment. Please try again',
            metaData: {
              redirectUrl: '/login'
            }
          }
        }
      });
    }
  }


}
