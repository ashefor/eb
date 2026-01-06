import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrintAgendaComponent } from './print-agenda.component';

describe('PrintAgendaComponent', () => {
  let component: PrintAgendaComponent;
  let fixture: ComponentFixture<PrintAgendaComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PrintAgendaComponent]
    });
    fixture = TestBed.createComponent(PrintAgendaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
