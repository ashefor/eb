import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeSlotAccordionComponent } from './time-slot-accordion.component';

describe('TimeSlotAccordionComponent', () => {
  let component: TimeSlotAccordionComponent;
  let fixture: ComponentFixture<TimeSlotAccordionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TimeSlotAccordionComponent]
    });
    fixture = TestBed.createComponent(TimeSlotAccordionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
