import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RsvpNoComponent } from './rsvp-no.component';

describe('RsvpNoComponent', () => {
  let component: RsvpNoComponent;
  let fixture: ComponentFixture<RsvpNoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RsvpNoComponent]
    });
    fixture = TestBed.createComponent(RsvpNoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
