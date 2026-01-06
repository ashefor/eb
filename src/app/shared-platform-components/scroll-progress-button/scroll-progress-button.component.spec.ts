import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScrollProgressButtonComponent } from './scroll-progress-button.component';

describe('ScrollProgressButtonComponent', () => {
  let component: ScrollProgressButtonComponent;
  let fixture: ComponentFixture<ScrollProgressButtonComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ScrollProgressButtonComponent]
    });
    fixture = TestBed.createComponent(ScrollProgressButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
