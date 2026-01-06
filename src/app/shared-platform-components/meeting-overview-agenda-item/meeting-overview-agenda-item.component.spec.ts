import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingOverviewAgendaItemComponent } from './MeetingOverviewAgendaItemComponent';

describe('MeetingOverviewAgendaItemComponent', () => {
  let component: MeetingOverviewAgendaItemComponent;
  let fixture: ComponentFixture<MeetingOverviewAgendaItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MeetingOverviewAgendaItemComponent]
    });
    fixture = TestBed.createComponent(MeetingOverviewAgendaItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
