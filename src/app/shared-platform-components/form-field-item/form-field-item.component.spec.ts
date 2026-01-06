import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormFieldItemComponent } from './form-field-item.component';

describe('FormFieldItemComponent', () => {
  let component: FormFieldItemComponent;
  let fixture: ComponentFixture<FormFieldItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FormFieldItemComponent]
    });
    fixture = TestBed.createComponent(FormFieldItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
