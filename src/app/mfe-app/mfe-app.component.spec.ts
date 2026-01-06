import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MfeAppComponent } from './mfe-app.component';

describe('MfeAppComponent', () => {
  let component: MfeAppComponent;
  let fixture: ComponentFixture<MfeAppComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MfeAppComponent]
    });
    fixture = TestBed.createComponent(MfeAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
