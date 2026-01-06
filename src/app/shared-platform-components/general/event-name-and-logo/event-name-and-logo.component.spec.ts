import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventNameAndLogoComponent } from './event-name-and-logo.component';

describe('EventNameAndLogoComponent', () => {
  let component: EventNameAndLogoComponent;
  let fixture: ComponentFixture<EventNameAndLogoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EventNameAndLogoComponent]
    });
    fixture = TestBed.createComponent(EventNameAndLogoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
