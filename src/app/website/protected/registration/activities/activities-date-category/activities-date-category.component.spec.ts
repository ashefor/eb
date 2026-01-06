import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivitiesDateCategoryComponent } from './activities-date-category.component';

describe('ActivitiesDateCategoryComponent', () => {
  let component: ActivitiesDateCategoryComponent;
  let fixture: ComponentFixture<ActivitiesDateCategoryComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ActivitiesDateCategoryComponent]
    });
    fixture = TestBed.createComponent(ActivitiesDateCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
