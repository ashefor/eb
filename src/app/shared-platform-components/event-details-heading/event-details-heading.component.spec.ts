import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventDetailsHeadingComponent } from './event-details-heading.component';

describe('EventDetailsHeadingComponent', () => {
  let component: EventDetailsHeadingComponent;
  let fixture: ComponentFixture<EventDetailsHeadingComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EventDetailsHeadingComponent]
    });
    fixture = TestBed.createComponent(EventDetailsHeadingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
