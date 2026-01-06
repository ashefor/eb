import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationConfirmedModalComponent } from './registration-confirmed-modal.component';

describe('RegistrationConfirmedModalComponent', () => {
  let component: RegistrationConfirmedModalComponent;
  let fixture: ComponentFixture<RegistrationConfirmedModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RegistrationConfirmedModalComponent]
    });
    fixture = TestBed.createComponent(RegistrationConfirmedModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
