import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnersMasterCardComponent } from './partners-master-card.component';

describe('PartnersMasterCardComponent', () => {
  let component: PartnersMasterCardComponent;
  let fixture: ComponentFixture<PartnersMasterCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PartnersMasterCardComponent]
    });
    fixture = TestBed.createComponent(PartnersMasterCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
