import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComponentsLoaderComponent } from './components-loader.component';

describe('ComponentsLoaderComponent', () => {
  let component: ComponentsLoaderComponent;
  let fixture: ComponentFixture<ComponentsLoaderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ComponentsLoaderComponent]
    });
    fixture = TestBed.createComponent(ComponentsLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
