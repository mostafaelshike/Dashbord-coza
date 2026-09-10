import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicTabel } from './dynamic-tabel';

describe('DynamicTabel', () => {
  let component: DynamicTabel;
  let fixture: ComponentFixture<DynamicTabel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DynamicTabel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DynamicTabel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
