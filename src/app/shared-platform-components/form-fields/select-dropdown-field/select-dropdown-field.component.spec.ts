import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectDropdownFieldComponent } from './select-dropdown-field.component';

describe('SelectDropdownFieldComponent', () => {
  let component: SelectDropdownFieldComponent;
  let fixture: ComponentFixture<SelectDropdownFieldComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SelectDropdownFieldComponent]
    });
    fixture = TestBed.createComponent(SelectDropdownFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
