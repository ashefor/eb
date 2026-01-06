import { Directive, ElementRef, HostListener, Input, Renderer2, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { empty, strtolower } from '@self-config/utils/auxiliary';

@Directive({
    selector: '[appAutoAdjustBackground]'
})
export class AutoAdjustBackgroundDirective implements OnInit, OnChanges {
    @Input('data-uploaded_image_width') originalImageWidth!: number;
    @Input('data-uploaded_image_height') originalImageHeight!: number;
    @Input('data-image_background_selector') targetElementSelector!: string;
    @Input('data-background_type') backgroundType!: string;

    private observer: MutationObserver | null = null;

    constructor(private el: ElementRef, private renderer: Renderer2) {}

    ngOnInit() {
        this.adjustBackgroundHeight();
        this.observeBackgroundChanges();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (
            changes['originalImageWidth'] || 
            changes['originalImageHeight'] || 
            changes['targetElementSelector']
        ) {
            this.adjustBackgroundHeight();
        }
    }

    @HostListener('window:resize')
    onResize() {
        this.adjustBackgroundHeight();
    }

    private adjustBackgroundHeight() {
        if (!this.originalImageWidth || !this.originalImageHeight) return;
        if (!empty(this.backgroundType) && strtolower(this.backgroundType) !== 'image') return;
        const containerElement = document.querySelector(this.targetElementSelector) as HTMLElement;
        if (!containerElement) return;
        const containerWidth = containerElement.clientWidth;
        if (containerWidth > 0) {
            const newHeight = this.getNewImageHeight(this.originalImageWidth, this.originalImageHeight, containerWidth);
            this.renderer.setStyle(containerElement, 'min-height', `${newHeight}px`);
        }
    }

    private getNewImageHeight(originalWidth: number, originalHeight: number, newWidth: number): number {
        const aspectRatio = originalHeight / originalWidth;
        return Math.round(newWidth * aspectRatio);
    }

    private observeBackgroundChanges() {
        if (!this.targetElementSelector) return;
        const containerElement = document.querySelector(this.targetElementSelector) as HTMLElement;
        if (!containerElement) return;

        this.observer = new MutationObserver(() => {
            this.adjustBackgroundHeight();
        });

        this.observer.observe(containerElement, {
            attributes: true,
            attributeFilter: ['style'], // Watch for changes in 'style' attributes
        });
    }

    ngOnDestroy() {
        if (this.observer) {
            this.observer.disconnect();
        }
    }
}
