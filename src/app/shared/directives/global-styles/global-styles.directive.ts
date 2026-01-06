import { Directive, ElementRef, HostListener, Input, Renderer2, OnInit, OnChanges, SimpleChanges, OnDestroy, AfterViewInit } from '@angular/core';
import { BaseService } from '@self-config/services/base.service';
import { DynamicObjectType } from '@self-config/types';
import { empty, isObject, isUndefined } from '@self-config/utils/auxiliary';

@Directive({
    selector: '[appGlobalStyles]'
})

export class GlobalStylesDirective implements OnInit, OnChanges, OnDestroy, AfterViewInit {
    @Input('global_styles') globalStyles: DynamicObjectType = {};
    @Input('content_styles') contentStyles: DynamicObjectType = {};
    @Input('mobile_content_styles') mobileContentStyles: DynamicObjectType = {};
    @Input('fallback_content_styles') fallBackContentStyles: DynamicObjectType = {};
    @Input('lasted_updated_global_styling') lastedUpdatedGlobalStyling: number = 0;
    @Input('current_template_last_updated') currentTemplateLastUpdated: number = 0;
    @Input('content_style_key') contentStyleKey: string = '';
    @Input('clear_existing_styles') clearExistingStyles: boolean = true;
    @Input('data-global_style_color') dataGlobalStyleColor: string = '';
    @Input('data-global_style_background') dataGlobalStyleBackground: string = '';
    @Input('data-global_style_border_color') dataGlobalStyleBorderColor: string = '';
    @Input('data-global_style_font_family') dataGlobalStyleFontFamily: string = '';
    @Input('element_class') elementClass: string = '';
    @Input('element_id') elementId: string = '';
    @Input('element_tag') elementTag: string = '';
    @Input('mobile_breakpoint') mobileBreakpoint: number = 768;

    private mutationObserver: MutationObserver | null = null;

    constructor(
        private elementRef: ElementRef,
        private renderer: Renderer2
    ) {}

    ngOnInit(): void {
        this.initMutationObserver();
        this.updateTemplateElementsWithSavedContentStyles();
        this.updateTemplateElementStylesWithGlobalStyles();
    }

    ngOnChanges(changes: SimpleChanges) {
        this.updateTemplateElementsWithSavedContentStyles();
        this.updateTemplateElementStylesWithGlobalStyles();
    }

    ngOnDestroy(): void {
        if (this.mutationObserver) {
            this.mutationObserver.disconnect();
        }
    }

    // removed for now, would add back when needed
    // @HostListener('window:resize')
    // onResize(): void {
    //     this.updateTemplateElementsWithSavedContentStyles();
    // }

    private isMobileView(): boolean {
        return window.innerWidth <= this.mobileBreakpoint;
    }
    
    ngAfterViewInit(): void {
        this.initMutationObserver();
        this.updateTemplateElementsWithSavedContentStyles();
        this.updateTemplateElementStylesWithGlobalStyles();
    }

    private updateTemplateElementsWithSavedContentStyles(): void {
        try {
            let elementStyles: DynamicObjectType = {};
            const targetElement = this.getTargetElement() || this.elementRef.nativeElement;
            if (this.clearExistingStyles) {
                this.removeStylesFromElement(targetElement);
            }
            if (
                (empty(this.contentStyles) && empty(this.fallBackContentStyles)) ||
                empty(this.contentStyleKey)
            ) {
                return;
            }
            
            // removed for now, would add back when needed
            // const styleSource = this.isMobileView() ? this.mobileContentStyles : this.contentStyles;
            const styleSource = this.contentStyles;

            if (
                !empty(styleSource) &&
                !empty(styleSource[this.contentStyleKey]) &&
                isObject(styleSource[this.contentStyleKey])
            ) {
                elementStyles = styleSource[this.contentStyleKey];
            }
            if (
                empty(elementStyles) &&
                !empty(this.fallBackContentStyles) &&
                !empty(this.fallBackContentStyles[this.contentStyleKey]) &&
                isObject(this.fallBackContentStyles[this.contentStyleKey])
            ) {
                elementStyles = this.fallBackContentStyles[this.contentStyleKey];
            }

            if (!empty(elementStyles)) {
                this.applyStylesToElement(targetElement, elementStyles);
            } else {
                this.removeStylesFromElement(targetElement);
            }
        } catch (e) {
            console.error('An error occurred updating template element with saved content styles Ref: ', e);
        }
    }

    private removeStylesFromElement(element: HTMLElement): void {
        try {
            this.renderer.removeStyle(element, 'border-color');
            this.renderer.removeStyle(element, 'border-style');
            this.renderer.removeStyle(element, 'border-width');
            this.renderer.removeStyle(element, 'border');
            this.renderer.removeStyle(element, 'border-radius');
            this.renderer.removeStyle(element, 'background');
            this.renderer.removeStyle(element, 'color');
            this.renderer.removeStyle(element, 'font-family');
            this.renderer.removeStyle(element, 'font-size');
            this.renderer.removeStyle(element, 'font-weight');
        } catch (e) {
            console.error('An error occurred removing styles from element Ref: ', e);
        }
    }

    private updateTemplateElementStylesWithGlobalStyles(): void {
        try {
            let globalElementCSS: DynamicObjectType = {};
            if (empty(this.globalStyles)) {
                return;
            }
            if (!empty(this.globalStyles['lasted_updated_global_styling'])) {
                if (empty(this.lastedUpdatedGlobalStyling)) {
                    this.lastedUpdatedGlobalStyling = this.globalStyles['lasted_updated_global_styling'];
                }
                try {
                    delete this.globalStyles['lasted_updated_global_styling'];
                } catch (err) {
                    console.error('An error occurred deleting `lasted_updated_global_styling` key', err);
                }
            }
            const applyGlobalStyles = this.canApplyGlobalSettings();
            if (!applyGlobalStyles) {
                return;
            }

            const keys = Object.keys(this.globalStyles);
            for (let i = 0; i < keys.length; i++) {
                const styleProperty = keys[i];
                const styleValue = this.globalStyles[styleProperty];

                if (!empty(styleValue)) {
                    if (!empty(this.dataGlobalStyleColor) && this.dataGlobalStyleColor === styleProperty) {
                        globalElementCSS['color'] = styleValue;
                    }
                    if (!empty(this.dataGlobalStyleBackground) && this.dataGlobalStyleBackground === styleProperty) {
                        globalElementCSS['background'] = styleValue;
                    }
                    if (!empty(this.dataGlobalStyleBorderColor) && this.dataGlobalStyleBorderColor === styleProperty) {
                        globalElementCSS['border'] = styleValue;
                    }
                    if (!empty(this.dataGlobalStyleFontFamily) && this.dataGlobalStyleFontFamily === styleProperty) {
                        globalElementCSS['font-family'] = styleValue;
                    }
                }
            }

            const targetElement = this.getTargetElement() || this.elementRef.nativeElement;

            if (!empty(globalElementCSS)) {
                this.applyStylesToElement(targetElement, globalElementCSS);
            } else {
                this.removeStylesFromElement(targetElement);
            }
        } catch (e) {
            console.error('An error occurred updating template element with global styles Ref: ', e);
        }
    }

    private canApplyGlobalSettings(): boolean {
        try {
            let applyGlobalStyles: boolean = false;
            if (!isUndefined(this.currentTemplateLastUpdated) || (this.currentTemplateLastUpdated === 0)) {
                applyGlobalStyles = true;

                if (
                    !isUndefined(this.lastedUpdatedGlobalStyling) &&
                    (
                        this.currentTemplateLastUpdated > this.lastedUpdatedGlobalStyling
                    )
                ) {
                    applyGlobalStyles = false;
                }
            }
            return applyGlobalStyles
        } catch (e) {
            console.error('An error occurred checking can apply global settings Ref: ', e);
            return false;
        }
    }

    private applyStylesToElement(element: HTMLElement, styles: DynamicObjectType) {
        try {
            Object.keys(styles).forEach(styleProperty => {
                const styleValue = styles[styleProperty];
                if (!empty(styleValue)) {
                    if (['border', 'border-color'].includes(styleProperty)) {
                        this.renderer.setStyle(element, 'border-color', styleValue);
                        this.renderer.setStyle(element, 'border-style', 'solid');
                        this.renderer.setStyle(element, 'border-width', '1px');
                    } else {
                        this.renderer.setStyle(element, styleProperty, styleValue);
                    }
                } else {
                    if (['border', 'border-color'].includes(styleProperty)) {
                        this.renderer.setStyle(element, 'border', 'none');
                    }
                }
            });
        } catch (e) {
            console.error('An error occurred trying to apply styles to element Ref: ', e);
        }
    }

    private getTargetElement(): HTMLElement {
        if (empty(this.elementClass) && empty(this.elementId) && empty(this.elementTag)) {
            return this.elementRef.nativeElement;
        }

        const selector = !empty(this.elementClass)
        ? `.${this.elementClass}`
        : !empty(this.elementId)
        ? `#${this.elementId}`
        : this.elementTag;

        const childElement: HTMLElement = this.elementRef.nativeElement.querySelector(selector)
        return childElement ?? this.elementRef.nativeElement;
    }

    private initMutationObserver(): void {
        if (!this.elementRef?.nativeElement) return;
      
        this.mutationObserver = new MutationObserver(mutations => {
            let shouldUpdate = false;
        
            for (const mutation of mutations) {
                if (
                    mutation.type === 'attributes' &&
                    [
                        'data-global_style_color',
                        'data-global_style_background',
                        'data-global_style_border_color',
                        'data-global_style_font_family'
                    ].includes(mutation.attributeName || '')
                ) {
                    shouldUpdate = true;
                    break;
                }
            }
        
            if (shouldUpdate) {
                this.updateTemplateElementStylesWithGlobalStyles();
            }
        });
      
        this.mutationObserver.observe(this.elementRef.nativeElement, {
            attributes: true,
            attributeFilter: [
                'data-global_style_color',
                'data-global_style_background',
                'data-global_style_border_color',
                'data-global_style_font_family'
            ]
        });
    }
}