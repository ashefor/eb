import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationSavedModalComponent } from './registration-saved-modal.component';

describe('RegistrationSavedModalComponent', () => {
  let component: RegistrationSavedModalComponent;
  let fixture: ComponentFixture<RegistrationSavedModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RegistrationSavedModalComponent]
    });
    fixture = TestBed.createComponent(RegistrationSavedModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
