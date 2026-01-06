import { trigger, state, style, transition, animate } from '@angular/animations';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ContentChildren, Input, OnInit, QueryList } from '@angular/core';
import { AccordionItemDirective } from './directives/accordion-item.directive';
import { map, merge, of } from 'rxjs';
import {DynamicObjectType} from "@self-config/types";

@Component({
  selector: 'accordion',
  templateUrl: './accordion.component.html',
  styleUrls: ['./accordion.component.scss'],
  animations: [
    trigger('contentExpansion', [
      state('expanded', style({height: '*', opacity: 1, visibility: 'visible'})),
      state('collapsed', style({height: '0px', opacity: 0, visibility: 'hidden'})),
      transition('expanded <=> collapsed',
        animate('100ms cubic-bezier(.37,1.04,.68,.98)')),
    ])
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccordionComponent implements OnInit {
expanded = new Set<number>();
@Input() collapsing = true;
@Input() showToggleIcon = true;
@Input() showFirstTab = false;
@Input() accordionActiveHeaderStyles: DynamicObjectType = {};
@Input() accordionHeaderStyles: DynamicObjectType = {};

@ContentChildren(AccordionItemDirective) items!: QueryList<AccordionItemDirective>;

  constructor(private readonly cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    if(this.showFirstTab){
      this.toggleState(0);
    }
  }

  ngAfterViewInit() {
    merge(this.items.changes, of(this.items))
      .pipe(map(() => this.items.toArray()))
      .subscribe((items) => {
        items.forEach((item, index) => {
          if (item.expanded) {
            this.expanded.add(index);
          }
        });
        this.cdr.detectChanges();
      });
 
  }

  getToggleState = (index: number) => {
    return this.toggleState.bind(this, index)
  }

  toggleState = (index: number) => {
    if (this.expanded.has(index)) {
      this.expanded.delete(index)
    } else {
      if (this.collapsing) {
        this.expanded.clear();
      }
      this.expanded.add(index);
    }
  }
}
