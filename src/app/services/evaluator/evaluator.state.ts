import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import {
  PricingRequest,
  PricingResponse,
  EvaluationResult
} from '../../models/pricing';

import { EvaluatorPageState } from '../state/evaluator-state';


const initialState: EvaluatorPageState = {
  capacityMbps: null,
  contractTime: null,
  initialCapex: 0,
  installationCharge: 0,
  isDirect: true,

  selectedProduct: null,
  selectedSubsegment: null,
  selectedDepartmentId: null,
  selectedMunicipalityId: null,

  lastRequest: undefined,
  pricingResult: undefined,

  priceToEvaluate: null,
  priceResult: undefined,

  selectedService: null
};

@Injectable({
  providedIn: 'root'
})
export class EvaluatorState {

  private readonly stateSubject =
    new BehaviorSubject<EvaluatorPageState>(initialState);

  readonly state$ = this.stateSubject.asObservable();

  get snapshot(): EvaluatorPageState {
    return this.stateSubject.value;
  }

  update(patch: Partial<EvaluatorPageState>): void {
    this.stateSubject.next({
      ...this.snapshot,
      ...patch
    });
  }

  saveRequest(request: PricingRequest): void {
    this.update({
      lastRequest: { ...request }
    });
  }

  saveResult(result: PricingResponse): void {
    this.update({
      pricingResult: result
    });
  }

  savePriceEvaluation(
    price: number | null,
    result?: EvaluationResult
  ): void {
    this.update({
      priceToEvaluate: price,
      priceResult: result
    });
  }

  clear(): void {
    this.stateSubject.next({ ...initialState });
  }
}