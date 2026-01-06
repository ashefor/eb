import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomRadioCheckboxFieldComponent } from './custom-radio-checkbox-field.component';

describe('CustomRadioCheckboxFieldComponent', () => {
  let component: CustomRadioCheckboxFieldComponent;
  let fixture: ComponentFixture<CustomRadioCheckboxFieldComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CustomRadioCheckboxFieldComponent]
    });
    fixture = TestBed.createComponent(CustomRadioCheckboxFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
