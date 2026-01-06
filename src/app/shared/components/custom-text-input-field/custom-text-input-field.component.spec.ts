import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomTextInputFieldComponent } from './custom-text-input-field.component';

describe('CustomTextInputFieldComponent', () => {
  let component: CustomTextInputFieldComponent;
  let fixture: ComponentFixture<CustomTextInputFieldComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CustomTextInputFieldComponent]
    });
    fixture = TestBed.createComponent(CustomTextInputFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
