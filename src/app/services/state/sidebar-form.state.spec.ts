import { TestBed } from '@angular/core/testing';

import { SidebarFormState } from './sidebar-form.state';

describe('SidebarFormState', () => {
  let service: SidebarFormState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SidebarFormState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
