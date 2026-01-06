import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendeeSelectionCardComponent } from './attendee-selection-card.component';

describe('AttendeeSelectionCardComponent', () => {
  let component: AttendeeSelectionCardComponent;
  let fixture: ComponentFixture<AttendeeSelectionCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AttendeeSelectionCardComponent]
    });
    fixture = TestBed.createComponent(AttendeeSelectionCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
