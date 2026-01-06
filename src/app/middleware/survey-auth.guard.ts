import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '@self-config/services/auth.service';
import { SessionService } from '@self-config/services/session.service';
import { empty } from '@self-config/utils/auxiliary';


@Injectable({
  providedIn: 'root'
})

export class SurveyAuthGuard {
  constructor(
    private authService: AuthService,
    private sessionService: SessionService,
    private router: Router
  ) { }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean | UrlTree | Observable<boolean | UrlTree>> {
    const survey_id = await this.sessionService.getItem('survey_id');
    const email = route.queryParams['email'];
    const survey_id_from_params = route.queryParams['survey_id'];
    const queryParams = {...(email ? { email } : {}), ...(survey_id ? { survey_id: survey_id_from_params } : {})};
    const hasMainAttendeeIDInSession = await this.authService.hasMainAttendeeIDInSession();
    if (!empty(survey_id) && hasMainAttendeeIDInSession) {
      return true
    }

    this.router.navigate(['/survey_login'], { queryParams });
    return false
  }
}
