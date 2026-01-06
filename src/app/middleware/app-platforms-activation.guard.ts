
import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
} from '@angular/router';
import {strToBoolean} from "@self-config/utils/auxiliary";
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';

@Injectable({
  providedIn: 'root'
})
export class AppPlatformsActivationGuard {

  constructor(
    private router: Router,
    private sessionStore: SessionService,
    private eventEmitterService: EventEmitterService
  ) {}

 async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ):
    Promise<boolean>
  {

    const hasCurrentEvent = strToBoolean(await this.sessionStore.getItem('hasCurrentEvent'));
    const currentPageUrl:string = state.url;

    //Emit global app event to handle init logics for each requested route
    this.eventEmitterService.emit({name: 'load-app-route', value: {currentPageUrl}} )
    if(hasCurrentEvent){
      if(currentPageUrl==="/coming-soon"){
        return this.router.navigate(['/']);
      }
    }
    return true;
  }

}
