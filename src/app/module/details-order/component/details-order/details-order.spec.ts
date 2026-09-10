import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailsOrder } from './details-order';

describe('DetailsOrder', () => {
  let component: DetailsOrder;
  let fixture: ComponentFixture<DetailsOrder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DetailsOrder]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailsOrder);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
