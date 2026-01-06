import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';
import { ApiService } from 'src/app/services/api.service';
import { empty, isObject } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-add-to-calendar',
  templateUrl: './add-to-calendar.component.html',
  styleUrls: ['./add-to-calendar.component.css']
})
export class AddToCalendarComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<boolean>();
  constructor(private apiService: ApiService, private eventEmitterService: EventEmitterService, private route: ActivatedRoute, private sessionStore: SessionService, private router: Router, private baseService: BaseService) { }


  async ngOnInit(): Promise<void> {
    this.route.queryParams.subscribe(async (params: Params) => {
      const user = params['user'];
      const unique_hash = params['unique_hash'];
      const type = params['type'];
      const calendarParams = await this.sessionStore.getItem('add-to-calendar')
      this.router.navigate(['.'], { relativeTo: this.route });
      if ((!empty(user) || !empty(unique_hash)) && !empty(type)) {
        const calendarParams = {
          user: user ? user: unique_hash,
          type: type
        }
        await this.sessionStore.setItem('add-to-calendar', calendarParams);
      } else if (!empty(calendarParams) && isObject(calendarParams) && !empty(calendarParams.user) && !empty(calendarParams.type)) {
        this.addToCalendar(calendarParams.user, calendarParams.type);
      }
    })
  }

  ngOnDestroy(): void {
    this.destroy$.next(false);
    this.destroy$.complete();
    this.sessionStore.removeItem('add-to-calendar')
  }

  addToCalendar(user: string, type: string) {
    const params = {
      user: user,
      type: type
    }
    const urlParams = this.baseService.serializeParams(params);
    this.apiService.add_to_calendar(urlParams).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (!empty(response)) {
          if (type === 'ical' || type === 'outlook') {
            this.downloadCalendar('calendar.ics', response)
          } else {
            const parsedResponse = JSON.parse(response);
            if (!empty(parsedResponse) && !empty(parsedResponse.data)) {
              window.open(parsedResponse.data, '_blank');
            }
          }
          setTimeout(() => {
            this.router.navigate(['/'], {replaceUrl: true})
          }, 3000);
        }
      }, error: ({error}) => {
        let postErrors = null;
        if (error && error.errors && error.errors.errors && isObject(error.errors.errors)) {
          postErrors = error.errors.errors;
        } else if (error && error.errors && isObject(error.errors)) {
          postErrors = error.errors;
        } else {
          postErrors = JSON.parse(error);
        }
        this.eventEmitterService.emit({
          name: "display-errors",
          value: { errors: postErrors }
        })
      }
    })
  }

  downloadCalendar(filename: string, text: string) {
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text))
    element.setAttribute('download', filename)
    element.setAttribute('target', '_blank')
    element.style.display = 'none'
    element.click()
  }
}
