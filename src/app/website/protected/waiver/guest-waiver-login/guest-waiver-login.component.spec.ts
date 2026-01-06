import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GuestWaiverLoginComponent } from './guest-waiver-login.component';

describe('GuestWaiverLoginComponent', () => {
  let component: GuestWaiverLoginComponent;
  let fixture: ComponentFixture<GuestWaiverLoginComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GuestWaiverLoginComponent]
    });
    fixture = TestBed.createComponent(GuestWaiverLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
