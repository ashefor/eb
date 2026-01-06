import {
  Directive,
  ElementRef,
  AfterViewInit,
  Renderer2,
  OnDestroy
} from '@angular/core';

@Directive({
  selector: '[scrollProgress]'
})
export class ScrollProgressDirective implements AfterViewInit, OnDestroy {
  private progressEl!: HTMLElement;
  private svgCircle!: SVGCircleElement;
  private circumference = 2 * Math.PI * 26; // r = 26
  private observer!: IntersectionObserver;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngAfterViewInit() {
    this.createProgressButton();
    this.setupIntersectionObserver();
    this.updateProgress(); 

    this.el.nativeElement.addEventListener('scroll', (e: any) =>
      console.log(e),
      this.updateProgress()
    );
  }

  ngOnDestroy() {
    if (this.observer) this.observer.disconnect();
  }

  // -------------------------------------------------------------
  //  Floating circular SVG button creation
  // -------------------------------------------------------------
  private createProgressButton() {
    const btn = this.renderer.createElement('div');
    this.progressEl = btn;

    this.renderer.setStyle(btn, 'position', 'fixed');
    this.renderer.setStyle(btn, 'bottom', '40px');
    this.renderer.setStyle(btn, 'right', '40px');
    this.renderer.setStyle(btn, 'width', '60px');
    this.renderer.setStyle(btn, 'height', '60px');
    this.renderer.setStyle(btn, 'cursor', 'pointer');
    this.renderer.setStyle(btn, 'z-index', '9999');
    this.renderer.setStyle(btn, 'opacity', '0');
    this.renderer.setStyle(btn, 'pointer-events', 'none');
    this.renderer.setStyle(btn, 'transition', 'opacity .25s ease, transform .25s ease');

    const svg = this.renderer.createElement('svg', 'svg');
    this.renderer.setAttribute(svg, 'width', '60');
    this.renderer.setAttribute(svg, 'height', '60');
    this.renderer.setStyle(svg, 'transform', 'rotate(-90deg)');

    // Outer yellow circle
    const bgCircle = this.renderer.createElement('circle', 'svg');
    this.renderer.setAttribute(bgCircle, 'cx', '30');
    this.renderer.setAttribute(bgCircle, 'cy', '30');
    this.renderer.setAttribute(bgCircle, 'r', '26');
    this.renderer.setAttribute(bgCircle, 'stroke', '#FFD700');
    this.renderer.setAttribute(bgCircle, 'stroke-width', '6');
    this.renderer.setAttribute(bgCircle, 'fill', 'transparent');
    this.renderer.setStyle(bgCircle, 'opacity', '0.4');

    // Progress circle
    const fgCircle = this.renderer.createElement('circle', 'svg');
    this.svgCircle = fgCircle;
    this.renderer.setAttribute(fgCircle, 'cx', '30');
    this.renderer.setAttribute(fgCircle, 'cy', '30');
    this.renderer.setAttribute(fgCircle, 'r', '26');
    this.renderer.setAttribute(fgCircle, 'stroke', '#000');
    this.renderer.setAttribute(fgCircle, 'stroke-width', '6');
    this.renderer.setAttribute(fgCircle, 'fill', 'transparent');
    this.renderer.setAttribute(fgCircle, 'stroke-dasharray', `${this.circumference}`);

    svg.appendChild(bgCircle);
    svg.appendChild(fgCircle);
    btn.appendChild(svg);

    this.renderer.appendChild(document.body, btn);

    // Scroll back to top when clicked
    btn.addEventListener('click', () => this.scrollToTop());
  }

  // -------------------------------------------------------------
  //  Show ONLY when the container is leaving the viewport
  // -------------------------------------------------------------
  private setupIntersectionObserver() {
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Container is visible → hide progress button
          this.renderer.setStyle(this.progressEl, 'opacity', '0');
          this.renderer.setStyle(this.progressEl, 'pointer-events', 'none');
        } else {
          // Leaving viewport → show progress button
          this.renderer.setStyle(this.progressEl, 'opacity', '1');
          this.renderer.setStyle(this.progressEl, 'pointer-events', 'auto');
        }
      },
      { threshold: 0.2 }
    );

    this.observer.observe(this.el.nativeElement);
  }

  // -------------------------------------------------------------
  //  Scroll progress calculation
  // -------------------------------------------------------------
  private updateProgress() {
    const container = this.el.nativeElement;

    const maxScroll = container.scrollHeight - container.clientHeight;
    const scrollTop = container.scrollTop;

    const percent = maxScroll === 0 ? 0 : scrollTop / maxScroll;
    const dashOffset = this.circumference - percent * this.circumference;

    this.renderer.setAttribute(this.svgCircle, 'stroke-dashoffset', `${dashOffset}`);
  }

  // -------------------------------------------------------------
  //  Smooth scrolling back to top
  // -------------------------------------------------------------
  private scrollToTop() {
    const container = this.el.nativeElement;

    container.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
}
