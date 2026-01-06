import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '@self-config/services/auth.service';
import { SessionService } from '@self-config/services/session.service';
import { empty, isObject } from '@self-config/utils/auxiliary';


@Injectable({
  providedIn: 'root',
})

export class WaiverLoggedInAuthGuard {
  constructor(
    private authService: AuthService,
    private sessionService: SessionService,
    private router: Router
  ) { }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean | UrlTree | Observable<boolean | UrlTree>> {
    const userSession = await this.sessionService.getItem(this.sessionService.authSessionUserKey);
    const logged_in_attendee_id = !empty(userSession) && isObject(userSession) ? userSession['logged_in_attendee_id'] : '';
    const hasMainAttendeeIDInSession = await this.authService.hasMainAttendeeIDInSession();
    if (hasMainAttendeeIDInSession && !empty(logged_in_attendee_id)) {
      this.router.navigate(['/waiver'], { replaceUrl: true });
      return false
    }
    return true
  }
}
