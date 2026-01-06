import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpeakerItemComponent } from './speaker-item.component';

describe('SpeakerItemComponent', () => {
  let component: SpeakerItemComponent;
  let fixture: ComponentFixture<SpeakerItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SpeakerItemComponent]
    });
    fixture = TestBed.createComponent(SpeakerItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
