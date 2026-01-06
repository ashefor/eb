import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivitiesDayGroupCategoryComponent } from './activities-day-group-category.component';

describe('ActivitiesDayGroupCategoryComponent', () => {
  let component: ActivitiesDayGroupCategoryComponent;
  let fixture: ComponentFixture<ActivitiesDayGroupCategoryComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ActivitiesDayGroupCategoryComponent]
    });
    fixture = TestBed.createComponent(ActivitiesDayGroupCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
