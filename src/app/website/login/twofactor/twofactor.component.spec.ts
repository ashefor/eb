import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TwoFactorComponent } from './twofactor.component';

describe('TwoFactorComponent', () => {
  let component: TwoFactorComponent;
  let fixture: ComponentFixture<TwoFactorComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TwoFactorComponent]
    });
    fixture = TestBed.createComponent(TwoFactorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
