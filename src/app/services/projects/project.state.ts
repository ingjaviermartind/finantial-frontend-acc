
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import {
  PricingRequest,
  ProjectServiceRow,
  GroupEvaluationResult
} from '../../models/pricing';

import { ProjectPageState } from '../state/project-state';

const initialState: ProjectPageState = {
  capacityMbps: null,
  contractTime: null,
  initialCapex: 0,
  installationCharge: 0,
  isDirect: true,

  selectedProduct: null,
  selectedSubsegment: null,
  selectedDepartmentId: null,
  selectedMunicipalityId: null,

  services: [],
  nextServiceId: 0,

  consolidatedResult: null,
  consolidationError: null,
  
  selectedService: null,
};

@Injectable({
  providedIn: 'root'
})
export class ProjectState {

  private readonly stateSubject =
    new BehaviorSubject<ProjectPageState>({ ...initialState });

  readonly state$ = this.stateSubject.asObservable();

  get snapshot(): ProjectPageState {
    return this.stateSubject.value;
  }

  update(patch: Partial<ProjectPageState>): void {
    this.stateSubject.next({
      ...this.snapshot,
      ...patch
    });
  }

  saveServices(services: ProjectServiceRow[]): void {
    this.update({
      services: [...services]
    });
  }

  saveConsolidatedResult(
    result: GroupEvaluationResult | null,
    error: string | null = null
  ): void {
    this.update({
      consolidatedResult: result,
      consolidationError: error
    });
  }

  invalidateConsolidation(): void {
    this.update({
      consolidatedResult: null,
      consolidationError: null
    });
  }

  clear(): void {
    this.stateSubject.next({ ...initialState });
  }
}
