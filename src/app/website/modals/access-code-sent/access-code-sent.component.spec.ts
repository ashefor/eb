import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccessCodeSentComponent } from './access-code-sent.component';

describe('AccessCodeSentComponent', () => {
  let component: AccessCodeSentComponent;
  let fixture: ComponentFixture<AccessCodeSentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AccessCodeSentComponent]
    });
    fixture = TestBed.createComponent(AccessCodeSentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
