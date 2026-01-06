import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingOverviewDailyItemComponent } from './meeting-overview-daily-item.component';

describe('MeetingOverviewDailyItemComponent', () => {
  let component: MeetingOverviewDailyItemComponent;
  let fixture: ComponentFixture<MeetingOverviewDailyItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MeetingOverviewDailyItemComponent]
    });
    fixture = TestBed.createComponent(MeetingOverviewDailyItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
