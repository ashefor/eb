import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GuestWaiverLoginAccessCodeComponent } from './guest-waiver-login-access-code.component';

describe('GuestWaiverLoginAccessCodeComponent', () => {
  let component: GuestWaiverLoginAccessCodeComponent;
  let fixture: ComponentFixture<GuestWaiverLoginAccessCodeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GuestWaiverLoginAccessCodeComponent]
    });
    fixture = TestBed.createComponent(GuestWaiverLoginAccessCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
