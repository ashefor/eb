import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WaiverSubmittedModalComponent } from './waiver-submitted-modal.component';

describe('WaiverSubmittedModalComponent', () => {
  let component: WaiverSubmittedModalComponent;
  let fixture: ComponentFixture<WaiverSubmittedModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [WaiverSubmittedModalComponent]
    });
    fixture = TestBed.createComponent(WaiverSubmittedModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
