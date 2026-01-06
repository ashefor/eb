import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiLineTextInputFieldComponent } from './multi-line-text-input-field.component';

describe('MultiLineTextInputFieldComponent', () => {
  let component: MultiLineTextInputFieldComponent;
  let fixture: ComponentFixture<MultiLineTextInputFieldComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MultiLineTextInputFieldComponent]
    });
    fixture = TestBed.createComponent(MultiLineTextInputFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
