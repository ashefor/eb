import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadioCheckboxFieldComponent } from './radio-checkbox-field.component';

describe('RadioCheckboxFieldComponent', () => {
  let component: RadioCheckboxFieldComponent;
  let fixture: ComponentFixture<RadioCheckboxFieldComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RadioCheckboxFieldComponent]
    });
    fixture = TestBed.createComponent(RadioCheckboxFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
