import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivitiesUpdateModalComponent } from './activities-update-modal.component';

describe('ActivitiesUpdateModalComponent', () => {
  let component: ActivitiesUpdateModalComponent;
  let fixture: ComponentFixture<ActivitiesUpdateModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ActivitiesUpdateModalComponent]
    });
    fixture = TestBed.createComponent(ActivitiesUpdateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
