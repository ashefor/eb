import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmailRequiredComponent } from './email-required.component';

describe('EmailRequiredComponent', () => {
  let component: EmailRequiredComponent;
  let fixture: ComponentFixture<EmailRequiredComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EmailRequiredComponent]
    });
    fixture = TestBed.createComponent(EmailRequiredComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
