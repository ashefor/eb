
import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot, Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '@self-config/services/auth.service';
import { empty, inArray, isArray, isString, strToBoolean } from '@self-config/utils/auxiliary';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';
import { BaseService } from '@self-config/services/base.service';

@Injectable({
  providedIn: 'root',
})
export class PublicAuthGuard {
  constructor(
    private authService: AuthService,
    private eventEmitterService: EventEmitterService,
    private sessionService: SessionService,
    private appPagesAccessService: AppPagesAccessService,
    private baseService: BaseService,
    private router: Router,
  ) { }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean | UrlTree | Observable<boolean | UrlTree>> {
    const hasCurrentEvent = strToBoolean(await this.sessionService.getItem('hasCurrentEvent'));
    const currentEvent = await this.sessionService.getItem('current_event');
    const currentPageUrl: string = state.url;
    const enabled_authentication = await this.appPagesAccessService.authenticationEnabledForEvent();
    const is_logged_in = await this.authService.isLoggedIn();
    const queryParams = this.appPagesAccessService.extractQueryParams(currentPageUrl);
    const email = !empty(queryParams) && !empty(queryParams['email']) ? queryParams['email'] : '';
    const rsvp_no_action = !empty(queryParams) && !empty(queryParams['rsvp_no_action']) ? queryParams['rsvp_no_action'] : '';

    // let login_redirect_url = '/login';
    // if (!empty(email) && !empty(rsvp_no_action)) {
    //   login_redirect_url = `/login?email=${encodeURIComponent(email)}&rsvp_no_action=${rsvp_no_action}`;
    // }

    // Emit global app event to handle init logics for each requested route
    this.eventEmitterService.emit({ name: 'load-app-route', value: { currentPageUrl } });
    if (hasCurrentEvent && !empty(currentEvent)) {
      if (enabled_authentication) {
        if (!is_logged_in) {
          const previouslUrl = state.url
          const replacedPreviouslUrl = previouslUrl && !empty(previouslUrl) ? previouslUrl.replace('/', '') : '';
          const queryParams: Record<string, string> = replacedPreviouslUrl && !empty(replacedPreviouslUrl) && isString(replacedPreviouslUrl) ? { returnUrl: previouslUrl } : {}
          let queryString = new URLSearchParams(queryParams).toString();
          const url = '/login' + (queryString ? '?' + queryString : '');
          this.baseService.window.location.href = url;
          return false;
        } else {
          return true;
        }
      } else {
        return true;
      }
    }
    return true;
  }

}
