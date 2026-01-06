import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrintScheduleReviewComponent } from './print-schedule-review.component';

describe('PrintScheduleReviewComponent', () => {
  let component: PrintScheduleReviewComponent;
  let fixture: ComponentFixture<PrintScheduleReviewComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PrintScheduleReviewComponent]
    });
    fixture = TestBed.createComponent(PrintScheduleReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
