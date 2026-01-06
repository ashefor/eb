import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { EventData } from '@self-config/services/event.class';
import { EventEmitterService } from '@self-config/services/event.emitter.service';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { SessionService } from '@self-config/services/session.service';
import { empty, isArray } from '@self-config/utils/auxiliary/check-types';

@Component({
  selector: 'app-faqs',
  templateUrl: './faqs.component.html',
  styleUrls: ['./faqs.component.css']
})
export class FaqsComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('faqContainerRef', {read: ElementRef, static: true}) faqContainerRef?: ElementRef;
  globalEventData: any;
  faqs: {[key: string]: string}[] = [];
  isFetching = false;
  private readonly destroy$ = new Subject<void>();
  constructor(private httpReqService: HttpRequestService, private eventEmitterService: EventEmitterService, private sessionStore: SessionService) {
  }

  ngOnInit(): void {
    this.fetchFaqs();
  }

  ngAfterViewInit(): void {

  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fetchFaqs() {
    this.isFetching = true;
    this.eventEmitterService.emit(new EventData('use-interceptor-loader', false));
    this.httpReqService.get('/faqs')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.data && !empty(response.data) && !empty(response.data.current_event_faq) && isArray(response.data.current_event_faq)) {
            this.faqs = response.data.current_event_faq;
          } else {
            this.faqs = [];
          }
          this.isFetching = false;
        }, error: () => {
          this.faqs = [];
          this.isFetching = false;
        }
      });
  }
}
