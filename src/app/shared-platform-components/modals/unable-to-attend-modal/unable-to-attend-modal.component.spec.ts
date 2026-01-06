import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnableToAttendModalComponent } from './unable-to-attend-modal.component';

describe('UnableToAttendModalComponent', () => {
  let component: UnableToAttendModalComponent;
  let fixture: ComponentFixture<UnableToAttendModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UnableToAttendModalComponent]
    });
    fixture = TestBed.createComponent(UnableToAttendModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
