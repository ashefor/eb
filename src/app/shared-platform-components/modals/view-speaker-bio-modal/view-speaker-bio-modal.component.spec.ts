import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewSpeakerBioModalComponent } from './view-speaker-bio-modal.component';

describe('ViewSpeakerBioModalComponent', () => {
  let component: ViewSpeakerBioModalComponent;
  let fixture: ComponentFixture<ViewSpeakerBioModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ViewSpeakerBioModalComponent]
    });
    fixture = TestBed.createComponent(ViewSpeakerBioModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
