import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgendaDailyItemComponent } from './agenda-daily-item.component';

describe('AgendaDailyItemComponent', () => {
  let component: AgendaDailyItemComponent;
  let fixture: ComponentFixture<AgendaDailyItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AgendaDailyItemComponent]
    });
    fixture = TestBed.createComponent(AgendaDailyItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
