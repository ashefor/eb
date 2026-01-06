import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NextPageConfirmationModalComponent } from './next-page-confirmation-modal.component';

describe('NextPageConfirmationModalComponent', () => {
  let component: NextPageConfirmationModalComponent;
  let fixture: ComponentFixture<NextPageConfirmationModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NextPageConfirmationModalComponent]
    });
    fixture = TestBed.createComponent(NextPageConfirmationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
