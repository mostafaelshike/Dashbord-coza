import { TestBed } from '@angular/core/testing';

import { Notifaction } from './notifaction';

describe('Notifaction', () => {
  let service: Notifaction;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Notifaction);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
