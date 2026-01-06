import { Directive, HostListener, Input } from '@angular/core';
import { ScrollManagerDirective } from './scroll-manager.directive';
import { Router } from '@angular/router';

@Directive({
  selector: '[appScrollAnchor]',
})
export class ScrollAnchorDirective {
  @Input('appScrollAnchor') id!: string | number;

  constructor(private manager: ScrollManagerDirective, private router: Router) {}

  @HostListener('click')
  scroll() {
    this.router.navigate(['/']).then(() => {
      setTimeout(() => {
        this.manager.scroll(this.id)
      });
    });
  }
}
