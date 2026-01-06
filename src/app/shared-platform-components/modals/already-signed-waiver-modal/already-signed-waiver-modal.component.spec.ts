import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlreadySignedWaiverModalComponent } from './already-signed-waiver-modal.component';

describe('AlreadySignedWaiverModalComponent', () => {
  let component: AlreadySignedWaiverModalComponent;
  let fixture: ComponentFixture<AlreadySignedWaiverModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AlreadySignedWaiverModalComponent]
    });
    fixture = TestBed.createComponent(AlreadySignedWaiverModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
