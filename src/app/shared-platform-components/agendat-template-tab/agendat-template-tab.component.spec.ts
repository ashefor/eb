import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgendatTemplateTabComponent } from './agendat-template-tab.component';

describe('AgendatTemplateTabComponent', () => {
  let component: AgendatTemplateTabComponent;
  let fixture: ComponentFixture<AgendatTemplateTabComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AgendatTemplateTabComponent]
    });
    fixture = TestBed.createComponent(AgendatTemplateTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
