import { TestBed } from '@angular/core/testing';

import { EvaluatorState } from './evaluator.state';

describe('EvaluatorState', () => {
  let service: EvaluatorState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EvaluatorState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
