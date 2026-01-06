import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingOverviewContainerComponent } from './meeting-overview-container.component';

describe('MeetingOverviewContainerComponent', () => {
  let component: MeetingOverviewContainerComponent;
  let fixture: ComponentFixture<MeetingOverviewContainerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MeetingOverviewContainerComponent]
    });
    fixture = TestBed.createComponent(MeetingOverviewContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
