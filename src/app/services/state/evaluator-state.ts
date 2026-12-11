import {
  PricingRequest,
  PricingResponse,
  EvaluationResult
} from '../../models/pricing';

import { SidebarFormState } from './sidebar-form.state';

export interface EvaluatorPageState extends SidebarFormState {
  lastRequest?: PricingRequest;
  pricingResult?: PricingResponse;

  priceToEvaluate: number | null;
  priceResult?: EvaluationResult;
}