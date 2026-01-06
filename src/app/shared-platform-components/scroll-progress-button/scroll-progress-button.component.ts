import { Component, Input, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';

import { Observable, Subscription } from 'rxjs';
import { ScrollProgressService } from './scroll-progress.service';

const CIRCUMFERENCE = 2 * Math.PI * 45;


@Component({
  selector: 'app-scroll-progress-button',
  templateUrl: './scroll-progress-button.component.html',
  styleUrls: ['./scroll-progress-button.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class ScrollProgressButtonComponent implements OnInit, OnDestroy {
  @Input({ required: true }) referenceSelector!: string;

  scrollState$!: Observable<{ progress: number, isVisible: boolean }>;

  private subs: Subscription = new Subscription();

  constructor(private scrollProgressService: ScrollProgressService) { }

  ngOnInit(): void {
    // Start tracking scroll progress when the component initializes
    this.scrollState$ = this.scrollProgressService.getScrollProgress(this.referenceSelector);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  /**
   * Action when the button is clicked.
   */
  onButtonClick(): void {
    this.scrollProgressService.scrollToTop();
  }

  /**
   * Calculates the stroke-dashoffset for the SVG circle based on progress.
   * @param progress The scroll progress from 0 to 100.
   */
  getStrokeDashoffset(progress: number): number {
    // 100% progress means 0 offset (full circle)
    // 0% progress means max offset (empty circle)
    return CIRCUMFERENCE - (progress / 100) * CIRCUMFERENCE;
  }
}