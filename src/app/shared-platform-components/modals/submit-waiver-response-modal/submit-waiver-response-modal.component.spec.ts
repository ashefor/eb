import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitWaiverResponseModalComponent } from './submit-waiver-response-modal.component';

describe('SubmitWaiverResponseModalComponent', () => {
  let component: SubmitWaiverResponseModalComponent;
  let fixture: ComponentFixture<SubmitWaiverResponseModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SubmitWaiverResponseModalComponent]
    });
    fixture = TestBed.createComponent(SubmitWaiverResponseModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
