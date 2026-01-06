import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivitiesAttendeeFieldItemComponent } from './activities-attendee-field-item.component';

describe('ActivitiesAttendeeFieldItemComponent', () => {
  let component: ActivitiesAttendeeFieldItemComponent;
  let fixture: ComponentFixture<ActivitiesAttendeeFieldItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ActivitiesAttendeeFieldItemComponent]
    });
    fixture = TestBed.createComponent(ActivitiesAttendeeFieldItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
