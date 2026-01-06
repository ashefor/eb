import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendeeSelectionComponent } from './attendee-selection.component';

describe('AttendeeSelectionComponent', () => {
  let component: AttendeeSelectionComponent;
  let fixture: ComponentFixture<AttendeeSelectionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AttendeeSelectionComponent]
    });
    fixture = TestBed.createComponent(AttendeeSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
