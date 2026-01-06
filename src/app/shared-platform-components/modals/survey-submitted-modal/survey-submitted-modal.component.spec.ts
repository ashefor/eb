import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveySubmittedModalComponent } from './survey-submitted-modal.component';

describe('SurveySubmittedModalComponent', () => {
  let component: SurveySubmittedModalComponent;
  let fixture: ComponentFixture<SurveySubmittedModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SurveySubmittedModalComponent]
    });
    fixture = TestBed.createComponent(SurveySubmittedModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
