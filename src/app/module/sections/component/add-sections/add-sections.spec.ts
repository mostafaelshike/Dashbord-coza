import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddSections } from './add-sections';

describe('AddSections', () => {
  let component: AddSections;
  let fixture: ComponentFixture<AddSections>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddSections]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddSections);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
