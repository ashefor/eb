import { Injectable, NgZone } from '@angular/core';
import { fromEvent, merge, Observable } from 'rxjs';
import { map, throttleTime, startWith, distinctUntilChanged } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ScrollProgressService {
  private readonly THROTTLE_MS = 50;

  constructor(private ngZone: NgZone) { }

  /**
   * Returns an Observable of the scroll progress (0-100) and visibility state.
   * @param referenceSelector The CSS selector (e.g., '#content-start' or '.ref-class')
   * of the element that defines the start of the scrollable area.
   */
 getScrollProgress(referenceSelector: string): Observable<{ progress: number, isVisible: boolean }> {
    return this.ngZone.runOutsideAngular(() => {
      

      const scroll$ = fromEvent(window, 'scroll');


      const resize$ = new Observable<void>(observer => {
        const resizeObserver = new ResizeObserver(() => observer.next());
        resizeObserver.observe(document.body);

        return () => resizeObserver.disconnect();
      });

      return merge(scroll$, resize$).pipe(
        startWith(null),
        throttleTime(this.THROTTLE_MS, undefined, { leading: true, trailing: true }),
        map(() => this.calculateProgressAndVisibility(referenceSelector)),
        distinctUntilChanged((prev, curr) => 
          prev.progress === curr.progress && prev.isVisible === curr.isVisible
        )
      );
    });
  }

  /**
   * Calculates the current scroll progress and if the reference element is visible.
   */
  /**
   * Calculates the current scroll progress and if the reference element is visible.
   */
  private calculateProgressAndVisibility(referenceSelector: string): { progress: number, isVisible: boolean } {
    const referenceEl = document.querySelector(referenceSelector);
    let isVisible = false;
    let progress = 0;

    if (referenceEl) {
      const rect = referenceEl.getBoundingClientRect();
      isVisible = rect.top < 0; 
      
      const scrollTop = window.scrollY;
      // Total scrollable height from the document's perspective
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

      const scrollStart = (referenceEl as HTMLElement).offsetTop;

      // The scrollable distance to cover after passing the reference point
      const effectiveScrollHeight = scrollHeight - scrollStart;

      if (effectiveScrollHeight > 0 && scrollTop > scrollStart) {
        // Calculate progress based on scroll distance past the reference element
        progress = Math.min(100, (scrollTop - scrollStart) / effectiveScrollHeight * 100);
      } else if (scrollTop >= scrollHeight) {
        // Handle the absolute bottom of the page
        progress = 100;
      } else {
        // Before the reference element
        progress = 0;
      }
    } else {
      // If the reference element is not found, assume it's visible for safety (or set to false)
      // Setting to false here is safer to prevent a button from appearing unexpectedly.
      isVisible = false; 
    }

    progress = Math.max(0, Math.min(100, progress));

    return { progress: Math.floor(progress), isVisible };
  }

  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
}