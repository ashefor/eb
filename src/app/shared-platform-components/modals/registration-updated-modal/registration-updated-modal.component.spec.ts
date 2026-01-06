import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationUpdatedModalComponent } from './registration-updated-modal.component';

describe('RegistrationUpdatedModalComponent', () => {
  let component: RegistrationUpdatedModalComponent;
  let fixture: ComponentFixture<RegistrationUpdatedModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RegistrationUpdatedModalComponent]
    });
    fixture = TestBed.createComponent(RegistrationUpdatedModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
