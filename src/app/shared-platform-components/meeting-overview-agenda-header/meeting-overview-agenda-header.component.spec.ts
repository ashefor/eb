import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingOverviewAgendaHeaderComponent } from './meeting-overview-agenda-header.component';

describe('MeetingOverviewAgendaHeaderComponent', () => {
  let component: MeetingOverviewAgendaHeaderComponent;
  let fixture: ComponentFixture<MeetingOverviewAgendaHeaderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MeetingOverviewAgendaHeaderComponent]
    });
    fixture = TestBed.createComponent(MeetingOverviewAgendaHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
