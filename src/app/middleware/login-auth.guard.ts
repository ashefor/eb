import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AppPagesAccessService } from '@self-config/services/app-pages-access.service';
import { AuthService } from '@self-config/services/auth.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';
import { empty, strToBoolean } from '@self-config/utils/auxiliary';


@Injectable({
  providedIn: 'root',
})

export class LoginAuthGuard {
  constructor(
    private authService: AuthService,
    private eventEmitterService: EventEmitterService,
    private sessionService: SessionService,
    private appPagesAccessService: AppPagesAccessService,
    private router: Router
  ) { }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean | UrlTree | Observable<boolean | UrlTree>> {
    const hasCurrentEvent = strToBoolean(await this.sessionService.getItem('hasCurrentEvent'));
    const currentPageUrl: string = state.url;
    const currentEvent = await this.sessionService.getItem('current_event');
    const is_logged_in = await this.authService.isLoggedIn();
    const queryParams = this.appPagesAccessService.extractQueryParams(currentPageUrl);
    const email = !empty(queryParams) && !empty(queryParams['email']) ? queryParams['email'] : '';
    const rsvp_no_action = !empty(queryParams) && !empty(queryParams['rsvp_no_action']) ? queryParams['rsvp_no_action'] : '';
    let home_redirect_url = '/';
    if (!empty(email) && !empty(rsvp_no_action)) {
      home_redirect_url = `/?email=${encodeURIComponent(email)}&rsvp_no_action=${rsvp_no_action}`;
    }

    // Emit global app event to handle init logics for each requested route
    this.eventEmitterService.emit({ name: 'load-app-route', value: { currentPageUrl } });
    if (hasCurrentEvent && !empty(currentEvent)) {
      if (!is_logged_in) {
        return true;
      } else {
        return this.router.navigate([home_redirect_url], {replaceUrl: true});
      }
    }
    return false;
  }
}
