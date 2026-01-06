import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainAttendeeWaiverComponent } from './main-attendee-waiver.component';

describe('MainAttendeeWaiverComponent', () => {
  let component: MainAttendeeWaiverComponent;
  let fixture: ComponentFixture<MainAttendeeWaiverComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MainAttendeeWaiverComponent]
    });
    fixture = TestBed.createComponent(MainAttendeeWaiverComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
