import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddToCalendarComponent } from './add-to-calendar.component';

describe('AddToCalendarComponent', () => {
  let component: AddToCalendarComponent;
  let fixture: ComponentFixture<AddToCalendarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddToCalendarComponent]
    });
    fixture = TestBed.createComponent(AddToCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
