import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TwoFactorSetupStepOneModalComponent } from './two-factor-setup-step-one-modal.component';

describe('TwoFactorSetupStepOneModalComponent', () => {
  let component: TwoFactorSetupStepOneModalComponent;
  let fixture: ComponentFixture<TwoFactorSetupStepOneModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TwoFactorSetupStepOneModalComponent]
    });
    fixture = TestBed.createComponent(TwoFactorSetupStepOneModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
