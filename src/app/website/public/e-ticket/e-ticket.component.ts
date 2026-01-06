import { Component, OnDestroy, OnInit } from '@angular/core';
import { SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { SessionService } from '@self-config/services/session.service';
import { ApiService } from 'src/app/services/api.service';
import { empty, isObject, isString, trim } from '@self-config/utils/auxiliary';

@Component({
  selector: 'app-e-ticket',
  templateUrl: './e-ticket.component.html',
  styleUrls: ['./e-ticket.component.css']
})
export class ETicketComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<boolean>();
  templateBody: SafeHtml = '';
  constructor(private apiService: ApiService, private sessionStore: SessionService, private eventEmitterService: EventEmitterService, private route: ActivatedRoute, private router: Router, private baseService: BaseService) {}

  async ngOnInit(): Promise<void> {
    this.route.queryParams.subscribe(async (params: Params) => {
      const unique_hash = params['user'];
      const user = await this.sessionStore.getItem('e-ticket-user')
      if (!empty(unique_hash)) {
        await this.sessionStore.setItem('e-ticket-user', unique_hash);
        this.router.navigate(['.'], {relativeTo: this.route});
      } else if (!empty(user)) {
        this.viewTicket(user);
      }
    })
  }

  ngOnDestroy(): void {
    this.sessionStore.removeItem('e-ticket-user');
    this.destroy$.next(false);
    this.destroy$.complete();
  }

  viewTicket(unique_hash: string) {
    const params = {
      user_hash : unique_hash,
      email_name:  "Confirmation E-Ticket"
    }
    this.apiService.view_e_ticket(params).pipe(takeUntil(this.destroy$)).subscribe({
      next: ({data}) => {
        if (!empty(data) && isObject(data) && !empty(data.template)) {
          if (isString(trim(data.template))) {
            this.templateBody = data.template
          };
        }
      },
      error: ({error}) => {
        this.eventEmitterService.emit({
          name: "display-errors",
          value: { errors: error }
        })
      }
    })
  }
}
