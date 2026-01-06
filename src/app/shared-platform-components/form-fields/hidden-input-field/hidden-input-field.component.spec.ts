import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HiddenInputFieldComponent } from './hidden-input-field.component';

describe('HiddenInputFieldComponent', () => {
  let component: HiddenInputFieldComponent;
  let fixture: ComponentFixture<HiddenInputFieldComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [HiddenInputFieldComponent]
    });
    fixture = TestBed.createComponent(HiddenInputFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
