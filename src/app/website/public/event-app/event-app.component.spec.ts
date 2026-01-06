import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventAppComponent } from './event-app.component';

describe('EventAppComponent', () => {
  let component: EventAppComponent;
  let fixture: ComponentFixture<EventAppComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EventAppComponent]
    });
    fixture = TestBed.createComponent(EventAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
