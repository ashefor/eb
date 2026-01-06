import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivitiesAgendaItemComponent } from './activities-agenda-item.component';

describe('ActivitiesAgendaItemComponent', () => {
  let component: ActivitiesAgendaItemComponent;
  let fixture: ComponentFixture<ActivitiesAgendaItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ActivitiesAgendaItemComponent]
    });
    fixture = TestBed.createComponent(ActivitiesAgendaItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
