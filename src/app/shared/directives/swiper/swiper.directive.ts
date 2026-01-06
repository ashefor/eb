import { AfterViewInit, Directive, ElementRef, Input } from '@angular/core';
import { SwiperOptions } from 'swiper/types/swiper-options';
import { SwiperContainer, register } from 'swiper/element/bundle';
import { BaseService } from '@self-config/services/base.service';

register();

@Directive({
    selector: '[swiperElement]'
})
export class SwiperDirective implements AfterViewInit {
    @Input('config')
    config?: SwiperOptions;

    constructor(private element: ElementRef<SwiperContainer>, private baseService: BaseService) {
    }

    ngAfterViewInit(): void {
        if (this.baseService.isBrowserRequest) {
            Object.assign(this.element.nativeElement, this.config)
            this.element.nativeElement.initialize();
        }
    }
}
