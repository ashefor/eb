import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomMultilineInputFieldComponent } from './custom-multiline-input-field.component';

describe('CustomMultilineInputFieldComponent', () => {
  let component: CustomMultilineInputFieldComponent;
  let fixture: ComponentFixture<CustomMultilineInputFieldComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CustomMultilineInputFieldComponent]
    });
    fixture = TestBed.createComponent(CustomMultilineInputFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
