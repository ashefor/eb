import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeSlotPreviewModalComponent } from './time-slot-preview-modal.component';

describe('TimeSlotPreviewModalComponent', () => {
  let component: TimeSlotPreviewModalComponent;
  let fixture: ComponentFixture<TimeSlotPreviewModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TimeSlotPreviewModalComponent]
    });
    fixture = TestBed.createComponent(TimeSlotPreviewModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
