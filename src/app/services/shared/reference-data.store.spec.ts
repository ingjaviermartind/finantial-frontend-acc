import { TestBed } from '@angular/core/testing';

import { ReferenceDataStore } from './reference-data.store';

describe('ReferenceDataStore', () => {
  let service: ReferenceDataStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReferenceDataStore);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
