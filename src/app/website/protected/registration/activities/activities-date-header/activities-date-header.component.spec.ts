import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivitiesDateHeaderComponent } from './activities-date-header.component';

describe('ActivitiesDateHeaderComponent', () => {
  let component: ActivitiesDateHeaderComponent;
  let fixture: ComponentFixture<ActivitiesDateHeaderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ActivitiesDateHeaderComponent]
    });
    fixture = TestBed.createComponent(ActivitiesDateHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
